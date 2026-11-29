# AeroPulse Privacy, Security & Data Retention Policy

AeroPulse is designed with privacy-first engineering, minimizing data retention and protecting user location privacy.

---

## 1. Privacy Principles & Coordinate Fuzzing

### Geographic Location Privacy
- **End-to-End Coordinate Fuzzing**: Ambient location coordinates submitted for incident reports or local AQI queries are fuzzed to two decimal places (precision: $\pm 0.01^\circ \approx 1.1\text{ km}$). Precise residential GPS points are never stored in persistence databases or emitted in server logs.
- **Anonymous Reporting**: Community members may submit reports with `privacy_level="Anonymous"`. Public response payloads strictly mask the submitter's identity as `"Anonymous Resident"`.

### Data Retention Periods
- **Civic Incident Reports**: Retained for a maximum of 30 days for municipal review and community verification, after which expired reports are automatically purged.
- **Atmospheric Telemetry Caches**: Cached weather and pollutant responses expire automatically after 15 minutes (`CACHE_TTL_SECONDS = 900`).
- **Session Records**: Guest session identifiers (`X-Session-ID`) are scoped locally and can be reset at any time by the user.

---

## 2. Server-Side Security & Secret Protection

- **Zero-Logging Policy**: Server logs strictly redact authorization headers, bearer tokens, passwords, full geographic coordinates, and user personal health notes.
- **Server-Side API Key Confinement**: Third-party AI credentials (such as `GEMINI_API_KEY`) reside exclusively in server-side environment variables and are never bundled into client JavaScript.
- **Password Hashing**: User credentials use strong one-way hashing via bcrypt with a cost factor of 12 rounds.
- **JWT Authentication**: Tokens are signed using HMAC-SHA256 with expiration timestamps and can be conveyed via secure, HTTP-only, SameSite=Lax cookies to prevent client-side script interception.

---

## 3. Network, CORS & HTTP Security Headers

Every response emitted by the AeroPulse backend includes production-hardened HTTP headers:

```http
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=31536000; includeSubDomains
Permissions-Policy: geolocation=(self), microphone=(), camera=()
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https: blob:; connect-src 'self' https://*.open-meteo.com https://generativelanguage.googleapis.com; frame-ancestors 'none';
```

### CORS Allowed Origins
Cross-Origin Resource Sharing is strictly constrained to explicit application domains (e.g. `https://aeropulse.vercel.app`, `http://localhost:5173`). Wildcard `*` origins with credentials are explicitly blocked.

---

## 4. Continuous Security Verification

- **Automated Dependency Auditing**: CI continuously audits Node and Python dependencies for known CVEs.
- **Secret Scanning**: GitHub push protection prevents accidental commits of API keys or environment secrets.
- **Container Scanning**: Production Docker images use minimal, hardened Alpine and Debian-slim runtimes.
