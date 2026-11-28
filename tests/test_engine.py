"""Tests for the pure calculation engine (run: python -m pytest tests)."""

from __future__ import annotations

import importlib.util
import math
import sys
from datetime import date, timedelta
from pathlib import Path

_PATH = Path(__file__).parents[1] / "custom_components" / "hearth_energy" / "engine.py"
_spec = importlib.util.spec_from_file_location("hearth_engine", _PATH)
engine = importlib.util.module_from_spec(_spec)
sys.modules["hearth_engine"] = engine
_spec.loader.exec_module(engine)


def meter(**kw):
    base = {
        "id": "m1",
        "kind": "electricity",
        "unit": "kWh",
        "factor": 1,
        "period_start": "2024-03-01",
        "period_months": 12,
        "payments_per_period": 12,
        "payment_day": 1,
        "tariffs": [{"valid_from": "2020-01-01", "unit_price": 0.30, "base_price_year": 120, "monthly_payment": 80}],
        "readings": [],
    }
    base.update(kw)
    return base


def test_add_months_clamps_day():
    assert engine.add_months(date(2024, 1, 31), 1) == date(2024, 2, 29)
    assert engine.add_months(date(2024, 1, 31), 2) == date(2024, 3, 31)
    assert engine.add_months(date(2024, 3, 1), -1) == date(2024, 2, 1)


def test_period_index():
    a = date(2024, 3, 1)
    assert engine.period_index(a, 12, date(2024, 3, 1)) == 0
    assert engine.period_index(a, 12, date(2025, 2, 28)) == 0
    assert engine.period_index(a, 12, date(2025, 3, 1)) == 1
    assert engine.period_index(a, 12, date(2023, 12, 1)) == -1


def test_interval_is_conserved_and_plugs_are_known():
    readings = [{"id": "a", "ts": "2025-01-01T12:00", "value": 1000}, {"id": "b", "ts": "2025-01-31T12:00", "value": 1300}]
    plug = {date(2025, 1, 1) + timedelta(days=i): 2.0 for i in range(40)}
    res = engine.compute(meter(readings=readings), date(2025, 1, 31), {"sensor.pc": plug})
    total = sum(r["actual"] for r in res["recent"])
    assert math.isclose(total, 300, abs_tol=0.05)
    jan10 = next(r for r in res["recent"] if r["date"] == "2025-01-10")
    assert math.isclose(jan10["sources"]["sensor.pc"], 2.0, abs_tol=1e-6)
    # Rest is spread evenly inside one month (profile weight is constant per month).
    assert math.isclose(jan10["actual"], 10.0, abs_tol=0.01)


def test_sources_exceeding_meter_are_scaled():
    readings = [{"id": "a", "ts": "2025-01-01T00:00", "value": 0}, {"id": "b", "ts": "2025-01-11T00:00", "value": 10}]
    plug = {date(2025, 1, 1) + timedelta(days=i): 5.0 for i in range(10)}
    res = engine.compute(meter(readings=readings), date(2025, 1, 11), {"sensor.x": plug})
    assert any(w["code"] == "sources_exceed_meter" for w in res["warnings"])
    assert math.isclose(sum(r["actual"] for r in res["recent"]), 10, abs_tol=0.01)


def test_meter_replacement_keeps_counter_continuous():
    readings = [
        {"id": "a", "ts": "2025-01-01T12:00", "value": 5000},
        {"id": "b", "ts": "2025-02-01T12:00", "value": 10, "old_value": 5300},
        {"id": "c", "ts": "2025-03-01T12:00", "value": 210},
    ]
    points, warnings = engine.continuous_counter(readings)
    assert not warnings
    assert [p["counter"] for p in points] == [5000, 5300, 5500]


def _two_years():
    readings = []
    counter = 10000.0
    d = date(2023, 3, 1)
    weights = engine.default_daily_weights("electricity")
    while d <= date(2025, 6, 1):
        readings.append({"id": d.isoformat(), "ts": f"{d.isoformat()}T12:00", "value": round(counter, 1)})
        nxt = engine.add_months(d, 1)
        counter += sum(10 * weights[(d + timedelta(days=i)).month - 1] for i in range((nxt - d).days))
        d = nxt
    return readings


