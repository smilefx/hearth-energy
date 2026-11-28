"""Preview server: serves the built panel with a mock backend (engine + memory store).

Run: python panel/dev/server.py  ->  http://localhost:8766
Synthetic demo data only, nothing from a real Home Assistant.
"""

from __future__ import annotations

import importlib.util
import json
import math
import random
import sys
import uuid
from datetime import date, datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
COMP = ROOT / "custom_components" / "hearth_energy"
spec = importlib.util.spec_from_file_location("engine", COMP / "engine.py")
engine = importlib.util.module_from_spec(spec)
sys.modules["engine"] = engine
spec.loader.exec_module(engine)

TODAY = date.today()
random.seed(7)

SOURCES = {
    "sensor.washer_energy": 0.9,
    "sensor.fridge_energy": 0.75,
    "sensor.office_pc_energy": 1.6,
}


def plug_series() -> dict[str, dict[date, float]]:
    out = {}
    start = TODAY - timedelta(days=500)
    for sid, avg in SOURCES.items():
        s = {}
        d = start
        while d <= TODAY:
            s[d] = max(0.0, random.gauss(avg, avg * 0.35)) if sid != "sensor.washer_energy" or random.random() < 0.35 else 0.0
            d += timedelta(days=1)
        out[sid] = s
    return out


PLUGS = plug_series()


def temps() -> dict[date, float]:
    out = {}
    d = TODAY - timedelta(days=1200)
    while d <= TODAY:
        doy = d.timetuple().tm_yday
        out[d] = 10 - 10 * math.cos((doy - 15) / 365 * 2 * math.pi) + random.gauss(0, 3)
        d += timedelta(days=1)
    return out


TEMPS = temps()


def readings(start: date, end: date, step_days: int, start_value: float, per_day, jitter=3) -> list[dict]:
    out = []
    value = start_value
    d = start
    while d <= end:
        out.append({"id": uuid.uuid4().hex[:12], "ts": f"{d.isoformat()}T{random.randint(7, 20):02d}:{random.choice(['05', '20', '40'])}", "value": round(value, 1), "note": ""})
        nxt = d + timedelta(days=step_days + random.randint(-jitter, jitter))
        value += sum(per_day(d + timedelta(days=i)) for i in range((nxt - d).days))
        d = nxt
    return out


def elec_day(d: date) -> float:
    return 7.5 + 2.0 * math.cos((d.timetuple().tm_yday - 10) / 365 * 2 * math.pi) * (1.05 if d.year >= TODAY.year else 1)


def gas_day(d: date) -> float:
    t = TEMPS.get(d, 10)
    return 0.45 + max(0.0, 15 - t) * 0.26


def water_day(d: date) -> float:
    return 0.32


ps = date(TODAY.year - (1 if TODAY.month < 3 else 0), 3, 1)
METERS = {
    "strom": {
        "id": "strom", "name": "Strom", "kind": "electricity", "unit": "kWh", "factor": 1, "number": "1ESY1160123456", "provider": "Stadtwerke",
        "period_start": "2023-11-01", "period_months": 12, "payments_per_period": 12, "payment_day": 15,
        "tariffs": [
            {"id": "t1", "valid_from": "2023-11-01", "unit_price": 0.389, "base_price_year": 142.8, "monthly_payment": 98},
            {"id": "t2", "valid_from": "2025-01-01", "unit_price": 0.342, "base_price_year": 156.0, "monthly_payment": 84},
            {"id": "t5", "valid_from": "2026-04-01", "unit_price": 0.318, "base_price_year": 162.0, "monthly_payment": 76},
        ],
        "sources": list(SOURCES), "areas": [], "exclude": [], "weighting": "profile", "temperature_entity": "", "base_share": 0.2,
        "reading_interval": 30, "statistics": True, "readings": readings(date(2023, 3, 2), TODAY - timedelta(days=9), 30, 41230.0, elec_day),
    },
    "gas": {
        "id": "gas", "name": "Gas", "kind": "gas", "unit": "m³", "factor": 10.3 * 0.9545, "calorific_value": 10.3, "z_number": 0.9545, "number": "", "provider": "",
        "period_start": "2024-10-01", "period_months": 12, "payments_per_period": 11, "payment_day": 1,
        "tariffs": [{"id": "t3", "valid_from": "2024-01-01", "unit_price": 0.1149, "base_price_year": 189.0, "monthly_payment": 115}],
        "sources": [], "areas": [], "exclude": [], "weighting": "degree_days", "temperature_entity": "sensor.outdoor_temperature", "base_share": 0.15,
        "reading_interval": 60, "statistics": False, "readings": readings(date(2024, 10, 1), TODAY - timedelta(days=75), 61, 8120.0, gas_day, 6),
    },
    "wasser": {
        "id": "wasser", "name": "Wasser", "kind": "water", "unit": "m³", "factor": 1, "number": "", "provider": "",
        "period_start": "2025-01-01", "period_months": 12, "payments_per_period": 12, "payment_day": 1,
        "tariffs": [{"id": "t4", "valid_from": "2025-01-01", "unit_price": 4.61, "base_price_year": 96.0, "monthly_payment": 0}],
        "sources": [], "areas": [], "exclude": [], "weighting": "even", "temperature_entity": "", "base_share": 0.2,
        "reading_interval": 0, "statistics": False, "readings": [{"id": "w1", "ts": "2025-01-02T10:00", "value": 512.4, "note": "Jahresablesung"}],
    },
}
ORDER = list(METERS)


