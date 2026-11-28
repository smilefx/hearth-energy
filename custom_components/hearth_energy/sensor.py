"""Sensors per meter: reading, consumption, costs and forecast."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import EntityCategory, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from . import HearthEnergyConfigEntry
from .entity import MeterEntity, async_setup_meter_entities

ENERGY_UNITS = {"Wh", "kWh", "MWh"}
VOLUME_UNITS = {"m³", "L"}


@dataclass(frozen=True, kw_only=True)
class MeterSensorDescription(SensorEntityDescription):
    """Describes one meter sensor."""

    value: Callable[[dict[str, Any]], Any]
    unit_kind: str | None = None  # "meter", "currency", "meter_per_day"
    attrs: Callable[[dict[str, Any]], dict[str, Any]] | None = None


def _summary(key: str) -> Callable[[dict[str, Any]], Any]:
    return lambda r: (r.get("summary") or {}).get(key)


def _reading_ts(r: dict[str, Any]) -> datetime | None:
    last = r.get("last_reading")
    if not last:
        return None
    return dt_util.as_utc(datetime.fromisoformat(last["ts"]).replace(tzinfo=dt_util.get_default_time_zone()))


SENSORS: tuple[MeterSensorDescription, ...] = (
    MeterSensorDescription(
        key="reading",
        unit_kind="meter",
        value=lambda r: (r.get("last_reading") or {}).get("value"),
        attrs=lambda r: {"timestamp": (r.get("last_reading") or {}).get("ts"), "readings": len(r.get("readings") or [])},
    ),
    MeterSensorDescription(
        key="last_reading",
        device_class=SensorDeviceClass.TIMESTAMP,
        entity_category=EntityCategory.DIAGNOSTIC,
        value=_reading_ts,
    ),
    MeterSensorDescription(key="consumption_period", unit_kind="meter", value=_summary("consumption_to_date"),
                           attrs=lambda r: {"period_start": (r.get("summary") or {}).get("period_start"),
                                            "period_end": (r.get("summary") or {}).get("period_end")}),
    MeterSensorDescription(key="consumption_forecast", unit_kind="meter", value=_summary("consumption_forecast"),
                           attrs=lambda r: {"trend": r.get("trend"), "vs_last_period": (r.get("summary") or {}).get("vs_last_period")}),
    MeterSensorDescription(key="avg_daily", unit_kind="meter_per_day", state_class=SensorStateClass.MEASUREMENT,
                           value=_summary("avg_daily")),
    MeterSensorDescription(key="cost_to_date", unit_kind="currency", device_class=SensorDeviceClass.MONETARY,
                           value=_summary("cost_to_date")),
    MeterSensorDescription(key="cost_forecast", unit_kind="currency", device_class=SensorDeviceClass.MONETARY,
                           value=_summary("cost_forecast")),
    MeterSensorDescription(key="paid_to_date", unit_kind="currency", device_class=SensorDeviceClass.MONETARY,
                           value=_summary("paid_to_date"), attrs=lambda r: {"paid_total": (r.get("summary") or {}).get("paid_total")}),
    MeterSensorDescription(key="balance_forecast", unit_kind="currency", device_class=SensorDeviceClass.MONETARY,
                           value=_summary("balance_forecast"),
                           attrs=lambda r: {"balance_to_date": (r.get("summary") or {}).get("balance_to_date")}),
    MeterSensorDescription(key="suggested_payment", unit_kind="currency", device_class=SensorDeviceClass.MONETARY,
                           value=_summary("suggested_payment"),
                           attrs=lambda r: {"current_payment": (r.get("summary") or {}).get("monthly_payment"),
                                            "next_period": (r.get("summary") or {}).get("next_suggested_payment")}),
    MeterSensorDescription(key="days_since_reading", device_class=SensorDeviceClass.DURATION,
                           native_unit_of_measurement=UnitOfTime.DAYS, entity_category=EntityCategory.DIAGNOSTIC,
                           value=lambda r: r.get("days_since_reading")),
)


async def async_setup_entry(
    hass: HomeAssistant, entry: HearthEnergyConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    coordinator = entry.runtime_data.coordinator

    def build(meter_id: str):
        return [MeterSensor(coordinator, meter_id, d) for d in SENSORS]

    async_setup_meter_entities(hass, coordinator, async_add_entities, build, entry.async_on_unload)


class MeterSensor(MeterEntity, SensorEntity):
    """One value of a meter."""

    entity_description: MeterSensorDescription

    def __init__(self, coordinator, meter_id: str, description: MeterSensorDescription) -> None:
        super().__init__(coordinator, meter_id, description.key)
        self.entity_description = description

    @property
    def device_class(self) -> SensorDeviceClass | None:
        desc = self.entity_description
        if desc.device_class is not None or desc.unit_kind != "meter":
            return desc.device_class
        unit, kind = self.meter.get("unit"), self.meter.get("kind")
        if unit in ENERGY_UNITS:
            return SensorDeviceClass.ENERGY
        if unit in VOLUME_UNITS:
            if kind == "gas":
                return SensorDeviceClass.GAS
            if kind == "water":
                return SensorDeviceClass.WATER
            return SensorDeviceClass.VOLUME
        return None

    @property
    def native_unit_of_measurement(self) -> str | None:
        kind = self.entity_description.unit_kind
        if kind == "meter":
            return self.meter.get("unit")
        if kind == "meter_per_day":
            return f"{self.meter.get('unit')}/d"
        if kind == "currency":
            return self.hass.config.currency
        return self.entity_description.native_unit_of_measurement

    @property
    def suggested_display_precision(self) -> int | None:
        kind = self.entity_description.unit_kind
        if kind == "currency":
            return 2
        if kind in ("meter", "meter_per_day"):
            return 1 if self.meter.get("unit") in ("kWh", "L") else 2
        return None

    @property
    def native_value(self) -> Any:
        result = self.result
        return self.entity_description.value(result) if result else None

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        result = self.result
        if not result or not self.entity_description.attrs:
            return None
        return self.entity_description.attrs(result)
