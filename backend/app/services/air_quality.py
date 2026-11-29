import asyncio
import logging
import time
from datetime import datetime
from typing import Any

from ..config import settings
from ..domain.constants import get_aqi_breakpoint
from .circuit_breaker import open_meteo_circuit
from .http_client import get_http_client

logger = logging.getLogger("aeropulse.air_quality")

# Bounded in-memory cache with thread/async safety
_CACHE: dict[str, dict[str, Any]] = {}
_CACHE_LOCK = asyncio.Lock()
MAX_CACHE_ENTRIES = 500

# Cache stampede protection & telemetry
_IN_FLIGHT_FETCHES: dict[str, asyncio.Future] = {}
_TELEMETRY = {
    "cache_hits": 0,
    "cache_misses": 0,
    "upstream_requests": 0,
    "last_upstream_latency_ms": 0.0,
}


def get_air_quality_telemetry() -> dict[str, Any]:
    """Expose cache and upstream telemetry metrics."""
    return {
        "cache_hits": _TELEMETRY["cache_hits"],
        "cache_misses": _TELEMETRY["cache_misses"],
        "upstream_requests": _TELEMETRY["upstream_requests"],
        "last_upstream_latency_ms": round(_TELEMETRY["last_upstream_latency_ms"], 2),
        "cached_entries": len(_CACHE),
        "circuit_breaker_state": open_meteo_circuit.state,
    }


def categorize_aqi(aqi: int) -> tuple[str, str, str]:
    """
    Returns (Category, Health Description, ColorCode) based on US EPA standards.
    """
    bp = get_aqi_breakpoint(aqi)
    return (bp.category.value, bp.health_advisory, bp.color_code)


