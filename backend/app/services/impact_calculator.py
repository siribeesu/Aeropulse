from typing import Dict, Any

# Transparent Emission Factors based on DEFRA / US EPA Greenhouse Gas Inventory
EMISSION_FACTORS = {
    # Transport (kg CO2e per passenger-kilometer)
    "Petrol Car": 0.192,
    "Diesel Car": 0.171,
    "Two-Wheeler": 0.103,
    "Electric Car": 0.053,
    "City Bus": 0.089,
    "Metro / Train": 0.028,
    "Bicycle / Walk": 0.000,
    "Carpool (2 riders)": 0.096,
    "Carpool (3+ riders)": 0.064,
    "Avoided Trip": 0.000,
    
    # Fuel economy estimate
    "petrol_liters_per_km": 0.08,    # 12.5 km per Liter
    "average_fuel_cost_per_liter": 1.25, # USD equivalent
    
    # Electricity grid intensity
    "grid_co2_kg_per_kwh": 0.71,
    "electricity_cost_per_kwh": 0.14
}

def calculate_environmental_impact(
    action_type: str,
    distance_km: float,
    trips_per_week: int = 5,
    baseline_mode: str = "Petrol Car",
    new_mode: str = "Metro / Train",
    electricity_kwh_reduced_monthly: float = 0.0
) -> Dict[str, Any]:
    baseline_factor = EMISSION_FACTORS.get(baseline_mode, 0.192)
    new_factor = EMISSION_FACTORS.get(new_mode, 0.028)
    
    # Emission savings per trip
    delta_factor = max(0.0, baseline_factor - new_factor)
    co2_saved_per_trip = distance_km * delta_factor
    
    # Weekly transport calculations
    weekly_distance = distance_km * trips_per_week
    weekly_co2_transport = co2_saved_per_trip * trips_per_week
    
    # Fuel saved
    # Fuel is saved if switching away from personal combustion vehicle
    fuel_saved_per_trip = (distance_km * EMISSION_FACTORS["petrol_liters_per_km"]) if "Car" in baseline_mode or "Two-Wheeler" in baseline_mode else 0.0
    if new_mode in ["Carpool (2 riders)"]:
        fuel_saved_per_trip *= 0.5
    elif new_mode in ["Petrol Car", "Diesel Car"]:
        fuel_saved_per_trip = 0.0

    weekly_fuel_saved = fuel_saved_per_trip * trips_per_week
    yearly_fuel_saved = weekly_fuel_saved * 52
    yearly_fuel_money_saved = yearly_fuel_saved * EMISSION_FACTORS["average_fuel_cost_per_liter"]
    
    # Electricity savings
    monthly_electricity_co2 = electricity_kwh_reduced_monthly * EMISSION_FACTORS["grid_co2_kg_per_kwh"]
    monthly_electricity_money = electricity_kwh_reduced_monthly * EMISSION_FACTORS["electricity_cost_per_kwh"]
    yearly_electricity_co2 = monthly_electricity_co2 * 12
    yearly_electricity_money = monthly_electricity_money * 12

    yearly_transport_co2 = weekly_co2_transport * 52
    total_yearly_co2 = yearly_transport_co2 + yearly_electricity_co2
    total_yearly_money = yearly_fuel_money_saved + yearly_electricity_money

    # Trees equivalent (1 mature urban tree absorbs ~21.8 kg CO2/year)
    trees_equivalent = round(total_yearly_co2 / 21.8, 1)

    # Personal Sustainability Score (0 - 100 benchmark)
    # 500 kg avoided CO2 = score ~ 85
    base_score = 45
    bonus_points = min(50, int((weekly_co2_transport * 4) + (electricity_kwh_reduced_monthly * 0.2)))
    score = min(100, base_score + bonus_points)

    distinction_note = (
        "Scientific Distinction Note: Greenhouse gases (such as CO2e) disperse into the global atmosphere and drive long-term climate change. "
        "In contrast, fine particulate matter (PM2.5, PM10) and nitrogen dioxide (NO2) are localized pollutants that stay concentrated near ground level. "
        "While your individual transit choices immediately eliminate tailpipe emissions on your street and prevent CO2 accumulation, "
        "regional AQI is governed by aggregate city-wide emissions, industrial plants, crop residue, and seasonal meteorological thermal inversions."
    )

    return {
        "co2_avoided_kg_per_week": round(weekly_co2_transport, 2),
        "co2_avoided_kg_per_year": round(total_yearly_co2, 1),
        "fuel_saved_liters_per_year": round(yearly_fuel_saved, 1),
        "money_saved_per_year": round(total_yearly_money, 2),
        "distance_covered_sustainably_weekly": round(weekly_distance, 1),
        "personal_sustainability_score": score,
        "equivalent_trees_planted": trees_equivalent,
        "emission_factors_used": {
            f"Baseline ({baseline_mode})": f"{baseline_factor} kg CO2e / passenger-km",
            f"Adopted ({new_mode})": f"{new_factor} kg CO2e / passenger-km",
            "Fuel consumption constant": "0.08 L / km",
            "Electricity grid factor": f"{EMISSION_FACTORS['grid_co2_kg_per_kwh']} kg CO2e / kWh"
        },
        "distinction_note": distinction_note
    }