def test_periods_costs_and_payments():
    res = engine.compute(meter(readings=_two_years()), date(2025, 6, 15))
    by_status = {p["status"]: p for p in res["periods"] if p["status"] != "past"}
    past = [p for p in res["periods"] if p["status"] == "past"]
    assert [p["start"] for p in past] == ["2023-03-01", "2024-03-01"]
    full = past[1]
    assert full["start"] == "2024-03-01" and full["end"] == "2025-02-28"
    assert full["coverage"] == 1.0
    assert math.isclose(full["consumption"], 3652.5 * 365 / 365.25, rel_tol=0.01)
    assert math.isclose(full["cost_total"], full["consumption"] * 0.30 + 120 * 365 / 365, rel_tol=0.001)
    assert full["paid_total"] == 960
    cur = by_status["current"]
    assert [p["done"] for p in cur["payments"]].count(True) == 4  # Mar, Apr, May, Jun
    assert cur["paid_to_date"] == 320
    # Forecast of the running period is close to a full year of 10 kWh/day.
    assert math.isclose(cur["consumption"], 3650, rel_tol=0.02)
    assert res["summary"]["suggested_payment"] == math.ceil(cur["cost_total"] / 12)
    assert abs(res["trend"] - 1) < 0.02
    assert res["summary"]["vs_last_period"] is not None and abs(res["summary"]["vs_last_period"]) < 0.02


def test_tariff_change_mid_period():
    tariffs = [
        {"valid_from": "2024-03-01", "unit_price": 0.30, "base_price_year": 0, "monthly_payment": 50},
        {"valid_from": "2024-09-01", "unit_price": 0.40, "base_price_year": 0, "monthly_payment": 70},
    ]
    res = engine.compute(meter(readings=_two_years(), tariffs=tariffs, weighting="even"), date(2025, 6, 15))
    full = next(p for p in res["periods"] if p["start"] == "2024-03-01")
    assert full["paid_total"] == 6 * 50 + 6 * 70
    assert 0.30 * full["consumption"] < full["cost_total"] < 0.40 * full["consumption"]


def test_gas_conversion_factor():
    res = engine.compute(
        meter(kind="gas", unit="m³", factor=10.0, readings=_two_years(), tariffs=[{"valid_from": "2020-01-01", "unit_price": 0.1, "base_price_year": 0, "monthly_payment": 0}]),
        date(2025, 6, 15),
    )
    full = next(p for p in res["periods"] if p["start"] == "2024-03-01")
    assert math.isclose(full["billing_consumption"], full["consumption"] * 10, rel_tol=1e-6)
    assert math.isclose(full["cost_total"], full["consumption"] * 10 * 0.1, rel_tol=1e-3)


def test_single_reading_has_no_forecast():
    res = engine.compute(meter(readings=[{"id": "a", "ts": "2025-01-01", "value": 1}]), date(2025, 2, 1))
    assert res["summary"]["cost_forecast"] is None
    assert res["days_since_reading"] == 31


def test_no_readings():
    res = engine.compute(meter(), date(2025, 2, 1))
    assert res["last_reading"] is None
    assert res["summary"]["consumption_to_date"] == 0


def test_degree_days_weighting_puts_more_on_cold_days():
    readings = [{"id": "a", "ts": "2025-01-01T00:00", "value": 0}, {"id": "b", "ts": "2025-01-03T00:00", "value": 30}]
    temps = {date(2025, 1, 1): 0.0, date(2025, 1, 2): 10.0}
    res = engine.compute(meter(kind="gas", weighting="degree_days", base_share=0, readings=readings), date(2025, 1, 3), temps=temps)
    days = {r["date"]: r["actual"] for r in res["recent"]}
    assert math.isclose(days["2025-01-01"], 20, abs_tol=0.01)
    assert math.isclose(days["2025-01-02"], 10, abs_tol=0.01)


