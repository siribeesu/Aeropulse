# Contributing to AeroPulse

Thank you for your interest in contributing to AeroPulse! We welcome contributions to improve air quality intelligence, environmental modeling, accessibility, and security.

---

## 1. Development Workflow

### Prerequisites
- **Node.js**: v20 or v22 LTS (`npm ci` for clean install)
- **Python**: 3.11+
- **Docker & Compose**: (Optional, for local containerized Postgres/Redis testing)

### Setup
```bash
# Clone the repository
git clone https://github.com/siribeesu/Aeropulse.git
cd Aeropulse

# Install frontend dependencies cleanly
cd frontend
npm ci
cd ..

# Install backend dependencies
pip install -r backend/requirements.txt
```

---

## 2. Monorepo Quality Verification

Before submitting a Pull Request, ensure all linters, formatting checks, and test suites pass:

```bash
# Run both frontend and backend linters
npm run lint

# Check backend PEP 8 formatting
python -m ruff format --check backend

# Run frontend tests
npm run test:frontend

# Run backend tests with 75% coverage enforcement
npm run test:backend

# Run production frontend build
npm run build
```

---

## 3. Pull Request Guidelines

1. Branch naming: `feat/feature-name`, `fix/issue-description`, or `docs/update-title`.
2. Ensure every new API route is accompanied by automated Pytest unit/integration tests.
3. Ensure every UI component maintains WCAG 2.1 AA accessibility (keyboard navigable, non-color indicators, screen-reader chart table alternatives).
4. Fill out the Pull Request template completely.
