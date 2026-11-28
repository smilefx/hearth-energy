"""Calculation engine for Hearth Energy.

Pure Python (no Home Assistant imports) so it can be unit tested on its own.

Model
-----
* Readings are manual meter readings (local time). Between two readings the
  consumed amount is known exactly; how it splits over the single days is not.
* Linked sub meters (smart plugs etc.) are known per day. They form the "known"
  part of every day, the unmetered rest of an interval is spread over its days
  by a shape (seasonal profile, heating degree days or even).
* Days without readings (before the first, after the last) are estimated from a
  seasonal profile (average consumption per calendar month from the own
  history, gaps filled with a typical profile for the meter kind) times a trend
  factor that compares recent consumption with that profile.
* Billing periods start on an anchor date and repeat every N months. Costs use
  the tariff valid on each day, advance payments the tariff valid on the
  payment date.
"""

from __future__ import annotations

from bisect import bisect_right
import math
from collections import defaultdict
from datetime import date, datetime, timedelta
from typing import Any

# Typical monthly shares (percent of a year) per meter kind. Electricity follows
# the German standard load profile H0, gas/heat a typical heating curve.
DEFAULT_PROFILES: dict[str, list[float]] = {
    "electricity": [9.6, 8.6, 8.8, 8.0, 7.8, 7.3, 7.4, 7.5, 7.6, 8.4, 9.0, 9.9],
    "gas": [16.5, 14.5, 12.5, 8.0, 4.0, 2.0, 1.8, 1.8, 3.5, 7.5, 12.0, 15.9],
    "heat": [16.5, 14.5, 12.5, 8.0, 4.0, 2.0, 1.8, 1.8, 3.5, 7.5, 12.0, 15.9],
    "water": [8.2, 7.6, 8.3, 8.2, 8.7, 8.8, 9.0, 9.0, 8.3, 8.2, 7.8, 8.0],
    "oil": [16.5, 14.5, 12.5, 8.0, 4.0, 2.0, 1.8, 1.8, 3.5, 7.5, 12.0, 15.9],
    "other": [100 / 12] * 12,
}
_NOMINAL_DIM = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

HDD_ROOM = 20.0  # Gradtagzahl G20/15
HDD_LIMIT = 15.0
MIN_DAYS_PER_MONTH = 7
TREND_WINDOW = 90
TREND_MIN_DAYS = 14
TREND_CLAMP = (0.6, 1.6)
RECENT_DAYS = 62
MIN_PERIOD_COVERAGE = 0.2
LAST_PERIOD_DAYS = 120  # a finished period stays "the bill to expect" this long


# --------------------------------------------------------------------------- #
# helpers
# --------------------------------------------------------------------------- #
def parse_ts(value: str | datetime | date) -> datetime:
    """Parse an ISO date or datetime (naive local)."""
    if isinstance(value, datetime):
        return value.replace(tzinfo=None)
    if isinstance(value, date):
        return datetime(value.year, value.month, value.day, 12)
    text = str(value).strip().replace(" ", "T")
    if len(text) == 10:
        d = date.fromisoformat(text)
        return datetime(d.year, d.month, d.day, 12)
    return datetime.fromisoformat(text).replace(tzinfo=None)


def parse_date(value: str | date) -> date:
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    return date.fromisoformat(str(value)[:10])


def position(ts: datetime) -> float:
    """Days since 0001-01-01 as float (day ordinal + fraction of day)."""
    return ts.toordinal() + (ts.hour * 3600 + ts.minute * 60 + ts.second) / 86400


def days_in_month(year: int, month: int) -> int:
    if month == 12:
        return 31
    return (date(year, month + 1, 1) - date(year, month, 1)).days


def add_months(anchor: date, months: int, day: int | None = None) -> date:
    """Anchor plus N months, the day clamped to the month length."""
    idx = anchor.year * 12 + anchor.month - 1 + months
    year, month = divmod(idx, 12)
    month += 1
    want = day if day is not None else anchor.day
    return date(year, month, min(want, days_in_month(year, month)))


def period_index(anchor: date, months: int, day: date) -> int:
    """Index k of the billing period that contains `day` (period 0 starts at anchor)."""
    k = ((day.year - anchor.year) * 12 + day.month - anchor.month) // months
    while add_months(anchor, k * months) > day:
        k -= 1
    while add_months(anchor, (k + 1) * months) <= day:
        k += 1
    return k


