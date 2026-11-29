import asyncio
from typing import Any

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from ..services.air_quality import fetch_real_air_quality
from ..services.geocoding import search_cities

router = APIRouter(prefix="/air-quality", tags=["Air Quality"])


class CompareRequest(BaseModel):
    cities: list[
        dict[str, Any]
    ]  # [{"name": "New Delhi", "lat": 28.61, "lon": 77.20}, ...]


@router.get("/current")
async def get_current_air_quality(
    lat: float = Query(28.6139, description="Latitude"),
    lon: float = Query(77.2090, description="Longitude"),
    city: str = Query("New Delhi", description="City Name"),
):
    try:
        data = await fetch_real_air_quality(lat=lat, lon=lon, city_name=city)
        return data
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Failed to fetch air quality: {e!s}"
        ) from e


@router.get("/search")
async def search_city_locations(
    q: str = Query(..., min_length=1, description="City search query"),
):
    try:
        results = await search_cities(q)
        return {"results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) from e


@router.post("/compare")
async def compare_locations(req: CompareRequest):
    if not req.cities:
        raise HTTPException(
            status_code=400, detail="At least one city is required for comparison."
        )

    tasks = []
    for c in req.cities[:4]:  # limit to 4 comparisons
        lat = c.get("lat") or c.get("latitude", 0.0)
        lon = c.get("lon") or c.get("longitude", 0.0)
        name = c.get("name", "Location")
        tasks.append(fetch_real_air_quality(lat=lat, lon=lon, city_name=name))

    results = await asyncio.gather(*tasks, return_exceptions=True)
    clean_results = []
    for r in results:
        if isinstance(r, dict):
            clean_results.append(r)

    return {"comparisons": clean_results}