def compute_all() -> dict:
    res = {}
    for mid, m in METERS.items():
        src = {s: PLUGS[s] for s in m.get("sources", []) if s in PLUGS}
        r = engine.compute(m, TODAY, src, TEMPS if m.get("weighting") == "degree_days" else None)
        r = {k: v for k, v in r.items() if not k.startswith("_")}
        r["sources"] = list(src)
        res[mid] = r
    return res


def payload() -> dict:
    return {"loaded": True, "version": "dev", "currency": "EUR", "is_admin": True, "meters": [METERS[m] for m in ORDER if m in METERS], "results": compute_all()}


def handle(msg: dict):
    t = msg["type"].split("/", 1)[1]
    if t == "data" or t == "subscribe":
        return payload()
    if t == "meter/save":
        m = dict(msg["meter"])
        mid = m.get("id") or uuid.uuid4().hex[:12]
        m["id"] = mid
        m["readings"] = METERS.get(mid, {}).get("readings", [])
        for tr in m["tariffs"]:
            tr.setdefault("id", uuid.uuid4().hex[:8])
        METERS[mid] = m
        if mid not in ORDER:
            ORDER.append(mid)
        return {"meter_id": mid}
    if t == "candidates":
        area_of = {"sensor.washer_energy": "keller", "sensor.dryer_energy": "keller", "sensor.fridge_energy": "kueche", "sensor.office_pc_energy": "buero"}
        return {"entities": sorted(e for e, a in area_of.items() if a in msg["areas"])}
    if t == "meter/delete":
        METERS.pop(msg["meter_id"], None)
        return None
    if t == "reading/save":
        m = METERS[msg["meter_id"]]
        r = dict(msg["reading"])
        r.setdefault("id", uuid.uuid4().hex[:12])
        m["readings"] = sorted([x for x in m["readings"] if x["id"] != r["id"]] + [r], key=lambda x: x["ts"])
        return {"reading_id": r["id"]}
    if t == "reading/delete":
        m = METERS[msg["meter_id"]]
        m["readings"] = [x for x in m["readings"] if x["id"] != msg["reading_id"]]
        return None
    if t == "readings/import":
        m = METERS[msg["meter_id"]]
        rows = [dict(r, id=uuid.uuid4().hex[:12]) for r in msg["readings"]]
        ts = {r["ts"] for r in rows}
        m["readings"] = sorted([x for x in m["readings"] if x["ts"] not in ts] + rows, key=lambda x: x["ts"])
        return {"count": len(rows)}
    raise ValueError(t)


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):  # quiet
        pass

    def _send(self, code: int, body: bytes, ctype: str) -> None:
        self.send_response(code)
        self.send_header("content-type", ctype)
        self.send_header("cache-control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path.startswith("/hearth_energy_static/"):
            f = COMP / "frontend" / path.rsplit("/", 1)[1]
            return self._send(200, f.read_bytes(), "text/javascript; charset=utf-8")
        f = Path(__file__).parent / "index.html"
        return self._send(200, f.read_bytes(), "text/html; charset=utf-8")

    def do_POST(self):
        msg = json.loads(self.rfile.read(int(self.headers["content-length"])))
        try:
            body = json.dumps({"ok": True, "result": handle(msg)}, default=str)
        except Exception as err:  # noqa: BLE001
            body = json.dumps({"ok": False, "error": str(err)})
        self._send(200, body.encode(), "application/json")


if __name__ == "__main__":
    print("http://localhost:8766/hearth-energy")
    ThreadingHTTPServer(("127.0.0.1", 8766), Handler).serve_forever()
