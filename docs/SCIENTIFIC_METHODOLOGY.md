# AeroPulse — Scientific & Atmospheric Methodology

**Revision Date:** November 2026  
**Standards Body Alignment:** US EPA (40 CFR Part 58), WHO (2021 Global AQ Guidelines), UK DEFRA (2023 GHG Conversion Factors), ANSI/AHAM AC-1 (CADR Sizing Standard).

---

## 1. Air Quality Index (US EPA Standard) Calculation

AeroPulse computes the composite Air Quality Index following the US EPA mathematical formula:

$$I_p = \frac{I_{Hi} - I_{Lo}}{BP_{Hi} - BP_{Lo}} \times (C_p - BP_{Lo}) + I_{Lo}$$

Where:
- $I_p$ is the index for pollutant $p$.
- $C_p$ is the truncated concentration of pollutant $p$.
- $BP_{Hi}$ and $BP_{Lo}$ are the breakpoint concentrations corresponding to the category boundaries.
- $I_{Hi}$ and $I_{Lo}$ are the corresponding index breakpoints.

### Official US EPA PM2.5 Breakpoints (2024 Revised Standard)
| Category | AQI Range | 24-hr PM2.5 ($\mu\text{g}/\text{m}^3$) | Target Demographic Health Advisory |
| :--- | :--- | :--- | :--- |
| **Good** | 0 – 50 | 0.0 – 9.0 | Air quality is satisfactory; negligible risk. |
| **Moderate** | 51 – 100 | 9.1 – 35.4 | Unusually sensitive individuals may consider reducing prolonged exertion. |
| **Unhealthy for Sensitive Groups** | 101 – 150 | 35.5 – 55.4 | Children, asthmatics, pregnant women, and older adults should limit exertion. |
| **Unhealthy** | 151 – 200 | 55.5 – 125.4 | Everyone may experience adverse effects; sensitive members more serious effects. |
| **Very Unhealthy** | 201 – 300 | 125.5 – 225.4 | Health alert: risk of serious health effects for entire population. |
| **Hazardous** | 301 – 500+ | 225.5 – 500.0+ | Emergency conditions: entire population likely to experience acute impairment. |

---

## 2. World Health Organization (WHO 2021) Benchmarks

AeroPulse contextualizes raw mass concentrations ($\mu\text{g}/\text{m}^3$) against the **WHO 2021 Air Quality Guidelines**:
- **PM2.5**: 24-hour mean limit = $15.0\,\mu\text{g}/\text{m}^3$ (Annual mean: $5.0\,\mu\text{g}/\text{m}^3$)
- **PM10**: 24-hour mean limit = $45.0\,\mu\text{g}/\text{m}^3$ (Annual mean: $15.0\,\mu\text{g}/\text{m}^3$)
- **$\text{NO}_2$**: 24-hour mean limit = $25.0\,\mu\text{g}/\text{m}^3$ (Annual mean: $10.0\,\mu\text{g}/\text{m}^3$)
- **$\text{O}_3$**: 8-hour peak season limit = $100.0\,\mu\text{g}/\text{m}^3$
- **$\text{SO}_2$**: 24-hour mean limit = $40.0\,\mu\text{g}/\text{m}^3$
- **$\text{CO}$**: 24-hour mean limit = $4,000.0\,\mu\text{g}/\text{m}^3$ ($4\,\text{mg}/\text{m}^3$)

---

## 3. Clean Air Delivery Rate (CADR) Purifier Sizing

CADR calculations strictly adhere to **ANSI/AHAM AC-1** standards:

$$\text{Required CADR}\,(\text{m}^3/\text{h}) = \frac{\text{Room Volume}\,(\text{m}^3) \times \text{Desired ACH}}{\eta_{\text{filter}}}$$

Where:
- $\text{Room Volume} = \text{Length} \times \text{Width} \times \text{Height}$
- $\text{ACH}$ is Air Changes per Hour (default = 4 to 5 for severe winter smog environments).
- $\eta_{\text{filter}}$ is HEPA filtration efficiency ($\ge 99.97\%$ for particle sizes down to $0.3\,\mu\text{m}$).
- To convert to CFM (Cubic Feet per Minute): $\text{CADR}\,(\text{CFM}) = \frac{\text{CADR}\,(\text{m}^3/\text{h})}{1.699}$.

> [!WARNING] Health Outcome Disclaimer
> CADR room sizing formulas provide mathematical estimates of physical particulate clearance rates. Air cleaners do not eliminate gas-phase pollutants (CO, Ozone) unless equipped with sufficient activated carbon bed depth. HEPA filtration significantly lowers inhaled particle exposure but cannot guarantee immunity from respiratory symptoms during hazardous pollution events.

---

## 4. Greenhouse Gas & Emissions Avoidance Physics (DEFRA / US EPA)

Emissions avoided by shifting transit modes are calculated using full life-cycle combustion factors from **UK DEFRA (Department for Environment, Food and Rural Affairs 2023)**:

$$\Delta\text{CO}_2\text{e} = \text{Distance}\,(\text{km}) \times (\text{EF}_{\text{baseline}} - \text{EF}_{\text{alternative}})$$

### Validated Conversion Factors
- **Average Internal Combustion Engine (ICE) Petrol Car**: $0.192\,\text{kg CO}_2\text{e}/\text{km}$
- **Average Diesel Passenger Car**: $0.171\,\text{kg CO}_2\text{e}/\text{km}$
- **Motorcycle / Two-Wheeler (Scooter)**: $0.103\,\text{kg CO}_2\text{e}/\text{km}$
- **City Bus (Average Occupancy)**: $0.068\,\text{kg CO}_2\text{e}/\text{passenger-km}$
- **Urban Electric Metro / Light Rail**: $0.028\,\text{kg CO}_2\text{e}/\text{passenger-km}$
- **Walking / Bicycling**: $0.000\,\text{kg CO}_2\text{e}/\text{km}$ (Zero tailpipe emissions)

### Scientific Distinction: Global $\text{CO}_2$ vs Local Particulate Matter (AQI)
- **$\text{CO}_2$ (Global Climate Driver)**: Greenhouse gases disperse uniformly across the global troposphere and have multi-decade atmospheric lifetimes. Reducing $\text{CO}_2$ combats long-term planetary warming.
- **$\text{PM}_{2.5}$ & $\text{NO}_2$ (Local Health Hazards)**: Particulates and nitrogen oxides remain heavily concentrated in the street-level urban boundary layer (0 – 100 meters), especially during winter nocturnal thermal inversions. Individual modal shifts immediately eliminate local tailpipe exhaust, but regional AQI is dominated by aggregated municipal emissions, industrial plumes, and meteorology.