def period_bounds(anchor: date, months: int, k: int) -> tuple[date, date]:
    """Start (inclusive) and end (exclusive) of period k."""
    return add_months(anchor, k * months), add_months(anchor, (k + 1) * months)


def payment_step(period_months: int, payments: int) -> int:
    """Months between two payments.

    6 payments in 12 months are paid every 2 months, 4 every 3 months. Counts that
    do not divide the period (11 of 12) are paid monthly from the first month.
    """
    if payments > 0 and payments * 2 <= period_months and period_months % payments == 0:
        return period_months // payments
    return 1


def payment_dates(first: date, step: int, start: date, end: date, limit: int) -> list[date]:
    """Payment dates in [start, end): every `step` months on first's day, at most `limit`."""
    if limit <= 0:
        return []
    j = ((start.year - first.year) * 12 + start.month - first.month) // step - 1
    out: list[date] = []
    while len(out) < limit:
        d = add_months(first, j * step)
        j += 1
        if d < start:
            continue
        if d >= end:
            break
        out.append(d)
    return out


def payment_dates_in_months(months: list[int], day: int, start: date, end: date) -> list[date]:
    """Payments on `day` of each chosen calendar month inside [start, end)."""
    wanted = {int(m) for m in months}
    out: list[date] = []
    first = date(start.year, start.month, 1)
    i = 0
    while True:
        m0 = add_months(first, i)
        i += 1
        if m0 >= end:
            break
        if m0.month not in wanted:
            continue
        d = date(m0.year, m0.month, min(day, days_in_month(m0.year, m0.month)))
        if start <= d < end:
            out.append(d)
    return out


def tariff_at(tariffs: list[dict[str, Any]], day: date) -> dict[str, Any]:
    """Tariff valid on `day` (latest valid_from <= day, else the earliest one)."""
    if not tariffs:
        return {"unit_price": 0.0, "base_price_year": 0.0, "monthly_payment": 0.0}
    ordered = sorted(tariffs, key=lambda t: parse_date(t["valid_from"]))
    current = ordered[0]
    for tariff in ordered:
        if parse_date(tariff["valid_from"]) <= day:
            current = tariff
        else:
            break
    return current


class TariffLookup:
    """Fast 'tariff valid on day' lookup over a sorted tariff list."""

    def __init__(self, tariffs: list[dict[str, Any]]) -> None:
        self.items = sorted(tariffs or [], key=lambda t: parse_date(t["valid_from"]))
        self.starts = [parse_date(t["valid_from"]).toordinal() for t in self.items]
        self._empty = {"unit_price": 0.0, "base_price_year": 0.0, "monthly_payment": 0.0}

    def __call__(self, day: date) -> dict[str, Any]:
        if not self.items:
            return self._empty
        i = bisect_right(self.starts, day.toordinal()) - 1
        return self.items[max(0, i)]


def _num(value: Any, default: float = 0.0) -> float:
    try:
        if value is None or value == "":
            return default
        return float(value)
    except (TypeError, ValueError):
        return default


def _r(value: float, digits: int = 3) -> float:
    return round(value, digits) if value is not None else value


