"""
Mobil PWA backend testlari (`dashboard/api_mobile.py`) va marshrut tartibi.

Qamrov:
- `allowed_screens()` — ekranlar rol bo'yicha filtrlanadi (config.ROLES).
- `_home_cards()` — kartochkalar rol moduli bo'yicha filtrlanadi (regressiya:
  ilgari hammasi `reports` ruxsatiga bog'langan edi).
- `GET /api/mobile/bootstrap` — 401 (tokensiz) va 200 (direktor) holatlari.
- `GET /api/mobile/home` — javob shakli.
- `GET /api/events/stats` — marshrut tartibi (literal yo'l parametrli yo'ldan
  oldin bo'lishi shart; aks holda 422 `int_parsing`).
"""
from datetime import datetime

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from config import ROLES
from database import models
from database.session import get_db
from dashboard.api_mobile import _home_cards, allowed_screens


# ---------- In-memory DB ----------
@pytest.fixture
def session():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    models.Base.metadata.create_all(engine)
    Session = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    s = Session()
    yield s
    s.close()
    models.Base.metadata.drop_all(engine)
    engine.dispose()


@pytest.fixture
def seeded(session):
    """Har xil modullarga tegishli bittadan yozuv (kartochka tekshiruvi uchun)."""
    product = models.Product(name="Mobil Sement", category="sement", unit="qop",
                             selling_price=12000, production_cost=7000, is_active=True)
    material = models.RawMaterial(name="Mobil Klinker", category="asosiy", unit="kg",
                                 current_stock=10, min_stock=100, price_per_unit=500)
    employee = models.Employee(
        telegram_id=9901, full_name="Mobil Xodim", phone_number="+998909990001",
        position="Ishchi", department="ishlab chiqarish",
        status=models.EmployeeStatus.ACTIVE, hire_date=datetime.utcnow(),
        role="ishchi",
    )
    sale = models.Sale(invoice_number="MB-1", product_id=1, quantity=2,
                       unit_price=12000, total_amount=24000,
                       sale_date=datetime.utcnow())
    session.add_all([product, material, employee, sale])
    session.commit()
    return {"product": product, "material": material, "employee": employee, "sale": sale}


@pytest.fixture
def client(session):
    from dashboard.app import app

    def _override_get_db():
        yield session

    app.dependency_overrides[get_db] = _override_get_db
    c = TestClient(app)
    yield c
    app.dependency_overrides.clear()


# ---------- Rol bo'yicha ekranlar ----------
class TestAllowedScreens:
    def test_every_role_has_home_and_profile(self):
        for role in ROLES:
            keys = [s["key"] for s in allowed_screens(role)]
            assert "home" in keys and "profile" in keys

    def test_module_screens_filtered_by_role(self):
        # Kassir faqat sotuv modulini ko'radi
        kassir = {s["key"] for s in allowed_screens("kassir")}
        assert "sales" in kassir
        assert "warehouse" not in kassir
        assert "delivery" not in kassir

        # Omborchi ombor + yig'ish, lekin sotuv yo'q
        omborchi = {s["key"] for s in allowed_screens("omborchi")}
        assert {"warehouse", "picking"} <= omborchi
        assert "sales" not in omborchi

    def test_unknown_role_falls_back_to_ishchi(self):
        keys = {s["key"] for s in allowed_screens("yoq_bunday_rol")}
        assert "warehouse" in keys and "delivery" not in keys


# ---------- Home kartochkalari (regressiya) ----------
class TestHomeCards:
    def _keys(self, session, role):
        return [c["key"] for c in _home_cards(session, role, see_cost=True)]

    def test_direktor_gets_all_groups(self, session, seeded):
        keys = self._keys(session, "direktor")
        assert {"products", "materials", "employees", "sales_today"} <= set(keys)

    def test_kassir_gets_only_sales(self, session, seeded):
        keys = self._keys(session, "kassir")
        # Kassir production/employees/warehouse ko'rmaydi
        assert "products" not in keys
        assert "employees" not in keys
        assert "materials" not in keys
        assert {"sales_today", "sales_today_sum"} <= set(keys)
        # Sotuv summasi to'g'ri hisoblanadi (24 000)
        cards = {c["key"]: c["value"] for c in _home_cards(session, "kassir", see_cost=True)}
        assert cards["sales_today"] == 1
        assert cards["sales_today_sum"] == 24000

    def test_buxgalter_has_no_products_or_employees(self, session, seeded):
        """Regressiya: avval buxgalter `reports` orqali mahsulot/xodim ko'rardi."""
        keys = self._keys(session, "buxgalter")
        assert "products" not in keys
        assert "employees" not in keys
        assert "materials" in keys          # warehouse ruxsati bor
        assert "warehouse_value" in keys    # reports + see_cost

    def test_ishchi_gets_production_and_warehouse_not_sales(self, session, seeded):
        keys = self._keys(session, "ishchi")
        assert {"products", "materials"} <= set(keys)
        assert "sales_today" not in keys

    def test_warehouse_value_hidden_without_see_cost(self, session, seeded):
        """Tannarx asosidagi ko'rsatkich see_cost=False da qo'shilmaydi."""
        keys = [c["key"] for c in _home_cards(session, "buxgalter", see_cost=False)]
        assert "warehouse_value" not in keys

    def test_haydovchi_gets_delivery_group(self, session, seeded):
        keys = self._keys(session, "haydovchi")
        assert "deliveries_open" in keys
        assert "products" not in keys


# ---------- API (marshrutlar) ----------
class TestMobileApiRoutes:
    def test_bootstrap_requires_auth(self):
        """Tokensiz so'rov 401 bo'lishi kerak (admin override vaqtincha olib tashlanadi)."""
        from dashboard.app import app
        from dashboard.auth import get_current_user

        saved = app.dependency_overrides.pop(get_current_user, None)
        try:
            with TestClient(app) as c:
                assert c.get("/api/mobile/bootstrap").status_code == 401
        finally:
            if saved is not None:
                app.dependency_overrides[get_current_user] = saved

    def test_bootstrap_shape(self, client):
        r = client.get("/api/mobile/bootstrap")
        assert r.status_code == 200
        body = r.json()
        assert body["app"]["version"]
        assert isinstance(body["screens"], list) and body["screens"]
        assert "session_policy" in body
        assert "role" in body

    def test_home_returns_card_shape(self, client):
        r = client.get("/api/mobile/home")
        assert r.status_code == 200
        body = r.json()
        assert "cards" in body and isinstance(body["cards"], list)
        for card in body["cards"]:
            assert {"key", "label", "value", "icon", "module"} <= set(card)


class TestEventStatsRouteOrder:
    def test_events_stats_is_not_shadowed_by_event_id(self, client):
        """`/events/{event_id}` literal `/events/stats` ni 'yeb qo'ymasligi kerak."""
        r = client.get("/api/events/stats?limit=5")
        assert r.status_code == 200, r.text
        assert "total_events" in r.json()