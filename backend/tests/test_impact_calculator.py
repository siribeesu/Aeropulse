import pytest
from app.services.impact_calculator import calculate_environmental_impact, EMISSION_FACTORS

def test_impact_calculator_physics():
    """Verify DEFRA/EPA emission physics formulas for petrol car to metro shift."""
    distance = 18.0
    trips = 5
    baseline = "Petrol Car" # 0.192 kg/km
    new_mode = "Metro / Train" # 0.028 kg/km

    res = calculate_environmental_impact(
        action_type="transit_shift",
        distance_km=distance,
        trips_per_week=trips,
        baseline_mode=baseline,
        new_mode=new_mode,
        electricity_kwh_reduced_monthly=0.0
    )

    # Expected CO2 delta = 0.192 - 0.028 = 0.164 kg/km
    expected_trip_co2 = 18.0 * (0.192 - 0.028)
    expected_weekly_co2 = expected_trip_co2 * 5
    assert abs(res["co2_avoided_kg_per_week"] - round(expected_weekly_co2, 2)) < 0.05
    assert res["co2_avoided_kg_per_year"] > 700

    # Trees equivalent
    assert res["equivalent_trees_planted"] > 0

    # Scientific distinction note MUST be present
    assert "distinction_note" in res
    assert "Greenhouse gases" in res["distinction_note"]
    assert "PM2.5" in res["distinction_note"]

def test_impact_calculator_cycling():
    """Verify switching to bicycle results in 100% emission elimination."""
    res = calculate_environmental_impact(
        action_type="transit_shift",
        distance_km=10.0,
        trips_per_week=5,
        baseline_mode="Petrol Car",
        new_mode="Bicycle / Walk"
    )
    # 10 km * 5 trips * 0.192 = 9.6 kg/week
    assert res["co2_avoided_kg_per_week"] == round(10.0 * 0.192 * 5, 2)
    assert res["fuel_saved_liters_per_year"] > 0
