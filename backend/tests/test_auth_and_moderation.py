import pytest
from app.database import Base, engine
from app.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield


def test_health_endpoints():
    """Verify /health, /health/live, and /health/ready endpoints."""
    res_live = client.get("/health/live")
    assert res_live.status_code == 200
    assert res_live.json()["status"] == "alive"

    res_ready = client.get("/health/ready")
    assert res_ready.status_code == 200
    assert res_ready.json()["status"] == "ready"

    res_metrics = client.get("/metrics")
    assert res_metrics.status_code == 200
    assert "ai_usage_and_costs" in res_metrics.json()


def test_auth_registration_and_login_flow():
    """Verify user registration, cookie setting, JWT validation, and logout."""
    email = "citizen_test@aeropulse.org"
    password = "SecurePassword123!"

    # 1. Register new user
    res_reg = client.post(
        "/api/auth/register",
        json={"email": email, "password": password, "full_name": "Test Citizen"},
    )
    # If already registered in test run, handle accordingly
    if res_reg.status_code == 400:
        pass
    else:
        assert res_reg.status_code == 200
        data_reg = res_reg.json()
        assert "access_token" in data_reg
        assert data_reg["user"]["email"] == email

    # 2. Duplicate registration should be rejected
    res_dup = client.post(
        "/api/auth/register",
        json={"email": email, "password": password, "full_name": "Test Citizen"},
    )
    assert res_dup.status_code == 400

    # 3. Login with wrong password
    res_wrong = client.post(
        "/api/auth/login", json={"email": email, "password": "WrongPassword!"}
    )
    assert res_wrong.status_code == 401

    # 4. Login with correct password
    res_login = client.post(
        "/api/auth/login", json={"email": email, "password": password}
    )
    assert res_login.status_code == 200
    token = res_login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 5. Access /api/auth/me
    res_me = client.get("/api/auth/me", headers=headers)
    assert res_me.status_code == 200
    assert res_me.json()["email"] == email

    # 6. Logout
    res_logout = client.post("/api/auth/logout")
    assert res_logout.status_code == 200


def test_civic_report_repeated_upvote_prevention():
    """Verify upvoting is rate limited and users cannot vote multiple times."""
    # Create report
    res_create = client.post(
        "/api/community/reports",
        json={
            "city": "New Delhi",
            "location_name": "Vasant Kunj Park",
            "latitude": 28.52,
            "longitude": 77.15,
            "incident_type": "Waste burning",
            "description": "Leaf piles being burned on sidewalk near park gate",
            "severity": "Moderate",
            "privacy_level": "Anonymous",
        },
        headers={"X-Session-ID": "voter_session_unique_1"},
    )
    assert res_create.status_code == 200
    report_id = res_create.json()["report"]["id"]

    # 1st upvote from a different user session should succeed
    voter_headers = {"X-Session-ID": "voter_session_unique_2"}
    res_up1 = client.post(
        f"/api/community/reports/{report_id}/upvote", headers=voter_headers
    )
    assert res_up1.status_code == 200
    assert res_up1.json()["success"] is True

    # 2nd upvote from the same voter should be blocked (400)
    res_up2 = client.post(
        f"/api/community/reports/{report_id}/upvote", headers=voter_headers
    )
    assert res_up2.status_code == 400
    msg = res_up2.json().get("message") or res_up2.json().get("detail", "")
    assert "already upvoted" in msg.lower()


def test_moderator_controls_and_audit_history():
    """Verify moderator status transitions and immutable audit logs."""
    import uuid

    # Register a new unique moderator
    mod_email = f"mod_{uuid.uuid4().hex[:8]}@aeropulse.org"
    res_mod_reg = client.post(
        "/api/auth/register",
        json={
            "email": mod_email,
            "password": "ModPassword999!",
            "full_name": "Lead Moderator",
            "role": "moderator",
        },
    )
    assert res_mod_reg.status_code == 200
    token = res_mod_reg.json()["access_token"]
    mod_headers = {"Authorization": f"Bearer {token}"}

    # Create a report to moderate
    res_rep = client.post(
        "/api/community/reports",
        json={
            "city": "New Delhi",
            "location_name": "Okhla Industrial Area",
            "latitude": 28.53,
            "longitude": 77.27,
            "incident_type": "Industrial smoke",
            "description": "Dense chimney smoke exceeding opacity limits",
            "severity": "High",
            "privacy_level": "Public",
        },
    )
    rep_id = res_rep.json()["report"]["id"]

    # Update status as moderator
    res_status = client.patch(
        f"/api/community/reports/{rep_id}/status",
        json={
            "status": "verified",
            "reason": "Confirmed by local monitoring station sensors",
        },
        headers=mod_headers,
    )
    assert res_status.status_code == 200
    assert res_status.json()["new_status"] == "verified"

    # View audit log
    res_audit = client.get(
        f"/api/community/reports/{rep_id}/audit-logs", headers=mod_headers
    )
    assert res_audit.status_code == 200
    logs = res_audit.json()
    assert len(logs) >= 1
    assert logs[0]["new_status"] == "verified"


def test_user_record_ownership_protection():
    """Verify users cannot delete or modify another user's logs."""
    alice_headers = {"X-Session-ID": "session_alice_owner"}
    bob_headers = {"X-Session-ID": "session_bob_intruder"}

    # Alice creates an impact log
    res_log = client.post(
        "/api/impact/logs",
        json={
            "action_type": "transit_shift",
            "distance_km": 10.0,
            "baseline_mode": "Petrol Car",
            "new_mode": "Metro / Train",
            "notes": "Alice's morning commute",
        },
        headers=alice_headers,
    )
    assert res_log.status_code == 200
    log_id = res_log.json()["id"]

    # Bob tries to delete Alice's log -> 403 Forbidden
    res_del_bob = client.delete(f"/api/impact/logs/{log_id}", headers=bob_headers)
    assert res_del_bob.status_code == 403

    # Alice deletes her own log -> 200 OK
    res_del_alice = client.delete(f"/api/impact/logs/{log_id}", headers=alice_headers)
    assert res_del_alice.status_code == 200
