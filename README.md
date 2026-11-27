# AeroPulse — GenAI-Powered Smart Air Quality & Pollution Assistant

A modern, responsive, full-stack, GenAI-driven environmental companion designed to help families and urban communities navigate severe winter smog, atmospheric thermal inversions, and chronic air pollution.

AeroPulse goes far beyond displaying raw AQI numbers — it explains **what the pollution means**, **why it matters to your health**, **what practical daily actions you should take**, and **how your individual choices directly reduce emissions**.

---

## 🌟 Key Modules & Features

### 1. Personalized Air Quality Dashboard
- **Authentic Real-Time Atmospheric Feed**: Integrates directly with global atmospheric sensors via Open-Meteo (zero fake generated numbers).
- **Comprehensive Pollutant Matrix**: Real-time concentrations for **PM2.5**, **PM10**, **NO₂**, **SO₂**, **CO**, and **O₃** benchmarked against **WHO 24-hr guideline thresholds**.
- **Meteorological Context**: Live temperature, relative humidity, wind speed, wind vector direction, and atmospheric dispersion analysis.
- **Dynamic 24-Hour Trends**: Interactive Recharts area chart showing hourly US AQI trajectories with color-coded safety zones.
- **7-Day Atmospheric Outlook**: Multi-day forecast models predicting pollution spikes.
- **Multi-City Comparison**: Compare live air quality across multiple worldwide locations side-by-side.
- **Location Flexibility**: Search any global city, use browser GPS location, or pick popular metropolitan hubs.

### 2. GenAI-Powered Personal Assistant (Aura)
- **Natural Language Environmental Reasoning**: Answers pressing queries such as:
  - *"Is it safe to go jogging outside today?"*
  - *"Can I open my windows right now?"*
  - *"How can I protect children and seniors from winter smog?"*
  - *"How can I build an affordable DIY air cleaner?"*
  - *"What should I do if indoor air feels stuffy?"*
- **5-Point Structured Explanation Model**:
  1. **Current Situation**: What is happening in the air and why.
  2. **Identified Risk**: Why this specific concentration matters for your profile.
  3. **Recommended Action**: Practical steps with budget-tiered options (Free / Low-Budget / Advanced).
  4. **Expected Benefit**: How this shields respiratory health.
  5. **Environmental Impact**: How individual action mitigates pollution.
- **Medical Disclaimer**: Never diagnoses illnesses; provides responsible precautions and directs acute distress to clinical care.
- **Gemini API Integration**: Uses Google's `gemini-1.5-flash` with graceful fallback to our built-in contextual environmental reasoning engine.

### 3. Smart Daily Routine Planner
- **Diurnal Pollution Planning**: Custom morning, afternoon, evening, and night schedules tailored to current air conditions and boundary layer inversions.
- **Customized by Occupation**: Specialized schedules for *Working Professionals*, *Students*, *Homemakers*, *Senior Citizens*, and *Remote Workers*.
- **Solar Dispersion Window**: Accurately identifies mid-afternoon atmospheric mixing when outdoor air is safest.

### 4. Indoor Air Quality (IAQ) Improvement Assistant
- **Safe Ventilation Timing**: Predicts the optimal time to crack windows for stale CO₂ evacuation without pulling in heavy outdoor smog.
- **Interactive HEPA CADR Calculator**: Computes exact Clean Air Delivery Rate (m³/h and CFM) required for 4–5 Air Changes per Hour (ACH) based on room dimensions.
- **Scientifically Honest Plants Directory**: Clarifies the 1989 NASA Clean Air Study vs real-world home limitations (plants help with micro-humidity and mental wellness, but **do not** filter PM2.5 smog).
- **Tiered Solutions**: Free habits (range-hood hygiene, damp mopping), Low-budget solutions (Corsi-Rosenthal MERV-13 box fans, door draft stoppers), and Advanced solutions (True HEPA H13/H14, NDIR CO₂ sensors).

### 5. Sustainable Lifestyle Recommendations
- Actionable alternatives covering **Mobility**, **Clean Cooking**, **Zero Waste & Anti-Burning**, and **Home Energy Conservation**.
- Habit commitment tracker with estimated annual CO₂ and fuel savings.

