from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(prefix="/indoor", tags=["Indoor Air Quality"])


class CadrCalcRequest(BaseModel):
    room_length_ft: float
    room_width_ft: float
    ceiling_height_ft: float = 8.0
    desired_ach: int = (
        4  # Air Changes per Hour (4-5 recommended for allergy/smog protection)
    )


INDOOR_SOLUTIONS = [
    # 1. FREE SOLUTIONS
    {
        "id": "free-1",
        "category": "Free",
        "title": "Natural Micro-Ventilation Timing",
        "action": "Open windows solely during peak solar dispersion (typically 13:30–15:30) for 10-15 minutes when outdoor AQI is lowest, then seal tightly.",
        "benefit": "Evacuates stale indoor CO2 (preventing drowsiness) without permitting heavy morning/evening smog accumulation.",
        "limitation": "Cannot filter ambient outdoor PM2.5; relies entirely on daily atmospheric thermal mixing.",
        "cost_tier": "Free ($0)",
    },
    {
        "id": "free-2",
        "category": "Free",
        "title": "Kitchen Smoke Capture & Range-Hood Hygiene",
        "action": "Always turn range hoods on 1 minute before firing stove burners, keep pots covered, and avoid high-heat deep frying or charring during smog alerts.",
        "benefit": "Reduces indoor ultrafine aerosol spikes by up to 75% at the source.",
        "limitation": "Requires adequate grease filter cleaning and dedicated exterior ducting.",
        "cost_tier": "Free ($0)",
    },
    {
        "id": "free-3",
        "category": "Free",
        "title": "Damp Microfiber Dust Capture (No Dry Sweeping)",
        "action": "Never dry broom floors or feather-dust shelves during smog season, as this resuspends settled PM2.5 and allergens. Always use damp microfiber cloths.",
        "benefit": "Permanently traps settled particulate matter rather than aerosolizing it into breathing zones.",
        "limitation": "Only addresses particles that have already deposited on surfaces; does not clean airborne dust.",
        "cost_tier": "Free ($0)",
    },
    {
        "id": "free-4",
        "category": "Free",
        "title": "Elimination of Indoor Combustion Sources",
        "action": "Ban indoor incense sticks (agarbatti), scented paraffin candles, mosquito coils, and unvented kerosene heaters during winter months.",
        "benefit": "A single incense stick emits PM2.5 concentrations exceeding 200 µg/m³ in an enclosed bedroom. Eliminating combustion immediately removes a prime cancer-linked VOC source.",
        "limitation": "Requires changing traditional or cultural burning habits.",
        "cost_tier": "Free ($0)",
    },
    # 2. LOW-BUDGET SOLUTIONS
    {
        "id": "low-1",
        "category": "Low-budget",
        "title": "DIY Corsi-Rosenthal Box Air Cleaner",
        "action": "Assemble 4 or 5 MERV-13 HVAC furnace filters taped into a cube with a standard 20-inch box fan on top, blowing air outward.",
        "benefit": "Delivers immense Clean Air Delivery Rate (CADR > 250 CFM) for approximately $40–$60, outperforming commercial purifiers costing 5x as much.",
        "limitation": "Bulky physical footprint, slightly louder fan acoustics, requires replacement filter tape every 6 months.",
        "cost_tier": "Low-Budget (~$40 - $60)",
    },
    {
        "id": "low-2",
        "category": "Low-budget",
        "title": "Silicone Weather-Stripping & Door Draft Stoppers",
        "action": "Install adhesive rubber/silicone seals around exterior window frames and place weighted draft guards under entrance and balcony doors.",
        "benefit": "Cuts outdoor PM2.5 infiltration through building cracks by up to 60%, maintaining a cleaner micro-environment.",
        "limitation": "Reduces natural air infiltration, meaning you must periodically monitor indoor CO2 levels.",
        "cost_tier": "Low-Budget (~$15 - $25)",
    },
    {
        "id": "low-3",
        "category": "Low-budget",
        "title": "Hypoallergenic Pillow & Mattress Encasements",
        "action": "Encase bedding in zippered microfiber covers with a pore size under 6 microns to isolate dust mites and settled particulate fallout.",
        "benefit": "Decreases nocturnal asthma flare-ups and nasal congestion.",
        "limitation": "Must be laundered at 60°C (140°F) monthly to denature mite proteins.",
        "cost_tier": "Low-Budget (~$25 - $45)",
    },
    # 3. ADVANCED SOLUTIONS
    {
        "id": "adv-1",
        "category": "Advanced",
        "title": "True HEPA H13/H14 Air Purifier with Pelletized Carbon",
        "action": "Deploy a dedicated mechanical purifier sized to your room volume, featuring True HEPA (trapping 99.97% of particles down to 0.3 microns) and activated carbon pellets for VOCs/NO2.",
        "benefit": "Guarantees continuous ultra-low PM2.5 exposure (< 5 µg/m³) in bedrooms and living rooms even when outdoor AQI surpasses 400.",
        "limitation": "Requires periodic filter cartridge replacements ($30–$70/year) and modest electrical power draw (~30-60W).",
        "cost_tier": "Advanced ($120 - $350)",
    },
    {
        "id": "adv-2",
        "category": "Advanced",
        "title": "Dedicated Real-Time Laser Optical PM2.5 & CO2 Monitor",
        "action": "Install an independent NDIR CO2 and laser-scattering PM2.5 indoor sensor to make invisible air quality visible.",
        "benefit": "Provides precise data on when to turn purifiers up, when to ventilate, and verifies whether seals are holding.",
        "limitation": "Sensors require recalibration every 2–3 years to maintain optical accuracy.",
        "cost_tier": "Advanced ($80 - $180)",
    },
    {
        "id": "adv-3",
        "category": "Advanced",
        "title": "Energy Recovery Ventilator (ERV) with F8/HEPA Pre-Filter",
        "action": "Central or decentralized mechanical ventilation unit that brings in fresh outdoor air through a HEPA filter while recapturing 70% of heated/cooled indoor energy.",
        "benefit": "Supplies pristine filtered oxygen without opening windows and prevents CO2 buildup permanently.",
        "limitation": "Requires ductwork or exterior core drilling; highest initial capital expenditure.",
        "cost_tier": "Advanced ($500 - $1500)",
    },
]

