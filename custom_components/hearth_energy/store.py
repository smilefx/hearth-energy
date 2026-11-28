"""Persistent storage for meters, tariffs and readings."""

from __future__ import annotations

import copy
from datetime import date, datetime
from typing import Any
import uuid

import voluptuous as vol

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import DEFAULT_READING_INTERVAL, KINDS, STORAGE_KEY, STORAGE_VERSION, WEIGHTINGS


def _new_id() -> str:
    return uuid.uuid4().hex[:12]


def _iso_date(value: Any) -> str:
    return date.fromisoformat(str(value)[:10]).isoformat()


def _iso_ts(value: Any) -> str:
    text = str(value).strip().replace(" ", "T")
    if len(text) == 10:
        return date.fromisoformat(text).isoformat() + "T12:00"
    return datetime.fromisoformat(text).replace(tzinfo=None).isoformat(timespec="minutes")


def _opt_float(value: Any) -> float | None:
    if value is None or value == "":
        return None
    return float(value)


TARIFF_SCHEMA = vol.Schema(
    {
        vol.Optional("id"): str,
        vol.Required("valid_from"): vol.All(str, _iso_date),
        vol.Required("unit_price", default=0): vol.Coerce(float),
        vol.Required("base_price_year", default=0): vol.Coerce(float),
        vol.Required("monthly_payment", default=0): vol.Coerce(float),
        vol.Optional("note", default=""): str,
    }
)

READING_SCHEMA = vol.Schema(
    {
        vol.Optional("id"): str,
        vol.Required("ts"): vol.All(str, _iso_ts),
        vol.Required("value"): vol.Coerce(float),
        vol.Optional("old_value"): vol.Any(None, _opt_float),
        vol.Optional("note", default=""): str,
    }
)

METER_SCHEMA = vol.Schema(
    {
        vol.Optional("id"): str,
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=60)),
        vol.Required("kind", default="electricity"): vol.In(KINDS),
        vol.Required("unit", default="kWh"): str,
        vol.Optional("billing_unit", default=""): str,
        vol.Required("factor", default=1.0): vol.All(vol.Coerce(float), vol.Range(min=0.000001)),
        vol.Optional("calorific_value"): vol.Any(None, vol.Coerce(float)),
        vol.Optional("z_number"): vol.Any(None, vol.Coerce(float)),
        vol.Optional("number", default=""): str,
        vol.Optional("provider", default=""): str,
        vol.Required("period_start"): vol.All(str, _iso_date),
        vol.Required("period_months", default=12): vol.All(vol.Coerce(int), vol.Range(min=1, max=24)),
        vol.Required("payments_per_period", default=12): vol.All(vol.Coerce(int), vol.Range(min=0, max=24)),
        vol.Required("payment_day", default=1): vol.All(vol.Coerce(int), vol.Range(min=1, max=31)),
        vol.Optional("first_payment"): vol.Any(None, "", vol.All(str, _iso_date)),
        vol.Optional("payment_months"): vol.Any(None, [vol.All(vol.Coerce(int), vol.Range(min=1, max=12))]),
        vol.Required("tariffs", default=list): [TARIFF_SCHEMA],
        vol.Required("sources", default=list): [str],
        vol.Required("areas", default=list): [str],
        vol.Required("exclude", default=list): [str],
        vol.Required("weighting", default="profile"): vol.In(WEIGHTINGS),
        vol.Optional("temperature_entity", default=""): vol.Any(None, str),
        vol.Required("base_share", default=0.2): vol.All(vol.Coerce(float), vol.Range(min=0, max=1)),
        vol.Required("reading_interval", default=DEFAULT_READING_INTERVAL): vol.All(vol.Coerce(int), vol.Range(min=0, max=400)),
        vol.Required("statistics", default=False): bool,
        vol.Optional("color", default=""): str,
        vol.Optional("readings"): [READING_SCHEMA],
    },
    extra=vol.REMOVE_EXTRA,
)


class EnergyStore:
    """Wraps a Home Assistant Store holding all meters."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, STORAGE_KEY, minor_version=1)
        self.data: dict[str, Any] = {"meters": {}, "order": []}

    async def async_load(self) -> None:
        stored = await self._store.async_load()
        if stored:
            self.data = stored
            self.data.setdefault("meters", {})
            self.data.setdefault("order", list(self.data["meters"]))

    def _save(self) -> None:
        self._store.async_delay_save(lambda: self.data, 1.0)

    async def async_flush(self) -> None:
        await self._store.async_save(self.data)

    # ---------------------------------------------------------------- meters
    @property
    def meters(self) -> list[dict[str, Any]]:
        order = [m for m in self.data["order"] if m in self.data["meters"]]
        order += [m for m in self.data["meters"] if m not in order]
        return [self.data["meters"][m] for m in order]

    def meter(self, meter_id: str) -> dict[str, Any]:
        if meter_id not in self.data["meters"]:
            raise KeyError(meter_id)
        return self.data["meters"][meter_id]

    def save_meter(self, raw: dict[str, Any]) -> dict[str, Any]:
        meter = METER_SCHEMA(copy.deepcopy(raw))
        meter_id = meter.get("id") or _new_id()
        existing = self.data["meters"].get(meter_id)
        meter["id"] = meter_id
        if "readings" not in meter:
            meter["readings"] = existing["readings"] if existing else []
        for reading in meter["readings"]:
            reading.setdefault("id", _new_id())
        for tariff in meter["tariffs"]:
            tariff.setdefault("id", _new_id())
        self.data["meters"][meter_id] = meter
        if meter_id not in self.data["order"]:
            self.data["order"].append(meter_id)
        self._save()
        return meter

    def delete_meter(self, meter_id: str) -> None:
        self.data["meters"].pop(meter_id, None)
        if meter_id in self.data["order"]:
            self.data["order"].remove(meter_id)
        self._save()

    def reorder(self, order: list[str]) -> None:
        self.data["order"] = [m for m in order if m in self.data["meters"]]
        self._save()

    # -------------------------------------------------------------- readings
    def save_reading(self, meter_id: str, raw: dict[str, Any]) -> dict[str, Any]:
        meter = self.meter(meter_id)
        reading = READING_SCHEMA(dict(raw))
        if reading.get("old_value") is None:
            reading.pop("old_value", None)
        reading_id = reading.get("id") or _new_id()
        reading["id"] = reading_id
        meter["readings"] = [r for r in meter["readings"] if r["id"] != reading_id] + [reading]
        meter["readings"].sort(key=lambda r: r["ts"])
        self._save()
        return reading

    def delete_reading(self, meter_id: str, reading_id: str) -> None:
        meter = self.meter(meter_id)
        meter["readings"] = [r for r in meter["readings"] if r["id"] != reading_id]
        self._save()

    def import_readings(self, meter_id: str, rows: list[dict[str, Any]], replace: bool = False) -> int:
        meter = self.meter(meter_id)
        parsed = []
        for row in rows:
            reading = READING_SCHEMA(dict(row))
            if reading.get("old_value") is None:
                reading.pop("old_value", None)
            reading["id"] = reading.get("id") or _new_id()
            parsed.append(reading)
        if replace:
            meter["readings"] = parsed
        else:
            seen = {r["ts"] for r in parsed}
            meter["readings"] = [r for r in meter["readings"] if r["ts"] not in seen] + parsed
        meter["readings"].sort(key=lambda r: r["ts"])
        self._save()
        return len(parsed)
