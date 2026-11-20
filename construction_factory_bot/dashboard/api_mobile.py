"""Mobil PWA uchun backend qatlami (TZ: "Mobil versiya (PWA)").

Texnik topshiriq (11-bo'lim, D): "Sayt mobil telefonda ilova kabi ishlaydi,
offline rejimda katalog va buyurtma saqlaydi".

Ikki endpoint:
  GET /api/mobile/bootstrap — ilova konfiguratsiyasi, foydalanuvchi, rol va
                              ruxsat etilgan ekranlar ro'yxati
  GET /api/mobile/home      — rolga mos "bugungi ish" kartochkalari

Nega ekranlar serverdan keladi: `config.ROLES` dagi rol matritsasi yagona
manba bo'lib qoladi. Yangi rol yoki ekran qo'shilganda mobil ilovani qayta
yig'ish shart emas — klient faqat kelgan ro'yxatni chizadi.
"""
from datetime import datetime, timedelta
from typing import Any, Dict, List

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from config import ROLES, role_can_view, role_see_cost
from database import models
from database.session import get_db
from dashboard.auth import (
    SESSION_IDLE_MINUTES,
    SESSION_MINUTES,
    AuthUser,
    get_current_user,
)

router = APIRouter(prefix="/api/mobile", tags=["mobile"])

# Ilova versiyasi — bootstrap javobida keladi (eski klientni aniqlash uchun).
MOBILE_APP = {
    "name": "Qurilish CRM Mobile",
    "version": "1.0.0",
    "min_supported_version": "1.0.0",
    "api_version": "v1",
}

# Mobil ekranlar. `module` — config.ROLES dagi ruxsat kaliti (None = hammaga).
# `tab: True` — pastki navigatsiyada ko'rinadigan asosiy ekranlar.
MOBILE_SCREENS: List[Dict[str, Any]] = [
    {"key": "home", "label": "Asosiy", "icon": "🏠", "module": None, "tab": True},
    {"key": "delivery", "label": "Yetkazish", "icon": "🚚", "module": "delivery", "tab": True},
    {"key": "warehouse", "label": "Ombor", "icon": "📦", "module": "warehouse", "tab": True},
    {"key": "picking", "label": "Yig'ish", "icon": "📋", "module": "picking", "tab": False},
    {"key": "sales", "label": "Sotuv", "icon": "💰", "module": "sales", "tab": True},
    {"key": "crm", "label": "Mijozlar", "icon": "👥", "module": "crm", "tab": False},
    {"key": "fuel", "label": "Yoqilg'i", "icon": "⛽", "module": "fuel", "tab": False},
    {"key": "profile", "label": "Profil", "icon": "👤", "module": None, "tab": True},
]


def allowed_screens(role: str) -> List[Dict[str, Any]]:
    """Rolga ruxsat etilgan mobil ekranlar (config.ROLES asosida)"""
    result = []
    for screen in MOBILE_SCREENS:
        module = screen["module"]
        if module is None or role_can_view(role, module):
            result.append(dict(screen))
    return result


def _iso(dt: datetime) -> str:
    return dt.replace(microsecond=0).isoformat()


@router.get("/bootstrap")
def mobile_bootstrap(user: AuthUser = Depends(get_current_user)):
    """Mobil ilova ishga tushganda kerak bo'ladigan hamma narsa — bitta so'rovda"""
    role = user.role
    info = ROLES.get(role, ROLES["ishchi"])
    return {
        "app": MOBILE_APP,
        "server_time": _iso(datetime.utcnow()),
        "user": user.to_dict(),
        "role": {
            "key": role,
            "label": info["label"],
            "see_cost": role_see_cost(role),
            "discount_limit": info.get("discount_limit", 0),
        },
        "screens": allowed_screens(role),
        "features": {
            "offline_queue": True,   # so'rovlar navbati (sw.js + localStorage)
            "barcode_scanner": True,  # kamera orqali shtrix-kod (keyingi modullar)
            "gps": True,              # haydovchi marshruti
            "push": False,            # Web Push keyingi bosqichda
        },
        "session_policy": {
            "access_ttl_seconds": SESSION_MINUTES * 60,
            "idle_timeout_seconds": SESSION_IDLE_MINUTES * 60,
        },
    }


def _card(key: str, label: str, value: Any, icon: str, module: str, hint: str = "") -> Dict[str, Any]:
    return {"key": key, "label": label, "value": value, "icon": icon, "module": module, "hint": hint}


