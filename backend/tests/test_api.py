import os
import sys
from datetime import date, timedelta
from pathlib import Path

# Configure isolated test SQLite DB BEFORE importing app modules
TEST_DB = Path(__file__).resolve().parent / "test_sneha.db"
if TEST_DB.exists():
    TEST_DB.unlink()

os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB.as_posix()}"
os.environ["JWT_SECRET_KEY"] = "test-secret-key-for-pytest-only-do-not-use-in-prod-123456"
os.environ["INITIAL_OWNER_EMAIL"] = "owner@example.com"
os.environ["INITIAL_OWNER_PASSWORD"] = "StrongOwnerPass123!"
os.environ["ENVIRONMENT"] = "test"

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import pytest
from fastapi.testclient import TestClient

from app.database.base import Base
from app.database.session import SessionLocal, engine
from app.main import app
from app.services.seed_service import seed_menu_data


@pytest.fixture(scope="session", autouse=True)
def setup_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_menu_data(db)
    finally:
        db.close()
    yield
    engine.dispose()
    if TEST_DB.exists():
        TEST_DB.unlink()


@pytest.fixture()
def client():
    with TestClient(app) as c:
        yield c


def login_token(client: TestClient, email: str, password: str) -> str:
    res = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200, res.text
    return res.json()["access_token"]