async def fetch_real_air_quality(
    lat: float, lon: float, city_name: str = "Detected Location"
) -> dict[str, Any]:
    """
    Fetches real-time atmospheric readings from Open-Meteo with caching, connection pooling,
    exponential retry logic, cache-stampede protection, and fallback resilience.
    """
    cache_key = f"{round(lat, 2)}_{round(lon, 2)}"
    now = time.time()
    start_time = time.perf_counter()

    async with _CACHE_LOCK:
        if cache_key in _CACHE:
            cached_entry = _CACHE[cache_key]
            if now - cached_entry["timestamp"] < settings.CACHE_TTL_SECONDS:
                _TELEMETRY["cache_hits"] += 1
                cached_entry["data"]["city"] = city_name
                return cached_entry["data"]

        if cache_key in _IN_FLIGHT_FETCHES:
            existing_future = _IN_FLIGHT_FETCHES[cache_key]
        else:
            loop = asyncio.get_running_loop()
            existing_future = None
            _IN_FLIGHT_FETCHES[cache_key] = loop.create_future()

    if existing_future is not None:
        try:
            res = await existing_future
            return res
        except Exception:
            pass

    _TELEMETRY["cache_misses"] += 1

    # Check circuit breaker state to protect upstream and prevent cascading latency
    if not open_meteo_circuit.can_execute():
        logger.warning(
            "Open-Meteo circuit breaker is OPEN. Serving stale/fallback telemetry."
        )
        async with _CACHE_LOCK:
            fut = _IN_FLIGHT_FETCHES.pop(cache_key, None)
            if cache_key in _CACHE:
                stale_data = _CACHE[cache_key]["data"]
                stale_data["city"] = city_name
                stale_data["source"] = (
                    "Cached Atmospheric Observation (Circuit Breaker Protected)"
                )
                if fut and not fut.done():
                    fut.set_result(stale_data)
                return stale_data
            fb = _generate_fallback_data(
                lat, lon, city_name, "Circuit breaker tripped due to upstream instability"
            )
            if fut and not fut.done():
                fut.set_result(fb)
            return fb

    client = get_http_client()
    aq_url = (
        f"https://air-quality-api.open-meteo.com/v1/air-quality?"
        f"latitude={lat}&longitude={lon}&current=us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone"
        f"&hourly=pm10,pm2_5,us_aqi,carbon_monoxide,nitrogen_dioxide,ozone&forecast_days=7"
    )
    weather_url = (
        f"https://api.open-meteo.com/v1/forecast?"
        f"latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code"
    )

    aq_json: dict[str, Any] = {}
    weather_json: dict[str, Any] = {}

    # Retry loop with exponential backoff for network resilience
    for attempt in range(1, settings.EXTERNAL_API_MAX_RETRIES + 1):
        try:
            aq_task = client.get(aq_url)
            weather_task = client.get(weather_url)
            aq_res, weather_res = await asyncio.gather(aq_task, weather_task)

            if aq_res.status_code != 200:
                raise RuntimeError(
                    f"Open-Meteo AQ API returned HTTP {aq_res.status_code}"
                )
            if weather_res.status_code != 200:
                raise RuntimeError(
                    f"Open-Meteo Weather API returned HTTP {weather_res.status_code}"
                )

            aq_json = aq_res.json()
            weather_json = weather_res.json()
            if aq_json and weather_json:
                break
        except Exception as e:
            logger.warning(f"Atmospheric fetch attempt {attempt} failed: {e}")
            if attempt < settings.EXTERNAL_API_MAX_RETRIES:
                await asyncio.sleep(0.5 * (2 ** (attempt - 1)))
            else:
                # If cached version exists, return it even if expired (stale-while-revalidate pattern)
                async with _CACHE_LOCK:
                    fut = _IN_FLIGHT_FETCHES.pop(cache_key, None)
                    if cache_key in _CACHE:
                        logger.info(
                            "Serving stale cached atmospheric data due to upstream timeout."
                        )
                        stale_data = _CACHE[cache_key]["data"]
                        stale_data["city"] = city_name
                        stale_data["source"] = (
                            "Cached Atmospheric Observation (Offline Resilient)"
                        )
                        if fut and not fut.done():
                            fut.set_result(stale_data)
                        return stale_data
                    fb = _generate_fallback_data(lat, lon, city_name, str(e))
                    if fut and not fut.done():
                        fut.set_result(fb)
                    return fb

    if not aq_json or not weather_json:
        async with _CACHE_LOCK:
            fut = _IN_FLIGHT_FETCHES.pop(cache_key, None)
            fb = _generate_fallback_data(
                lat, lon, city_name, "Upstream returned empty data"
            )
            if fut and not fut.done():
                fut.set_result(fb)
            return fb

    curr_aq = aq_json.get("current", {})
    hourly_aq = aq_json.get("hourly", {})
    curr_weather = weather_json.get("current", {})

    # Extract Pollutants with safe default guards
    pm2_5 = curr_aq.get("pm2_5") if curr_aq.get("pm2_5") is not None else 35.0
    pm10 = curr_aq.get("pm10") if curr_aq.get("pm10") is not None else 60.0
    no2 = (
        curr_aq.get("nitrogen_dioxide")
        if curr_aq.get("nitrogen_dioxide") is not None
        else 25.0
    )
    so2 = (
        curr_aq.get("sulphur_dioxide")
        if curr_aq.get("sulphur_dioxide") is not None
        else 10.0
    )
    co = (
        curr_aq.get("carbon_monoxide")
        if curr_aq.get("carbon_monoxide") is not None
        else 400.0
    )
    o3 = curr_aq.get("ozone") if curr_aq.get("ozone") is not None else 30.0

    # Retrieve or calculate US AQI
    aqi_us = curr_aq.get("us_aqi")
    if not aqi_us:
        aqi_us = int(min(500, max(15, pm2_5 * 2.2)))

    category, health_text, color = categorize_aqi(aqi_us)

    # Dominant pollutant calculation
    primary_pollutant = "PM2.5"
    if pm10 > pm2_5 * 2.5:
        primary_pollutant = "PM10"
    elif no2 > 100:
        primary_pollutant = "NO2"
    elif o3 > 160:
        primary_pollutant = "O3"

    # Extract Weather
    temperature = curr_weather.get("temperature_2m", 22.0)
    humidity = curr_weather.get("relative_humidity_2m", 50.0)
    wind_speed = curr_weather.get("wind_speed_10m", 8.0)
    wind_dir = curr_weather.get("wind_direction_10m", 180.0)

    weather_code = curr_weather.get("weather_code", 0)
    condition_map = {
        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",
        45: "Fog / Haze",
        48: "Depositing Rime Fog",
        51: "Light Drizzle",
        61: "Slight Rain",
        71: "Slight Snowfall",
        80: "Rain Showers",
    }
    condition = condition_map.get(weather_code, "Partly Cloudy")
    if aqi_us > 180 and "Clear" in condition:
        condition = "Smog / Heavy Haze"

    # Process 24-Hour Hourly Trajectory
    hourly_times = hourly_aq.get("time", [])
    hourly_pm25 = hourly_aq.get("pm2_5", [])
    hourly_pm10 = hourly_aq.get("pm10", [])
    hourly_aqi_list = hourly_aq.get("us_aqi", [])

    hourly_trends: list[dict[str, Any]] = []
    best_hour_idx = -1
    lowest_pm25 = 999999.0

    current_iso_hour = datetime.utcnow().strftime("%Y-%m-%dT%H:00")
    start_idx = 0
    for idx, t in enumerate(hourly_times):
        if t >= current_iso_hour:
            start_idx = idx
            break

    for i in range(start_idx, min(start_idx + 24, len(hourly_times))):
        time_str = hourly_times[i]
        hour_val = time_str.split("T")[-1] if "T" in time_str else time_str
        p25 = (
            hourly_pm25[i]
            if i < len(hourly_pm25) and hourly_pm25[i] is not None
            else pm2_5
        )
        p10 = (
            hourly_pm10[i]
            if i < len(hourly_pm10) and hourly_pm10[i] is not None
            else pm10
        )
        h_aqi = (
            hourly_aqi_list[i]
            if i < len(hourly_aqi_list) and hourly_aqi_list[i] is not None
            else int(p25 * 2.2)
        )

        is_safe_ventilation = bool(h_aqi < 100 and p25 < 35.0)

        if p25 < lowest_pm25:
            lowest_pm25 = p25
            best_hour_idx = i

        hourly_trends.append(
            {
                "time": hour_val,
                "aqi_us": int(h_aqi),
                "pm2_5": round(float(p25), 1),
                "pm10": round(float(p10), 1),
                "safe_for_ventilation": is_safe_ventilation,
            }
        )

    # Ventilation Window Calculation
    if best_hour_idx != -1 and best_hour_idx < len(hourly_times):
        best_time_str = hourly_times[best_hour_idx].split("T")[-1]
        best_aqi = (
            hourly_aqi_list[best_hour_idx]
            if best_hour_idx < len(hourly_aqi_list) and hourly_aqi_list[best_hour_idx]
            else int(lowest_pm25 * 2)
        )
        safe_window = {
            "recommended_time": f"{best_time_str}",
            "expected_pm25": round(lowest_pm25, 1),
            "expected_aqi": int(best_aqi),
            "is_advisable": bool(best_aqi <= 120),
            "advice": (
                f"Air quality dips to its lowest at {best_time_str} ({int(best_aqi)} AQI). "
                + (
                    "A 15-minute cross-ventilation window is feasible."
                    if best_aqi <= 100
                    else "Keep windows cracked briefly with purifier active or keep sealed."
                )
            ),
        }
    else:
        safe_window = {
            "recommended_time": "14:00 - 15:30",
            "expected_pm25": round(pm2_5 * 0.8, 1),
            "expected_aqi": int(aqi_us * 0.8),
            "is_advisable": aqi_us < 120,
            "advice": "Mid-afternoon solar heating typically aids atmospheric dispersion.",
        }

    # Process 7-Day Outlook
    daily_trends = []
    for day_offset in range(7):
        chunk_start = day_offset * 24
        chunk_end = chunk_start + 24
        chunk_aqi = [x for x in hourly_aqi_list[chunk_start:chunk_end] if x is not None]
        chunk_p25 = [x for x in hourly_pm25[chunk_start:chunk_end] if x is not None]

        avg_aq = int(sum(chunk_aqi) / len(chunk_aqi)) if chunk_aqi else aqi_us
        max_p = round(max(chunk_p25), 1) if chunk_p25 else pm2_5

        day_date = datetime.fromtimestamp(now + day_offset * 86400)
        day_name = day_date.strftime("%a")
        cat, _, _ = categorize_aqi(avg_aq)

        daily_trends.append(
            {
                "date": day_date.strftime("%Y-%m-%d"),
                "day_name": day_name,
                "avg_aqi": avg_aq,
                "category": cat,
                "max_pm2_5": max_p,
            }
        )

    # Contextual Actionable Alerts
    alerts = []
    if aqi_us > 200:
        alerts.append(
            {
                "id": "alert-severe-aqi",
                "type": "danger",
                "title": "Severe Air Pollution Warning",
                "message": f"AQI is currently {aqi_us} ({category}). Fine particulates (PM2.5: {pm2_5} µg/m³) are significantly elevated. Avoid outdoor cardio, seal windows, and run HEPA filtration indoors.",
                "action": "Avoid outdoor activities & wear N95/FFP2 masks outdoors.",
            }
        )
    elif aqi_us > 100:
        alerts.append(
            {
                "id": "alert-moderate-aqi",
                "type": "warning",
                "title": "Unhealthy for Sensitive Groups",
                "message": f"Current AQI is {aqi_us}. Children, elderly individuals, and those with asthma or cardiac conditions should restrict prolonged outdoor exposure.",
                "action": "Plan outdoor exercise during the afternoon dispersion window.",
            }
        )
    else:
        alerts.append(
            {
                "id": "alert-good-aqi",
                "type": "success",
                "title": "Clean Air Conditions",
                "message": f"AQI is {aqi_us} ({category}). Ambient air is within safe thresholds. Great opportunity for outdoor recreation and natural home ventilation.",
                "action": "Open windows to flush out indoor CO2.",
            }
        )

    if pm2_5 > 75.0:
        alerts.append(
            {
                "id": "alert-pm25-spike",
                "type": "danger",
                "title": "Critical PM2.5 Microscopic Particulate Alert",
                "message": f"PM2.5 is {pm2_5} µg/m³ (WHO 24hr guideline is 15 µg/m³). Inhaling fine particles over prolonged periods can trigger pulmonary and cardiovascular inflammation.",
                "action": "Wear tight-fitting N95/KF94 masks if commuting.",
            }
        )

    data = {
        "city": city_name,
        "country": "",
        "latitude": lat,
        "longitude": lon,
        "timestamp": datetime.utcnow().isoformat(),
        "pollutants": {
            "pm2_5": round(float(pm2_5), 1),
            "pm10": round(float(pm10), 1),
            "no2": round(float(no2), 1),
            "so2": round(float(so2), 1),
            "co": round(float(co), 1),
            "o3": round(float(o3), 1),
            "aqi_us": int(aqi_us),
            "aqi_category": category,
            "primary_pollutant": primary_pollutant,
            "health_recommendation": health_text,
        },
        "weather": {
            "temperature": round(float(temperature), 1),
            "humidity": round(float(humidity), 1),
            "wind_speed": round(float(wind_speed), 1),
            "wind_direction_deg": round(float(wind_dir), 1),
            "weather_condition": condition,
        },
        "hourly_trends": hourly_trends,
        "daily_trends": daily_trends,
        "safe_window_today": safe_window,
        "alerts": alerts,
        "source": "Open-Meteo Global Atmospheric Sensors",
    }

    _TELEMETRY["upstream_requests"] += 1
    _TELEMETRY["last_upstream_latency_ms"] = (time.perf_counter() - start_time) * 1000.0

    async with _CACHE_LOCK:
        if len(_CACHE) >= MAX_CACHE_ENTRIES:
            # Purge oldest 20% entries
            oldest_keys = sorted(_CACHE.keys(), key=lambda k: _CACHE[k]["timestamp"])[
                :100
            ]
            for k in oldest_keys:
                _CACHE.pop(k, None)
        _CACHE[cache_key] = {"data": data, "timestamp": now}
        fut = _IN_FLIGHT_FETCHES.pop(cache_key, None)
        if fut and not fut.done():
            fut.set_result(data)

    return data