### 6. Environmental Impact Calculator
- **Interactive Commute & Energy Simulator**: Sliders for daily distance, transit mode shift (e.g., Petrol Car → Metro, Bicycle, or Carpool), and household electricity reduction.
- **Transparent Science Standards**: Employs DEFRA and US EPA greenhouse gas inventory factors:
  - Petrol Car: `0.192 kg CO2e / km`
  - Two-Wheeler: `0.103 kg CO2e / km`
  - Metro / Electric Train: `0.028 kg CO2e / km`
  - Bicycle / Walk: `0.000 kg CO2e / km`
  - Electricity Grid Factor: `0.71 kg CO2e / kWh`
- **Distinction Note**: Scientifically differentiates global greenhouse gas emissions (CO₂e) from localized particulate smog (PM2.5 / NO₂).
- **Personal Action Log**: Record real trips and track your personal sustainability score.

### 7. Community Awareness & Civic Engagement
- **Weekly Community Challenges**: "No Private Vehicle Day", "Public Transport Week", "Zero Burning Pledge", and "Kilowatt Saver".
- **Civic Incident Reporting**: Report waste burning, visible industrial smoke, or construction dust storms with anonymized privacy safeguards and community upvoting.
- **Clean-Air Knowledge Library**: Concise explainers on thermal inversion, PM2.5 alveolar diffusion, and True HEPA mechanics.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Tailwind CSS, Recharts, Lucide React, Vite |
| **Backend** | Python 3.11+, FastAPI, Uvicorn, SQLAlchemy, SQLite, Pydantic v2 |
| **GenAI / LLM** | Google Gemini API (`gemini-1.5-flash`) + Intelligent Context-Grounded Fallback Engine |
| **External APIs** | Open-Meteo Air Quality & Weather API (Global, high-precision, keyless) |

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# (Optional) Create virtual environment
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run FastAPI backend server
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
The backend API is now live at `http://127.0.0.1:8000`. You can test endpoints via Swagger docs at `http://127.0.0.1:8000/docs`.

### 2. Frontend Setup

```bash
# In another terminal, navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```
The application will open at `http://localhost:5173`.

---

## 🔑 Environment Configuration

Create a `.env` file in the project root or backend directory (or copy `.env.example`):

```ini
# Optional: Google Gemini API key for GenAI assistant capabilities
# Get a free key at: https://aistudio.google.com/app/apikey
GEMINI_API_KEY=

# Database URL (defaults to aeropulse.db SQLite file)
DATABASE_URL=sqlite:///./aeropulse.db

# Server settings
HOST=127.0.0.1
PORT=8000
```
*Note: Even without a Gemini API key, AeroPulse includes an intelligent, rule-grounded contextual environmental reasoning engine that dynamically responds with full 5-point structured explanations.*

---

## 🧪 Verification & Feature Testing

1. **Dashboard & AQI**: Search any city (e.g. *New Delhi*, *London*, *Beijing*, *Los Angeles*) or click **"Locate Me"**. Verify real-time AQI, PM2.5 concentrations, and 24-hr hourly trend curves.
2. **AI Assistant**: Open the **AI Assistant** tab. Click any prompt pill (e.g., *"Can I open my windows right now?"*). Observe the personalized 5-point structured response and medical disclaimer.
3. **Daily Planner**: Switch occupations (*Working Professional*, *Student*, *Senior Citizen*) and click **"Regenerate"** to see diurnal smog-adapted schedules.
4. **Indoor Air**: Open **Indoor Air** and use the **CADR Calculator** to calculate exact air purifier ratings for your room size. Toggle the **Plants Guide** to read scientific reality checks.
5. **Impact Tracker**: Slide distance and switch commute modes. Observe live avoided CO₂, fuel saved, and tree equivalents. Click **"Log Clean-Air Action"** to save a record.
6. **Community**: Join a challenge, explore educational articles, or click **"Report Pollution Incident"** to test civic reporting.
7. **Compare**: Click **"Compare"** in the top navigation bar to compare air quality between cities side-by-side.
