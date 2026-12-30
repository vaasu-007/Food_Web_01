from datetime import date, timedelta


def _register_and_login(client, email: str, role: str, org_name: str):
    res = client.post(
        "/api/auth/register",
        json={
            "full_name": f"{role.title()} User",
            "email": email,
            "phone": "+91 9876543210",
            "password": "Password123!",
            "role": role,
            "organization_name": org_name,
            "organization_type": "Restaurant" if role == "donor" else "NGO",
            "address": "42 MG Road",
            "city": "Bengaluru",
        },
    )
    assert res.status_code == 201, res.text

    login_res = client.post(
        "/api/auth/login",
        json={"email": email, "password": "Password123!"},
    )
    assert login_res.status_code == 200, login_res.text
    return login_res.json()["access_token"]


def test_health_check(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"


def test_inventory_rbac_and_crud(client):
    donor_token = _register_and_login(client, "donor1@example.com", "donor", "Green Bistro")
    donor2_token = _register_and_login(client, "donor2@example.com", "donor", "Other Bistro")
    ngo_token = _register_and_login(client, "ngo1@example.com", "receiver", "Nourish NGO")

    today = date.today()
    # Donor creates inventory
    create_res = client.post(
        "/api/inventory",
        headers={"Authorization": f"Bearer {donor_token}"},
        json={
            "product_code": "PRD-101",
            "name": "Organic Tomatoes",
            "category": "Fresh Produce",
            "unit": "kg",
            "min_stock_level": 10,
            "avg_daily_consumption": 5,
            "batch_number": "BCH-001",
            "quantity": 25,
            "purchase_date": str(today),
            "expiry_date": str(today + timedelta(days=4)),
            "storage_type": "Refrigerated",
            "storage_temperature": "4C",
        },
    )
    assert create_res.status_code == 201
    batch_id = create_res.json()["batch_id"]

    # Another donor cannot read donor1's private inventory batch
    forbidden_donor = client.get(
        f"/api/inventory/{batch_id}",
        headers={"Authorization": f"Bearer {donor2_token}"},
    )
    assert forbidden_donor.status_code == 404

    # NGO cannot access donor inventory endpoint
    ngo_forbidden = client.get(
        "/api/inventory",
        headers={"Authorization": f"Bearer {ngo_token}"},
    )
    assert ngo_forbidden.status_code == 403


def test_donation_safety_gate_and_full_workflow(client):
    donor_token = _register_and_login(client, "donor@example.com", "donor", "Green Bistro")
    ngo_token = _register_and_login(client, "ngo@example.com", "receiver", "Nourish NGO")

    # Safety flags must both be True
    unsafe_res = client.post(
        "/api/donations",
        headers={"Authorization": f"Bearer {donor_token}"},
        json={
            "food_name": "Fresh Salad Bowls",
            "category": "Prepared Meals",
            "quantity": 20,
            "unit": "portions",
            "preparation_date": "2026-12-30T08:00:00Z",
            "use_by_deadline": "2026-12-30T20:00:00Z",
            "storage_condition": "Refrigerated",
            "food_temperature": "4C",
            "pickup_location": "42 MG Road",
            "city": "Bengaluru",
            "collection_window": "2 PM - 6 PM",
            "safety_hygiene_verified": False,
            "safety_temp_verified": True,
        },
    )
    assert unsafe_res.status_code == 400

    # Valid safe donation
    safe_res = client.post(
        "/api/donations",
        headers={"Authorization": f"Bearer {donor_token}"},
        json={
            "food_name": "Fresh Salad Bowls",
            "category": "Prepared Meals",
            "quantity": 20,
            "unit": "portions",
            "preparation_date": "2026-12-30T08:00:00Z",
            "use_by_deadline": "2026-12-30T20:00:00Z",
            "storage_condition": "Refrigerated",
            "food_temperature": "4C",
            "pickup_location": "42 MG Road",
            "city": "Bengaluru",
            "collection_window": "2 PM - 6 PM",
            "safety_hygiene_verified": True,
            "safety_temp_verified": True,
        },
    )
    assert safe_res.status_code == 201
    donation_id = safe_res.json()["id"]

    # NGO requests donation
    req_res = client.post(
        f"/api/donations/{donation_id}/request",
        headers={"Authorization": f"Bearer {ngo_token}"},
        json={
            "requested_quantity": 20,
            "beneficiaries_count": 20,
            "preferred_pickup_time": "2026-12-30 16:00",
            "contact_details": "Maya (+91 9900155667)",
        },
    )
    assert req_res.status_code == 201
    request_id = req_res.json()["id"]

    # NGO cannot approve its own request
    ngo_approve = client.put(
        f"/api/requests/{request_id}/approve",
        headers={"Authorization": f"Bearer {ngo_token}"},
    )
    assert ngo_approve.status_code == 403

    # Donor approves request
    donor_approve = client.put(
        f"/api/requests/{request_id}/approve",
        headers={"Authorization": f"Bearer {donor_token}"},
    )
    assert donor_approve.status_code == 200
    assert donor_approve.json()["status"] == "Approved"


def test_predictions_mock_flags(client):
    donor_token = _register_and_login(client, "pred@example.com", "donor", "Green Bistro")
    today = date.today()

    exp_res = client.post(
        "/api/predictions/expiry",
        headers={"Authorization": f"Bearer {donor_token}"},
        json={
            "product_name": "Baby Spinach",
            "category": "Fresh Produce",
            "quantity": 10,
            "purchase_date": str(today),
            "expiry_date": str(today + timedelta(days=1)),
        },
    )
    assert exp_res.status_code == 200
    assert exp_res.json()["is_mock_prediction"] is True


def test_demand_forecast_uses_trained_model_when_history_given(client):
    donor_token = _register_and_login(client, "demand@example.com", "donor", "Demand Bistro")
    start = date.today()
    history = [20.0 + (i % 7) for i in range(40)]  # 40 days of sales, oldest first

    res = client.post(
        "/api/predictions/demand",
        headers={"Authorization": f"Bearer {donor_token}"},
        json={
            "product_id": 1,
            "start_date": str(start),
            "historical_sales": history,
            "available_inventory": 100,
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["model_status"] == "ml_model_loaded"
    assert body["is_mock_prediction"] is False
    assert len(body["daily_forecast"]) == 7
    assert all(item["predicted_demand"] >= 0 for item in body["daily_forecast"])
    assert body["total_7day_forecasted_demand"] == round(
        sum(item["predicted_demand"] for item in body["daily_forecast"]), 2
    )


def test_demand_forecast_short_history_falls_back_to_mock(client):
    donor_token = _register_and_login(client, "short@example.com", "donor", "Short Bistro")
    res = client.post(
        "/api/predictions/demand",
        headers={"Authorization": f"Bearer {donor_token}"},
        json={
            "product_id": 2,
            "start_date": str(date.today()),
            "historical_sales": [5.0, 6.0, 7.0],
            "available_inventory": 10,
        },
    )
    assert res.status_code == 200
    assert res.json()["is_mock_prediction"] is True


def test_demo_demand_summary_and_expiry_predictions(client):
    summary = client.get("/api/predictions/demo/demand/summary")
    assert summary.status_code == 200
    body = summary.json()
    assert len(body["daily"]) == 7
    assert body["series_count"] == 5

    expiry = client.get("/api/predictions/demo/expiry")
    assert expiry.status_code == 200
    data = expiry.json()
    assert data["available"] is True
    assert len(data["items"]) == 15
    assert all(item["predicted_risk"] for item in data["items"])
    assert all(0.0 <= item["confidence"] <= 1.0 for item in data["items"])
