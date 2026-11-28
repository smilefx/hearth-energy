"""Binary sensor per meter: a new reading is due."""

from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import HearthEnergyConfigEntry
from .entity import MeterEntity, async_setup_meter_entities


async def async_setup_entry(
    hass: HomeAssistant, entry: HearthEnergyConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    coordinator = entry.runtime_data.coordinator
    async_setup_meter_entities(
        hass,
        coordinator,
        async_add_entities,
        lambda meter_id: [ReadingDue(coordinator, meter_id, "reading_due")],
        entry.async_on_unload,
    )


class ReadingDue(MeterEntity, BinarySensorEntity):
    """On when the last reading is older than the meter's reading interval."""

    @property
    def is_on(self) -> bool | None:
        result = self.result
        interval = int(self.meter.get("reading_interval") or 0)
        if not result or interval <= 0:
            return False if result else None
        days = result.get("days_since_reading")
        return True if days is None else days >= interval

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        result = self.result
        if not result:
            return None
        return {"days_since_reading": result.get("days_since_reading"), "interval": self.meter.get("reading_interval")}