# --------------------------------------------------------------------------- #
# readings
# --------------------------------------------------------------------------- #
def continuous_counter(readings: list[dict[str, Any]]) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Sort readings and map them to one continuous counter across meter swaps.

    A reading with `old_value` marks a meter replacement: the old meter showed
    `old_value` when it was removed, the new one `value` when it was installed.
    Returns (points, warnings); a point is {id, ts, pos, counter, value}.
    """
    ordered = sorted(readings, key=lambda r: parse_ts(r["ts"]))
    points: list[dict[str, Any]] = []
    warnings: list[dict[str, Any]] = []
    offset = 0.0
    prev_counter: float | None = None
    for reading in ordered:
        ts = parse_ts(reading["ts"])
        value = _num(reading.get("value"))
        old = reading.get("old_value")
        if old not in (None, "") and prev_counter is not None:
            end_old = _num(old) + offset
            if end_old < prev_counter - 1e-9:
                warnings.append({"code": "replacement_below_previous", "reading_id": reading.get("id")})
            offset = end_old - value
        counter = value + offset
        if prev_counter is not None and counter < prev_counter - 1e-9:
            warnings.append({"code": "reading_decreased", "reading_id": reading.get("id")})
        points.append({"id": reading.get("id"), "ts": ts, "pos": position(ts), "counter": counter, "value": value})
        prev_counter = counter
    return points, warnings


# --------------------------------------------------------------------------- #
# shapes and profiles
# --------------------------------------------------------------------------- #
def default_daily_weights(kind: str) -> list[float]:
    """Relative consumption per day for each calendar month (mean over a year ~ 1)."""
    shares = DEFAULT_PROFILES.get(kind, DEFAULT_PROFILES["other"])
    total = sum(shares)
    return [(s / total) * 365.25 / _NOMINAL_DIM[i] for i, s in enumerate(shares)]


def _hdd(temp: float) -> float:
    return HDD_ROOM - temp if temp < HDD_LIMIT else 0.0


class _Shape:
    """Weight of a single day for spreading the unmetered rest of an interval."""

    def __init__(self, meter: dict[str, Any], temps: dict[date, float] | None) -> None:
        self.mode = meter.get("weighting") or "profile"
        self.base_share = min(1.0, max(0.0, _num(meter.get("base_share"), 0.2)))
        self.weights = default_daily_weights(meter.get("kind") or "other")
        self.temps = temps or {}
        if self.mode == "degree_days" and not self.temps:
            self.mode = "profile"

    def weights_for(self, days: list[date]) -> list[float]:
        if self.mode == "even":
            return [1.0] * len(days)
        if self.mode == "degree_days":
            hdds = [(_hdd(self.temps[d]) if d in self.temps else None) for d in days]
            known = [h for h in hdds if h is not None]
            if not known or sum(known) <= 0:
                return [self.weights[d.month - 1] for d in days]
            mean = sum(known) / len(known)
            return [self.base_share + (1 - self.base_share) * ((h if h is not None else mean) / mean) for h in hdds]
        return [self.weights[d.month - 1] for d in days]


# --------------------------------------------------------------------------- #
# main entry
# --------------------------------------------------------------------------- #
def compute(
    meter: dict[str, Any],
    today: date,
    sources: dict[str, dict[date, float]] | None = None,
    temps: dict[date, float] | None = None,
) -> dict[str, Any]:
    """Compute everything the panel and the sensors need for one meter.

    `sources` maps a linked entity to its consumption per day (already in the
    meter unit), `temps` maps a day to its mean outdoor temperature.
    """
    sources = sources or {}
    kind = meter.get("kind") or "other"
    factor = _num(meter.get("factor"), 1.0) or 1.0
    tariffs = meter.get("tariffs") or []
    tariff = TariffLookup(tariffs)
    anchor = parse_date(meter.get("period_start") or date(today.year, 1, 1))
    months = int(_num(meter.get("period_months"), 12)) or 12
    payments_n = int(_num(meter.get("payments_per_period"), months))
    payment_day = int(_num(meter.get("payment_day"), 1)) or 1
    pay_step = payment_step(months, payments_n)
    pay_months = [int(m) for m in (meter.get("payment_months") or []) if 1 <= int(m) <= 12]
    if pay_months:
        payments_n = len(pay_months) * months // 12 or len(pay_months)
    # One known payment fixes the rhythm: the first one given, else the payment
    # day in the first month of the anchor period.
    pay_anchor = parse_date(meter["first_payment"]) if meter.get("first_payment") else add_months(anchor, 0, payment_day)
    shape = _Shape(meter, temps)

    points, warnings = continuous_counter(meter.get("readings") or [])
    result: dict[str, Any] = {
        "meter_id": meter.get("id"),
        "today": today.isoformat(),
        "warnings": warnings,
        "readings": [
            {"id": p["id"], "ts": p["ts"].isoformat(timespec="minutes"), "value": p["value"], "counter": _r(p["counter"])}
            for p in points
        ],
        "last_reading": None,
        "days_since_reading": None,
    }
    if points:
        last = points[-1]
        result["last_reading"] = {"ts": last["ts"].isoformat(timespec="minutes"), "value": last["value"], "counter": _r(last["counter"])}
        result["days_since_reading"] = (today - last["ts"].date()).days

    # ---------------- distribute intervals over days ---------------- #
    actual: dict[date, float] = defaultdict(float)
    covered: dict[date, float] = defaultdict(float)
    known: dict[date, dict[str, float]] = defaultdict(lambda: defaultdict(float))

    for a, b in zip(points, points[1:]):
        consumed = b["counter"] - a["counter"]
        if consumed < 0:
            consumed = 0.0
        if b["pos"] - a["pos"] <= 0:
            continue
        first, last_day = int(math.floor(a["pos"])), int(math.ceil(b["pos"])) - 1
        days, fracs = [], []
        for o in range(first, last_day + 1):
            f = min(b["pos"], o + 1) - max(a["pos"], o)
            if f > 1e-9:
                days.append(date.fromordinal(o))
                fracs.append(f)
        plug = [{src: series.get(d, 0.0) * f for src, series in sources.items()} for d, f in zip(days, fracs)]
        plug_sum = sum(sum(p.values()) for p in plug)
        if plug_sum > consumed + 1e-9:
            if sources:
                warnings.append({"code": "sources_exceed_meter", "reading_id": b["id"], "sources": _r(plug_sum), "meter": _r(consumed)})
            scale = consumed / plug_sum if plug_sum else 0.0
            for d, f, p in zip(days, fracs, plug):
                for src, v in p.items():
                    known[d][src] += v * scale
                actual[d] += sum(p.values()) * scale
                covered[d] += f
            continue
        rest = consumed - plug_sum
        weights = [w * f for w, f in zip(shape.weights_for(days), fracs)]
        wsum = sum(weights) or 1.0
        for d, f, p, w in zip(days, fracs, plug, weights):
            for src, v in p.items():
                if v:
                    known[d][src] += v
            actual[d] += sum(p.values()) + rest * w / wsum
            covered[d] += f

    # ---------------- seasonal profile ---------------- #
    dflt = default_daily_weights(kind)
    full_days = [d for d, c in covered.items() if c >= 0.999]
    by_year_month: dict[tuple[int, int], list[float]] = defaultdict(list)
    for d in full_days:
        by_year_month[(d.year, d.month)].append(actual[d])
    month_means: dict[int, list[float]] = defaultdict(list)
    for (_, m), vals in by_year_month.items():
        if len(vals) >= MIN_DAYS_PER_MONTH:
            month_means[m].append(sum(vals) / len(vals))
    observed = {m: sum(v) / len(v) for m, v in month_means.items()}

    profile: list[float] | None = None
    if observed:
        level = sum(observed.values()) / sum(dflt[m - 1] for m in observed)
        profile = [observed.get(m + 1, dflt[m] * level) for m in range(12)]
    elif covered:
        total = sum(actual.values())
        exp = sum(dflt[d.month - 1] * c for d, c in covered.items())
        if exp > 0:
            level = total / exp
            profile = [w * level for w in dflt]

    trend = 1.0
    if profile and full_days:
        window = sorted(full_days)[-TREND_WINDOW:]
        if len(window) >= TREND_MIN_DAYS:
            exp = sum(profile[d.month - 1] for d in window)
            if exp > 0:
                trend = min(TREND_CLAMP[1], max(TREND_CLAMP[0], sum(actual[d] for d in window) / exp))

    result["profile"] = [_r(v) for v in profile] if profile else None
    result["trend"] = _r(trend)

    def est_for(d: date) -> float:
        if not profile:
            return 0.0
        value = profile[d.month - 1] * trend
        plug = sum(series.get(d, 0.0) for series in sources.values())
        return max(value, plug)

    # ---------------- periods ---------------- #
    cur_k = period_index(anchor, months, today)
    first_k = period_index(anchor, months, points[0]["ts"].date()) if points else cur_k
    first_k = max(first_k, cur_k - 15)
    first_reading_day = points[0]["ts"].date() if points else None
    last_reading_day = points[-1]["ts"].date() if points else None

    def day_values(d: date) -> tuple[float, float]:
        """(actual, estimated) consumption of a day in meter units."""
        a = actual.get(d, 0.0)
        c = covered.get(d, 0.0)
        if c >= 0.999 or not profile:
            return a, 0.0
        return a, est_for(d) * (1 - min(1.0, c))

    periods = []
    months_out: dict[str, dict[str, float]] = {}
    for k in range(first_k, cur_k + 2):
        start, end = period_bounds(anchor, months, k)
        n_days = (end - start).days
        status = "past" if k < cur_k else ("current" if k == cur_k else "next")
        cons_a = cons_e = cost_energy = cost_base = 0.0
        to_date = {"consumption": 0.0, "cost": 0.0}
        cumulative: list[float] = []
        cost_cumulative: list[float] = []
        daily_actual: list[float] = []
        daily_sources: dict[str, list[float]] = {s: [] for s in sources}
        actual_days = 0
        run = run_cost = 0.0
        d = start
        while d < end:
            a, e = day_values(d)
            if status == "next":
                a, e = 0.0, (est_for(d) if profile else 0.0)
            tar = tariff(d)
            amount = a + e
            day_cost = amount * factor * _num(tar.get("unit_price"))
            base = _num(tar.get("base_price_year")) / 365.0
            cons_a += a
            cons_e += e
            cost_energy += day_cost
            cost_base += base
            if d <= today:
                to_date["consumption"] += amount
                to_date["cost"] += day_cost + base
            if covered.get(d, 0) >= 0.999:
                actual_days += 1
            run += amount
            run_cost += day_cost + base
            cumulative.append(_r(run, 2))
            cost_cumulative.append(_r(run_cost, 2))
            daily_actual.append(_r(a, 3))
            day_known = known.get(d) if status != "next" else None
            for src, lst in daily_sources.items():
                lst.append(_r(day_known.get(src, 0.0), 3) if day_known else 0.0)
            if status != "next":
                key = f"{d.year:04d}-{d.month:02d}"
                bucket = months_out.setdefault(key, {"actual": 0.0, "estimated": 0.0, "cost": 0.0, "days": 0})
                bucket["actual"] += a
                bucket["estimated"] += e
                bucket["cost"] += day_cost + base
                bucket["days"] += 1
            d += timedelta(days=1)

        payments = []
        paid_total = paid_to_date = 0.0
        pay_list = (
            payment_dates_in_months(pay_months, payment_day, start, end)
            if pay_months
            else payment_dates(pay_anchor, pay_step, start, end, payments_n)
        )
        for pay_date in pay_list:
            amount = _num(tariff(pay_date).get("monthly_payment"))
            payments.append({"date": pay_date.isoformat(), "amount": _r(amount, 2), "done": pay_date <= today})
            paid_total += amount
            if pay_date <= today:
                paid_to_date += amount

        total_cost = cost_energy + cost_base
        has_data = cons_a > 0 or (status in ("current", "next") and profile is not None)
        periods.append(
            {
                "index": k - cur_k,
                "status": status,
                "start": start.isoformat(),
                "end": (end - timedelta(days=1)).isoformat(),
                "days": n_days,
                "actual_days": actual_days,
                "coverage": _r(actual_days / n_days, 3),
                "has_data": has_data,
                "consumption": _r(cons_a + cons_e),
                "consumption_actual": _r(cons_a),
                "consumption_estimated": _r(cons_e),
                "billing_consumption": _r((cons_a + cons_e) * factor),
                "cost_energy": _r(cost_energy, 2),
                "cost_base": _r(cost_base, 2),
                "cost_total": _r(total_cost, 2),
                "paid_total": _r(paid_total, 2),
                "paid_to_date": _r(paid_to_date, 2),
                "balance": _r(paid_total - total_cost, 2),
                "consumption_to_date": _r(to_date["consumption"]),
                "cost_to_date": _r(to_date["cost"], 2),
                "avg_daily": _r((cons_a + cons_e) / n_days if n_days else 0.0),
                "payments": payments,
                "cumulative": cumulative,
                "cost_cumulative": cost_cumulative,
                "daily_actual": daily_actual if status != "next" else [],
                "daily_sources": {s: v for s, v in daily_sources.items() if any(v)} if status != "next" else {},
            }
        )

    # Drop leading periods without data, or barely covered by readings (mostly guessed).
    while len(periods) > 2 and (not periods[0]["has_data"] or (periods[0]["status"] == "past" and periods[0]["coverage"] < MIN_PERIOD_COVERAGE)):
        periods.pop(0)
    result["periods"] = periods

    current = next(p for p in periods if p["status"] == "current")
    nxt = next(p for p in periods if p["status"] == "next")
    # Same point in the previous period, for "vs last year".
    prev = next((p for p in periods if p["index"] == -1 and p["has_data"]), None)
    elapsed = (today - parse_date(current["start"])).days + 1
    summary: dict[str, Any] = {
        "period_start": current["start"],
        "period_end": current["end"],
        "period_days": current["days"],
        "elapsed_days": elapsed,
        "progress": _r(elapsed / current["days"], 3),
        "consumption_to_date": current["consumption_to_date"],
        "consumption_forecast": current["consumption"],
        "billing_consumption_forecast": current["billing_consumption"],
        "cost_to_date": current["cost_to_date"],
        "cost_forecast": current["cost_total"],
        "paid_to_date": current["paid_to_date"],
        "paid_total": current["paid_total"],
        "balance_forecast": current["balance"],
        "balance_to_date": _r(current["paid_to_date"] - current["cost_to_date"], 2),
        "coverage": current["coverage"],
        "suggested_payment": float(math.ceil(current["cost_total"] / payments_n)) if payments_n and profile else None,
        "next_period_cost": nxt["cost_total"] if profile else None,
        "next_suggested_payment": float(math.ceil(nxt["cost_total"] / payments_n)) if payments_n and profile else None,
        "avg_daily": None,
        "vs_last_period": None,
        "unit_price": _num(tariff(today).get("unit_price")),
        "monthly_payment": _num(tariff(today).get("monthly_payment")),
        "last_period": None,
    }
    if elapsed > 0:
        summary["avg_daily"] = _r(current["consumption_to_date"] / elapsed)
    if prev is not None and elapsed > 0:
        same = sum(prev["cumulative"][: elapsed][-1:]) if prev["cumulative"] else 0.0
        if same > 0:
            summary["vs_last_period"] = _r(current["consumption_to_date"] / same - 1, 3)
    last = next((p for p in periods if p["index"] == -1), None)
    if last and last["has_data"] and (today - parse_date(last["end"])).days <= LAST_PERIOD_DAYS:
        summary["last_period"] = {
            k: last[k]
            for k in ("start", "end", "consumption", "billing_consumption", "cost_total", "paid_total", "balance", "coverage", "avg_daily")
        }
    if not profile:
        for key in ("consumption_forecast", "billing_consumption_forecast", "cost_forecast", "balance_forecast"):
            summary[key] = None
    result["summary"] = summary

    result["months"] = [
        {"month": key, "actual": _r(v["actual"]), "estimated": _r(v["estimated"]), "cost": _r(v["cost"], 2), "days": v["days"]}
        for key, v in sorted(months_out.items())
    ]

    # Next 12 months forecast (calendar months starting with the current one).
    forecast_months = []
    for i in range(12):
        m0 = add_months(date(today.year, today.month, 1), i)
        dim = days_in_month(m0.year, m0.month)
        total = 0.0
        for day in range(dim):
            d = m0 + timedelta(days=day)
            if d <= today:
                a, e = day_values(d)
                total += a + e
            else:
                total += est_for(d)
        forecast_months.append({"month": f"{m0.year:04d}-{m0.month:02d}", "consumption": _r(total)})
    result["forecast_months"] = forecast_months if profile else []

    # Recent days (for the daily chart) with the known split per source.
    recent = []
    for i in range(RECENT_DAYS - 1, -1, -1):
        d = today - timedelta(days=i)
        a, e = day_values(d)
        if d > (last_reading_day or today):
            # No reading yet: estimate, the known sub meters are real though.
            a, e = 0.0, est_for(d)
        recent.append(
            {
                "date": d.isoformat(),
                "actual": _r(a),
                "estimated": _r(e),
                "sources": {s: _r(v) for s, v in known.get(d, {}).items()} if d <= (last_reading_day or today)
                else {s: _r(series.get(d, 0.0)) for s, series in sources.items() if series.get(d)},
            }
        )
    result["recent"] = recent

    # Split of the last 12 months that are backed by readings.
    split: dict[str, float] = defaultdict(float)
    split_total = 0.0
    split_end = last_reading_day or today
    split_start = split_end - timedelta(days=364)
    for d, v in actual.items():
        if split_start <= d <= split_end:
            split_total += v
            for src, sv in known.get(d, {}).items():
                split[src] += sv
    result["split"] = {
        "start": split_start.isoformat(),
        "end": split_end.isoformat(),
        "total": _r(split_total),
        "sources": {s: _r(v) for s, v in sorted(split.items(), key=lambda kv: -kv[1])},
        "rest": _r(max(0.0, split_total - sum(split.values()))),
    }

    # Interpolated counter per day (for long-term statistics import).
    daily = []
    if first_reading_day and last_reading_day:
        d = first_reading_day
        run = points[0]["counter"]
        while d <= last_reading_day:
            run += actual.get(d, 0.0)
            daily.append((d, actual.get(d, 0.0)))
            d += timedelta(days=1)
    result["_daily"] = daily
    result["_first_counter"] = points[0]["counter"] if points else None
    result["coverage_range"] = {
        "first": first_reading_day.isoformat() if first_reading_day else None,
        "last": last_reading_day.isoformat() if last_reading_day else None,
    }
    return result