def test_health_and_root(client):
    assert client.get("/").status_code == 200
    r = client.get("/api/v1/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_menu_catalog_160_dishes_and_filters(client):
    cats = client.get("/api/v1/menu/categories").json()
    assert len(cats) == 17

    all_items = client.get("/api/v1/menu/items").json()
    assert len(all_items) == 160

    veg_items = client.get("/api/v1/menu/items?veg=true").json()
    non_veg_items = client.get("/api/v1/menu/items?veg=false").json()
    assert len(veg_items) + len(non_veg_items) == 160
    assert all(i["veg"] for i in veg_items)
    assert all(not i["veg"] for i in non_veg_items)

    biryani = client.get("/api/v1/menu/items?category=biryani&q=dum").json()
    assert len(biryani) >= 1
    assert any("biryani" in i["name"].lower() for i in biryani)


def test_public_order_server_side_pricing(client):
    payload = {
        "name": "Ramesh Kumar",
        "phone": "+91 98480 12345",
        "notes": "Less spice please",
        "takeaway": True,
        "payment": "cash",
        "items": [
            {"item_id": "idli", "quantity": 2},
            {"item_id": "pesarattu", "quantity": 1},
        ],
    }
    res = client.post("/api/v1/orders", json=payload)
    assert res.status_code == 201, res.text
    data = res.json()
    assert data["bill_reference"].startswith("ONL-")
    assert data["total_amount"] == 60 * 2 + 100
    assert data["payment_status"] == "unpaid"


def test_reservation_and_catering_validation_and_creation(client):
    future = (date.today() + timedelta(days=3)).isoformat()
    past = (date.today() - timedelta(days=2)).isoformat()

    # Invalid past date rejected
    bad = client.post(
        "/api/v1/reservations",
        json={"name": "Ananya", "phone": "9848011111", "date": past, "time": "19:30", "guests": 4},
    )
    assert bad.status_code == 422

    # Valid reservation
    ok_res = client.post(
        "/api/v1/reservations",
        json={
            "name": "Ananya Rao",
            "phone": "+91 98480 11111",
            "date": future,
            "time": "19:30",
            "guests": 6,
            "notes": "Window table",
        },
    )
    assert ok_res.status_code == 201, ok_res.text
    assert ok_res.json()["status"] == "new"
    assert ok_res.json()["booking_fee"] == 100

    # Valid catering
    ok_cat = client.post(
        "/api/v1/catering",
        json={
            "name": "Srinivas Reddy",
            "phone": "9848022222",
            "event_type": "Wedding",
            "date": future,
            "guests": 250,
            "details": "Traditional banana leaf lunch",
        },
    )
    assert ok_cat.status_code == 201, ok_cat.text
    assert ok_cat.json()["status"] == "new"


def test_auth_rbac_and_admin_workflows(client):
    # Unauthenticated blocked
    assert client.get("/api/v1/admin/analytics").status_code == 401

    # Regular customer registration & RBAC denial
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": "guest@example.com",
            "password": "GuestPassword123!",
            "full_name": "Guest User",
        },
    )
    assert reg.status_code == 201
    guest_headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}
    assert client.get("/api/v1/admin/analytics", headers=guest_headers).status_code == 403

    # Owner login succeeds
    owner_token = login_token(client, "owner@example.com", "StrongOwnerPass123!")
    headers = {"Authorization": f"Bearer {owner_token}"}

    # Online order completion & payment update
    orders = client.get("/api/v1/admin/online-orders", headers=headers).json()
    assert len(orders) >= 1
    oid = orders[0]["id"]
    upd_status = client.patch(
        f"/api/v1/admin/online-orders/{oid}/status",
        headers=headers,
        json={"completed": True},
    )
    assert upd_status.status_code == 200
    assert upd_status.json()["completed_at"] is not None

    upd_pay = client.patch(
        f"/api/v1/admin/online-orders/{oid}/payment",
        headers=headers,
        json={"payment_status": "paid", "payment_method": "upi"},
    )
    assert upd_pay.status_code == 200
    assert upd_pay.json()["payment_status"] == "paid"

    # Counter bill create, search, and soft-delete
    bill = client.post(
        "/api/v1/admin/counter-bills",
        headers=headers,
        json={
            "customer_name": "Table 4",
            "order_type": "dine_in",
            "payment_method": "upi",
            "items": [{"item_id": "idli", "quantity": 3}],
        },
    )
    assert bill.status_code == 201, bill.text
    bill_data = bill.json()
    assert bill_data["bill_reference"].startswith("OFF-")
    assert bill_data["total_amount"] == 180

    # Unified bill search
    found = client.get(
        f"/api/v1/admin/bills/search?q={bill_data['bill_reference']}", headers=headers
    )
    assert found.status_code == 200
    assert len(found.json()["results"]) == 1

    # Sales analytics reflects both online and offline orders
    analytics = client.get("/api/v1/admin/analytics", headers=headers).json()
    assert analytics["total_orders"] >= 2
    assert analytics["total_revenue"] >= 400

    # Delete counter bill (soft delete)
    del_res = client.delete(
        f"/api/v1/admin/counter-bills/{bill_data['id']}", headers=headers
    )
    assert del_res.status_code == 200

    # Reservations & Catering status transitions
    reservations = client.get("/api/v1/admin/reservations", headers=headers).json()
    r_upd = client.patch(
        f"/api/v1/admin/reservations/{reservations[0]['id']}",
        headers=headers,
        json={"status": "confirmed"},
    )
    assert r_upd.status_code == 200
    assert r_upd.json()["status"] == "confirmed"

    enquiries = client.get("/api/v1/admin/catering", headers=headers).json()
    c_upd = client.patch(
        f"/api/v1/admin/catering/{enquiries[0]['id']}",
        headers=headers,
        json={"status": "menu_agreed", "agreed_menu_notes": "Full Andhra wedding spread"},
    )
    assert c_upd.status_code == 200
    assert c_upd.json()["status"] == "menu_agreed"

    # Menu item CRUD (create -> update -> archive)
    new_dish = client.post(
        "/api/v1/admin/menu/items",
        headers=headers,
        json={
            "name": "Special Ragi Sangati",
            "category": "Biryani",
            "description": "Traditional Andhra millet balls.",
            "price": 140,
            "veg": True,
        },
    )
    assert new_dish.status_code == 201, new_dish.text
    dish_id = new_dish.json()["id"]
    patched = client.patch(
        f"/api/v1/admin/menu/items/{dish_id}",
        headers=headers,
        json={"price": 155},
    )
    assert patched.status_code == 200 and patched.json()["price"] == 155
    archived = client.delete(f"/api/v1/admin/menu/items/{dish_id}", headers=headers)
    assert archived.status_code == 200

    # Photo upload rejects fake non-image bytes
    bad_upload = client.post(
        "/api/v1/admin/uploads/dish-photo",
        headers=headers,
        files={"file": ("evil.jpg", b"not-an-image", "image/jpeg")},
    )
    assert bad_upload.status_code == 400

    # Owner grant & revoke
    granted = client.post(
        "/api/v1/admin/owners", headers=headers, json={"email": "guest@example.com"}
    )
    assert granted.status_code == 200 and granted.json()["role"] == "owner"
    assert client.get("/api/v1/admin/analytics", headers=guest_headers).status_code == 200
    revoked = client.delete(
        f"/api/v1/admin/owners/{granted.json()['id']}", headers=headers
    )
    assert revoked.status_code == 200
    assert client.get("/api/v1/admin/analytics", headers=guest_headers).status_code == 403
