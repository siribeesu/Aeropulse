from fastapi import APIRouter, Query
from typing import List, Dict, Any

router = APIRouter(prefix="/sustainable", tags=["Sustainable Living"])

SUSTAINABLE_PRACTICES = [
    {
        "id": "sust-1",
        "category": "Mobility",
        "title": "The 'Under 2km' Walk & Wheel Rule",
        "description": "Commit to replacing motorized vehicle trips for all personal journeys under 2 km with walking, running, or cycling.",
        "impact_benefit": "Eliminates highly polluting 'cold-engine' combustion cycles where catalytic converters haven't reached operating temperatures.",
        "co2_avoided_kg_annual": 145.0,
        "fuel_saved_liters_annual": 65.0,
        "budget_level": "Free",
        "difficulty": "Easy"
    },
    {
        "id": "sust-2",
        "category": "Mobility",
        "title": "Shift 2 Commute Days to Electric Metro / Bus",
        "description": "Dedicate Tuesday and Thursday to rapid public transit rather than single-occupancy driving.",
        "impact_benefit": "Reduces direct urban roadside NO2 and black carbon spikes during peak congestion hours.",
        "co2_avoided_kg_annual": 380.0,
        "fuel_saved_liters_annual": 160.0,
        "budget_level": "Cost-Saving (Saves Fuel)",
        "difficulty": "Moderate"
    },
    {
        "id": "sust-3",
        "category": "Clean Cooking",
        "title": "Transition from Gas/Biomass to Induction Cooking",
        "description": "Use electric magnetic induction stoves or electric pressure cookers for daily boiling and simmering.",
        "impact_benefit": "Eliminates unvented indoor nitrogen dioxide (NO2) and carbon monoxide (CO) while achieving 84% thermal efficiency vs 40% for gas flames.",
        "co2_avoided_kg_annual": 190.0,
        "fuel_saved_liters_annual": 0.0,
        "budget_level": "Low-Budget (~$35 induction plate)",
        "difficulty": "Easy"
    },
    {
        "id": "sust-4",
        "category": "Zero Waste & Anti-Burning",
        "title": "Community Zero-Burning & Leaf Mulching",
        "description": "Never burn dry autumn/winter leaves, garden trimmings, or plastic packaging. Composting or mulching turns leaves into nutrient-rich soil.",
        "impact_benefit": "Burning 1 ton of garden waste generates up to 14 kg of toxic PM2.5 and cancer-causing polycyclic aromatic hydrocarbons (PAHs).",
        "co2_avoided_kg_annual": 220.0,
        "fuel_saved_liters_annual": 0.0,
        "budget_level": "Free",
        "difficulty": "Easy"
    },
    {
        "id": "sust-5",
        "category": "Home Energy",
        "title": "Thermal Draft Exclusion & 1°C Thermostat Optimization",
        "description": "Insulate drafty door undersides, seal window sashes, and lower heating setpoints by 1°C in winter (or raise 1°C in summer).",
        "impact_benefit": "Cuts residential heating electricity or gas combustion by 7–10%, lowering thermal power station emissions.",
        "co2_avoided_kg_annual": 160.0,
        "fuel_saved_liters_annual": 0.0,
        "budget_level": "Low-Budget",
        "difficulty": "Easy"
    },
    {
        "id": "sust-6",
        "category": "Mobility",
        "title": "Neighborhood Workplace Carpool Circles",
        "description": "Coordinate with colleagues or neighbors living within a 2 km radius to share morning and evening rides.",
        "impact_benefit": "Splits per-passenger fuel consumption in half and directly alleviates rush-hour highway gridlock.",
        "co2_avoided_kg_annual": 450.0,
        "fuel_saved_liters_annual": 195.0,
        "budget_level": "High Cost-Saving",
        "difficulty": "Moderate"
    }
]

@router.get("/recommendations")
def get_recommendations(
    category: str = Query("All", description="Filter by category"),
    budget: str = Query("All", description="Filter by budget")
):
    results = SUSTAINABLE_PRACTICES
    if category != "All":
        results = [r for r in results if r["category"].lower() == category.lower()]
    if budget != "All":
        results = [r for r in results if budget.lower() in r["budget_level"].lower()]
    return {"practices": results}