def _home_cards(db: Session, role: str, see_cost: bool) -> List[Dict[str, Any]]:
    """Rolga mos kartochkalar — har bir kartochka o'z moduli bilan tekshiriladi.

    Ilgari kartochkalar `reports` ruxsatiga bog'langan edi: buxgalter
    (reports + warehouse, lekin production/employees yo'q) mahsulot va xodim
    raqamlarini ham olardi. Endi har bir kartochka o'z moduliga qarab qo'shiladi.
    """
    cards: List[Dict[str, Any]] = []
    now = datetime.utcnow()
    today = now.replace(hour=0, minute=0, second=0, microsecond=0)

    def add(card: Dict[str, Any]) -> None:
        module = card.get("module")
        if module is None or role_can_view(role, module):
            cards.append(card)

    if role_can_view(role, "production"):
        add(_card(
            "products", "Mahsulotlar",
            db.query(models.Product).filter(
                models.Product.is_active == True  # noqa: E712 — SQLAlchemy uslubi
            ).count(),
            "🏭", "production",
        ))

    if role_can_view(role, "warehouse"):
        add(_card(
            "materials", "Xom ashyo",
            db.query(models.RawMaterial).count(), "📦", "warehouse",
        ))
        low = db.query(models.RawMaterial).filter(
            models.RawMaterial.current_stock <= models.RawMaterial.min_stock
        ).count()
        add(_card("low_stock", "Kam qoldiq", low, "⚠️", "warehouse",
                  "Minimal zaxiradan past"))

    # Ombor qiymati — tannarx asosida; see_cost=False rollarga umuman ko'rsatilmaydi
    if role_can_view(role, "reports") and see_cost:
        from database import crud

        value = crud.get_warehouse_statistics(db)["total_raw_materials_value"]
        add(_card("warehouse_value", "Ombor qiymati", round(float(value)), "💎", "reports"))

    if role_can_view(role, "employees"):
        add(_card(
            "employees", "Xodimlar",
            db.query(models.Employee).filter(
                models.Employee.status == models.EmployeeStatus.ACTIVE
            ).count(),
            "👥", "employees",
        ))

    if role_can_view(role, "delivery"):
        open_deliveries = db.query(models.Delivery).filter(
            models.Delivery.status.in_(["tayinlangan", "yo'lda"])
        ).count()
        # "Bugun yetkazildi" — topshirilgan vaqt bo'yicha (created_at emas)
        done_today = db.query(models.Delivery).filter(
            models.Delivery.status == "yetkazildi",
            models.Delivery.delivered_at >= today,
        ).count()
        add(_card("deliveries_open", "Ochiq yetkazish", open_deliveries, "🚚", "delivery"))
        if done_today:
            add(_card("deliveries_done_today", "Bugun yetkazildi", done_today, "✅", "delivery"))

    if role_can_view(role, "picking"):
        picking_open = db.query(models.PickingList).filter(
            models.PickingList.status != "yuborilgan"
        ).count()
        add(_card("picking_open", "Yig'ish varaqalari", picking_open, "📋", "picking"))

    if role_can_view(role, "sales"):
        # Bitta agregat so'rov: barcha sotuv qatorlarini yuklab, Python'da
        # qo'shishdan ko'ra tejamkor (mobil javob tez bo'lishi kerak).
        count, total = db.query(
            func.count(models.Sale.id),
            func.coalesce(func.sum(models.Sale.total_amount), 0.0),
        ).filter(models.Sale.sale_date >= today).one()
        add(_card("sales_today", "Bugungi sotuv", int(count or 0), "🧾", "sales"))
        add(_card("sales_today_sum", "Bugungi summa", round(float(total or 0)), "💰", "sales"))

    return cards


@router.get("/home")
def mobile_home(db: Session = Depends(get_db), user: AuthUser = Depends(get_current_user)):
    """Rolga mos bosh ekran kartochkalari (mobil uchun yengil javob)"""
    try:
        cards = _home_cards(db, user.role, user.see_cost)
        return {
            "role": user.role,
            "cards": cards,
            "server_time": _iso(datetime.utcnow()),
        }
    except Exception as exc:  # bitta metrika yiqilsa ekran bo'sh qolmasin
        return {"role": user.role, "cards": [], "error": str(exc)}
