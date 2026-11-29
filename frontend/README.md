# AeroPulse Frontend Application

AeroPulse is a high-performance, accessible, and scientifically grounded clean-air intelligence platform built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Recharts**.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js**: v20 or v22 LTS
- **npm**: v10+

### Installation
```bash
# From repository root
cd frontend
npm install
```

### Local Development Server
```bash
npm run dev
# Starts local Vite development server at http://localhost:5173
```

### Run Automated Unit & Component Tests
```bash
npm test
# Executes Vitest component test suites
```

### Code Quality & Linting
```bash
npm run lint
# Fast, type-aware lint validation with Oxlint
```

### Production Build
```bash
npm run build
# TypeScript validation (`tsc -b`) and Vite production bundle generation into dist/
```

---

## ⚙️ Environment Variables

Create a `.env` or `.env.production` file in `frontend/`:

| Variable | Default Value | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | Base URL for AeroPulse Backend API. For standalone frontend deployments pointing to remote backend, set to `https://api.aeropulse.org/api`. |

---

## 🏛️ Architecture Overview

```
frontend/
├── src/
│   ├── components/         # Modular presentation controls
│   │   ├── Navbar.tsx      # Navigation, AQI warning status & auth controls
│   │   ├── MetricCard.tsx  # High-contrast pollutant stat tiles
│   │   ├── AirChart.tsx    # 24-hr Recharts trajectory with accessible HTML table
│   │   ├── ErrorBoundary.tsx# Runtime crash protection & telemetry logger
│   │   └── Modals/         # Onboarding, CADR calculator, and settings
│   ├── views/              # Main application views
│   │   ├── DashboardView.tsx   # Real-time atmospheric metrics & safe windows
│   │   ├── ChatView.tsx        # Aura GenAI environmental consultant
│   │   ├── RoutineView.tsx     # Smart daily personalized routine planner
│   │   ├── ImpactView.tsx      # Carbon avoidance & transit savings tracker
│   │   └── CommunityView.tsx   # Verified civic incident reporting & challenges
│   ├── services/           # HTTP clients & API abstraction layers
│   ├── types/              # Strict TypeScript data models & API contracts
│   └── __tests__/          # Vitest testing suite
```

---

## ♿ Accessibility (a11y) & Usability Principles

1. **Non-Color Dependent Indicators**:
   - Every AQI visual color is accompanied by text category labels (`Good`, `Moderate`, `Poor (Sensitive)`, `Unhealthy`, `Very Poor`, `Hazardous`) and screen-reader accessible icons.
2. **Accessible Chart Data Tables**:
   - Interactive SVG charts (Recharts) include visually-hidden or expandable data tables (`aria-label="24-Hour Air Quality Trajectory Table"`) so screen readers (NVDA, VoiceOver) can access raw pollutant values.
3. **Focus States & Keyboard Navigation**:
   - All interactive buttons, modals, and input controls implement `focus-visible:ring-2 focus-visible:ring-emerald-500 focus:outline-none`.
   - Modals trap focus and close upon `Escape` keypress.
4. **Contrast & Zoom Scalability**:
   - Text elements conform to WCAG 2.1 AA 4.5:1 contrast ratios across both light and dark atmospheric backgrounds.
   - Layout scales fluidly up to 400% zoom without horizontal layout clipping.

---

## 🛡️ Error Boundary & Telemetry Reporting

The frontend includes an application-level `ErrorBoundary` component that intercepts unhandled runtime exceptions, presents a recovery UI with actionable reload buttons, and logs structured error payloads (including component stack trace, URL path, and timestamp) for monitoring.

---

## 🚢 Deployment Configuration

### 1. Monorepo Root Deployment (Vercel / Docker)
When deployed alongside the backend in a monorepo, requests to `/api/*` are routed to the FastAPI backend, while non-API requests are served by the built static bundle (`frontend/dist/index.html`).

### 2. Standalone Frontend Deployment
When deploying frontend only to Vercel, Netlify, or Cloudflare Pages:
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_BASE_URL` to your production FastAPI API URL.
