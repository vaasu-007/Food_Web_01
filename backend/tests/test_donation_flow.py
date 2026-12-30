from datetime import date, timedelta


def _register(client, email, role, name, org):
    res = client.post(
        "/api/auth/register",
        json={
            "full_name": name,
            "email": email,
            "password": "password123",
            "role": role,
            "organization_name": org,
            "organization_type": "Restaurant",
            "address": "1 Test Street",
            "city": "Bengaluru",
        },
    )
    assert res.status_code == 201, res.text
    login = client.post("/api/auth/login", json={"email": email, "password": "password123"})
    assert login.status_code == 200, login.text
    return {"Authorization": f"Bearer {login.json()['access_token']}"}


def test_donation_visible_to_receiver_and_full_flow(client):
    donor = _register(client, "flow-donor@example.com", "donor", "Donor Person", "Flow Bistro")
    receiver = _register(client, "flow-ngo@example.com", "receiver", "Ngo Person", "Flow Kitchen")
    today = date.today()

    created = client.post(
        "/api/donations",
        headers=donor,
        json={
            "food_name": "Vegetable Curry",
            "category": "Prepared Meals",
            "quantity": 20,
            "unit": "kg",
            "preparation_date": f"{today}T08:00:00",
            "use_by_deadline": f"{today + timedelta(days=1)}T18:00:00",
            "storage_condition": "Refrigerated",
            "food_temperature": "4C",
            "pickup_location": "12 MG Road",
            "city": "Bengaluru",
            "collection_window": "16:00-18:00",
            "safety_hygiene_verified": True,
            "safety_temp_verified": True,
        },
    )
    assert created.status_code == 201, created.text
    donation_id = created.json()["id"]

    # The receiver can see the donation the donor published
    listed = client.get("/api/donations", headers=receiver)
    assert listed.status_code == 200
    assert any(d["id"] == donation_id for d in listed.json())

    # Receiver requests it
    req = client.post(
        f"/api/donations/{donation_id}/request",
        headers=receiver,
        json={
            "requested_quantity": 10,
            "beneficiaries_count": 30,
            "preferred_pickup_time": "16:30",
            "contact_details": "ngo@example.com",
        },
    )
    assert req.status_code == 201, req.text
    request_id = req.json()["id"]

    # Donor sees the request; receiver sees their own request
    donor_reqs = client.get("/api/requests", headers=donor).json()
    assert [r["id"] for r in donor_reqs] == [request_id]
    recv_reqs = client.get("/api/requests", headers=receiver).json()
    assert [r["id"] for r in recv_reqs] == [request_id]
    assert recv_reqs[0]["collection_id"] is None

    # Donor approves -> collection is created
    approved = client.put(f"/api/requests/{request_id}/approve", headers=donor)
    assert approved.status_code == 200, approved.text
    collection_id = client.get("/api/requests", headers=receiver).json()[0]["collection_id"]
    assert collection_id is not None

    # Receiver confirms collection
    done = client.put(
        f"/api/collections/{collection_id}/confirm",
        headers=receiver,
        json={"collected_quantity": 10},
    )
    assert done.status_code == 200, done.text
    assert done.json()["status"] == "Collected"


def test_receiver_cannot_see_other_organizations_requests(client):
    donor = _register(client, "iso-donor@example.com", "donor", "Iso Donor", "Iso Bistro")
    recv_a = _register(client, "iso-a@example.com", "receiver", "Recv A", "Org A")
    recv_b = _register(client, "iso-b@example.com", "receiver", "Recv B", "Org B")
    today = date.today()
    donation_id = client.post(
        "/api/donations",
        headers=donor,
        json={
            "food_name": "Bread", "category": "Bakery & Bread", "quantity": 5, "unit": "kg",
            "preparation_date": f"{today}T08:00:00",
            "use_by_deadline": f"{today + timedelta(days=1)}T18:00:00",
            "storage_condition": "Ambient", "food_temperature": "Room",
            "pickup_location": "1 Bakery Lane", "city": "Bengaluru",
            "collection_window": "10:00-12:00",
            "safety_hygiene_verified": True, "safety_temp_verified": True,
        },
    ).json()["id"]
    client.post(
        f"/api/donations/{donation_id}/request", headers=recv_a,
        json={"requested_quantity": 2, "beneficiaries_count": 5,
              "preferred_pickup_time": "11:00", "contact_details": "a@example.com"},
    )
    assert client.get("/api/requests", headers=recv_b).json() == []