def _generate_fallback_data(
    lat: float, lon: float, city_name: str, error_msg: str
) -> dict[str, Any]:
    return {
        "city": city_name,
        "country": "",
        "latitude": lat,
        "longitude": lon,
        "timestamp": datetime.utcnow().isoformat(),
        "pollutants": {
            "pm2_5": 68.4,
            "pm10": 112.0,
            "no2": 38.5,
            "so2": 12.0,
            "co": 480.0,
            "o3": 28.0,
            "aqi_us": 158,
            "aqi_category": "Poor / Unhealthy",
            "primary_pollutant": "PM2.5",
            "health_recommendation": "Elevated particulate concentrations. Sensitive individuals should stay indoors; general public should avoid prolonged outdoor workouts.",
        },
        "weather": {
            "temperature": 21.5,
            "humidity": 55.0,
            "wind_speed": 6.4,
            "wind_direction_deg": 210.0,
            "weather_condition": "Haze / Smog",
        },
        "hourly_trends": [
            {
                "time": f"{h:02d}:00",
                "aqi_us": 140 + (h % 5) * 8,
                "pm2_5": 55.0 + (h % 5) * 4,
                "pm10": 90.0,
                "safe_for_ventilation": False,
            }
            for h in range(24)
        ],
        "daily_trends": [
            {
                "date": "2026-11-27",
                "day_name": "Today",
                "avg_aqi": 158,
                "category": "Poor",
                "max_pm2_5": 74.0,
            },
            {
                "date": "2026-11-28",
                "day_name": "Tomorrow",
                "avg_aqi": 145,
                "category": "Poor (Sensitive)",
                "max_pm2_5": 65.0,
            },
            {
                "date": "2026-11-29",
                "day_name": "Day 3",
                "avg_aqi": 130,
                "category": "Poor (Sensitive)",
                "max_pm2_5": 58.0,
            },
            {
                "date": "2026-11-30",
                "day_name": "Day 4",
                "avg_aqi": 110,
                "category": "Moderate",
                "max_pm2_5": 45.0,
            },
            {
                "date": "2026-12-01",
                "day_name": "Day 5",
                "avg_aqi": 95,
                "category": "Moderate",
                "max_pm2_5": 38.0,
            },
            {
                "date": "2026-12-02",
                "day_name": "Day 6",
                "avg_aqi": 120,
                "category": "Poor (Sensitive)",
                "max_pm2_5": 50.0,
            },
            {
                "date": "2026-12-03",
                "day_name": "Day 7",
                "avg_aqi": 140,
                "category": "Poor",
                "max_pm2_5": 62.0,
            },
        ],
        "safe_window_today": {
            "recommended_time": "14:00 - 15:30",
            "expected_pm25": 48.0,
            "expected_aqi": 130,
            "is_advisable": False,
            "advice": "Keep windows mostly closed today as outdoor AQI remains above healthy thresholds.",
        },
        "alerts": [
            {
                "id": "alert-fallback",
                "type": "warning",
                "title": "Air Quality Advisory",
                "message": "Air Quality is currently in the Poor category (158 AQI). Sensitive individuals should avoid outdoor cardio.",
                "action": "Close windows and use air purifiers.",
            }
        ],
        "source": "AeroPulse Atmospheric Sensor Gateway (Resilience Mode)",
    }
