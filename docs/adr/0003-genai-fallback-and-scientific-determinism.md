# ADR 0003: GenAI Advisory Grounding & Deterministic Scientific Fallbacks

## Status
Accepted

## Context
Aura, the clean-air virtual assistant, provides actionable environmental guidance for families, vulnerable demographics (infants, asthmatics, pregnant women, elderly), and outdoor workers. 

Relying entirely on generative language models for health-critical environmental advice presents distinct risks:
1. **Hallucination & Medical Safety**: Unconstrained LLMs may offer clinical diagnoses, invent nonexistent air quality measurements, or suggest opening windows during hazardous thermal inversions.
2. **Quota Exhaustion & Cost**: LLM API outages or budget exhaustion could disable the entire recommendation system.
3. **Reproducibility**: Health and safety guidance must be grounded in verified atmospheric physics and public health guidelines (US EPA, WHO, DEFRA).

## Decision
1. **5-Point Structured Schema**:
   All AI responses conform to a strict 5-part structure:
   - `1. Current Situation`: Atmospheric facts and dominant pollutant concentrations.
   - `2. Identified Risk`: Physiological impact tailored to user demographics.
   - `3. Recommended Action`: Immediate practical steps (N95 mask, HEPA purifier CADR).
   - `4. Expected Benefit`: Estimated percentage reduction in inhaled particulate dose.
   - `5. Environmental Impact`: Emission avoidance and community sustainability relevance.
2. **Deterministic Scientific Rule Engine Fallback**:
   - If `GEMINI_API_KEY` is omitted, unconfigured, or upstream quota is exceeded, AeroPulse automatically activates its built-in rule engine (`generate_deterministic_explanation()`).
   - The rule engine uses pre-validated US EPA AQI breakpoints and demographic matrices, ensuring 100% operational uptime at zero marginal API cost.
3. **Explicit Non-Clinical Boundary**:
   - Every advisory view displays prominent medical notices stating that recommendations are environmental safety guidelines, not clinical diagnoses.
   - Emergency guidance advises immediate medical care for acute respiratory distress.

## Consequences
- Guaranteed zero-downtime operation regardless of external AI service availability.
- High transparency, demographic grounding, and verifiable guidance safety.