def test_payment_change_after_first_month_and_finished_period():
    tariffs = [
        {"valid_from": "2025-11-10", "unit_price": 0.3058, "base_price_year": 158.16, "monthly_payment": 14},
        {"valid_from": "2025-12-10", "unit_price": 0.3058, "base_price_year": 158.16, "monthly_payment": 110},
    ]
    readings = [{"id": str(i), "ts": f"{d}T12:00", "value": v} for i, (d, v) in enumerate(
        [("2025-11-10", 1000), ("2026-02-10", 1900), ("2026-06-10", 2900), ("2026-11-20", 4300)])]
    res = engine.compute(meter(period_start="2025-11-10", payment_day=24, tariffs=tariffs, readings=readings), date(2026, 11, 28))
    finished = next(p for p in res["periods"] if p["start"] == "2025-11-10")
    assert [p["amount"] for p in finished["payments"]] == [14] + [110] * 11
    assert finished["paid_total"] == 14 + 11 * 110
    last = res["summary"]["last_period"]
    assert last and last["start"] == "2025-11-10" and last["paid_total"] == 1224


def test_barely_covered_leading_period_is_dropped():
    readings = [{"id": "a", "ts": "2025-12-20T12:00", "value": 0}, {"id": "b", "ts": "2026-03-01T12:00", "value": 700}]
    res = engine.compute(meter(period_start="2025-01-06", readings=readings), date(2026, 3, 2))
    assert res["periods"][0]["start"] == "2026-01-06"


def test_payments_every_two_months():
    tariffs = [
        {"valid_from": "2025-09-07", "unit_price": 2.1217, "base_price_year": 163.71, "monthly_payment": 55},
        {"valid_from": "2026-01-01", "unit_price": 2.1217, "base_price_year": 163.71, "monthly_payment": 80},
    ]
    readings = [{"id": "a", "ts": "2025-09-13T12:00", "value": 100}, {"id": "b", "ts": "2026-09-10T12:00", "value": 230}]
    res = engine.compute(
        meter(kind="water", unit="m³", period_start="2024-09-13", payments_per_period=6, payment_day=11, tariffs=tariffs, readings=readings),
        date(2026, 11, 28),
    )
    p = next(x for x in res["periods"] if x["start"] == "2025-09-13")
    assert [x["date"] for x in p["payments"]] == ["2025-11-11", "2026-01-11", "2026-03-11", "2026-05-11", "2026-07-11", "2026-09-11"]
    assert p["paid_total"] == 55 + 5 * 80
    assert engine.payment_step(12, 11) == 1 and engine.payment_step(12, 4) == 3 and engine.payment_step(12, 12) == 1


def test_first_payment_sets_the_rhythm():
    m = meter(period_start="2025-01-01", payments_per_period=6, payment_day=1, first_payment="2025-02-15", readings=[])
    res = engine.compute(m, date(2025, 6, 1))
    cur = next(x for x in res["periods"] if x["status"] == "current")
    assert [x["date"] for x in cur["payments"]] == ["2025-02-15", "2025-04-15", "2025-06-15", "2025-08-15", "2025-10-15", "2025-12-15"]


def test_payments_in_chosen_months():
    tariffs = [
        {"valid_from": "2025-09-07", "unit_price": 2.1217, "base_price_year": 163.71, "monthly_payment": 55},
        {"valid_from": "2026-01-01", "unit_price": 2.1217, "base_price_year": 163.71, "monthly_payment": 80},
    ]
    m = meter(kind="water", unit="m³", period_start="2024-09-13", payment_day=11, payment_months=[11, 1, 3, 5, 7, 9],
              payments_per_period=12, tariffs=tariffs,
              readings=[{"id": "a", "ts": "2025-09-13T12:00", "value": 100}, {"id": "b", "ts": "2026-09-10T12:00", "value": 230}])
    res = engine.compute(m, date(2026, 11, 28))
    p = next(x for x in res["periods"] if x["start"] == "2025-09-13")
    assert [x["date"] for x in p["payments"]] == ["2025-11-11", "2026-01-11", "2026-03-11", "2026-05-11", "2026-07-11", "2026-09-11"]
    assert p["paid_total"] == 55 + 5 * 80
    assert res["summary"]["suggested_payment"] is None or res["summary"]["suggested_payment"] >= 0