INDOOR_PLANTS_CATALOG = [
    {
        "name": "Snake Plant (Sansevieria trifasciata)",
        "image": "snake_plant",
        "scientific_fact": "Releases oxygen at night via Crassulacean Acid Metabolism (CAM) and absorbs minor traces of formaldehyde and benzene.",
        "realistic_limitation": "Critical reality check: Requires 10 to 100 plants per square meter to match the particulate removal speed of a single basic HEPA air purifier. Plants do NOT filter airborne PM2.5 particles.",
        "best_placement": "Bedroom nightstand or study desk for humidity regulation and aesthetic calm.",
        "care_level": "Extremely Low (Water once every 2-3 weeks)",
    },
    {
        "name": "Areca Palm (Dypsis lutescens)",
        "image": "areca_palm",
        "scientific_fact": "One of the best natural plant transpirators, putting up to 1 liter of water vapor per day into dry heated winter air.",
        "realistic_limitation": "Increases localized relative humidity which helps mucous membranes, but has zero mechanical filtration capability against outdoor smog particles.",
        "best_placement": "Living room near bright indirect sunlight.",
        "care_level": "Moderate (Requires regular watering and indirect light)",
    },
    {
        "name": "Spider Plant (Chlorophytum comosum)",
        "image": "spider_plant",
        "scientific_fact": "Safe for cats and dogs; tested in sealed chamber trials for breaking down trace xylene and formaldehyde vapors.",
        "realistic_limitation": "In a real home with 0.5 to 1.5 air changes per hour, plant gas absorption accounts for less than 1% of total air turnover.",
        "best_placement": "Kitchen shelves or hanging baskets.",
        "care_level": "Low (Thrives in moderate light)",
    },
    {
        "name": "Peace Lily (Spathiphyllum)",
        "image": "peace_lily",
        "scientific_fact": "High transpiration rate and tested against acetone and alcohol vapors in enclosed test environments.",
        "realistic_limitation": "Pollen may affect sensitive allergy sufferers; toxic to pets if leaves are chewed; does not clear vehicle soot or PM10.",
        "best_placement": "Bathrooms or shady corridors.",
        "care_level": "Moderate (Leaves droop when thirsty)",
    },
]


@router.get("/solutions")
def get_indoor_solutions():
    return {"solutions": INDOOR_SOLUTIONS}


@router.get("/plants")
def get_indoor_plants():
    return {
        "plants": INDOOR_PLANTS_CATALOG,
        "scientific_summary": (
            "Scientific Consensus: While the famous 1989 NASA Clean Air Study demonstrated that potted plants can metabolize volatile organic compounds (VOCs) "
            "inside hermetically sealed chambers over 24 hours, subsequent university field trials (Drexel University, 2019) proved that in typical real-world homes, "
            "plants have virtually no measurable impact on PM2.5 or heavy urban smog. Use plants for biophilic stress reduction and natural winter humidity, "
            "but always rely on certified HEPA filtration for respiratory particle defense."
        ),
    }


@router.post("/purifier-cadr-calculator")
def calculate_purifier_cadr(req: CadrCalcRequest):
    area_sqft = req.room_length_ft * req.room_width_ft
    area_sqm = round(area_sqft * 0.092903, 1)
    volume_cuft = area_sqft * req.ceiling_height_ft
    volume_m3 = round(volume_cuft * 0.0283168, 1)

    # AHAM standard: CADR (CFM) = Volume (cu ft) * ACH / 60
    recommended_cadr_cfm = round((volume_cuft * req.desired_ach) / 60, 0)
    recommended_cadr_m3h = round(recommended_cadr_cfm * 1.699, 0)

    # Smoke / Dust / Pollen benchmarks
    return {
        "room_area_sqft": round(area_sqft, 1),
        "room_area_sqm": area_sqm,
        "room_volume_m3": volume_m3,
        "desired_air_changes_per_hour": req.desired_ach,
        "recommended_cadr_cfm": int(recommended_cadr_cfm),
        "recommended_cadr_m3h": int(recommended_cadr_m3h),
        "recommended_room_type": "Large Living Room"
        if area_sqft > 250
        else "Master Bedroom"
        if area_sqft > 140
        else "Small Bedroom / Study",
        "rule_of_thumb": (
            f"For a {int(area_sqft)} sq ft room ({area_sqm} m²), look for an air purifier certified for at least "
            f"{int(recommended_cadr_m3h)} m³/h (or {int(recommended_cadr_cfm)} CFM) Clean Air Delivery Rate with True HEPA H13 filtration."
        ),
    }
