# AeroPulse — Privacy & Data Processing Policy

**Effective Date:** November 2026  
**Applicability:** Global (GDPR, CCPA, and CPRA Compliant)

---

## 1. Principles of Data Minimization

AeroPulse is designed with privacy-by-design principles:
- **No Third-Party Advertising Trackers**: AeroPulse contains zero commercial telemetry beacons, ad cookies, or cross-site fingerprinting scripts.
- **Server-Side Credential Confinement**: All third-party AI keys reside strictly in server-side environment variables and are never bundled into client JavaScript.
- **Geospatial Anonymization**: Coordinates submitted in civic incident reports are automatically fuzzed to 2 decimal places (~1.1 km area blur) before database persistence.

---

## 2. Data Categories & Retention Schedules

| Data Category | Purpose | Retention Period | Storage Location |
| :--- | :--- | :--- | :--- |
| **Atmospheric Cache** | Ambient weather & AQI queries | 15 minutes (ephemeral TTL) | Redis / Local LRU Memory |
| **Personal Profile** | Demographic recommendations | Retained until user deletes profile | Encrypted Relational Database |
| **Civic Incident Reports** | Public health hot-spot awareness | Active 90 days; archived afterwards | Relational Database (Fuzzed GPS) |
| **Impact Logs** | Lifetime carbon calculation | Retained until user deletes records | User-Scoped Relational Database |
| **HTTP Request Logs** | DDoS mitigation & SLA metrics | 7 days rolling buffer | Ephemeral Server Logs |

---

## 3. User Privacy Rights (GDPR / CCPA)

### 3.1 Right to Access & Data Portability (GDPR Art. 20)
Users can export a complete machine-readable JSON copy of their stored profile, impact logs, and saved diurnal routines via:
```http
GET /api/user/data-export
```

### 3.2 Right to Erasure / "To Be Forgotten" (GDPR Art. 17)
Users can permanently purge all stored profile parameters, action logs, and routine plans at any time via:
```http
DELETE /api/user/data
```
Upon execution, all matching records are irrevocably deleted from the primary database and related caches.
