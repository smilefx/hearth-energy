"""Shared entity base and dynamic meter handling."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity import Entity
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN, SIGNAL_METERS_CHANGED, VERSION
from .coordinator import HearthEnergyCoordinator

KIND_MODEL = {
    "electricity": "Electricity meter",
    "gas": "Gas meter",
    "water": "Water meter",
    "heat": "Heat meter",
    "oil": "Oil tank",
    "other": "Meter",
}


class MeterEntity(CoordinatorEntity[HearthEnergyCoordinator]):
    """An entity that belongs to one meter."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: HearthEnergyCoordinator, meter_id: str, key: str) -> None:
        super().__init__(coordinator)
        self.meter_id = meter_id
        self._attr_translation_key = key
        self._attr_unique_id = f"{meter_id}_{key}"
        meter = self.meter
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, meter_id)},
            name=meter["name"],
            manufacturer="Hearth Energy",
            model=KIND_MODEL.get(meter.get("kind", "other"), "Meter"),
            serial_number=meter.get("number") or None,
            sw_version=VERSION,
            entry_type=DeviceEntryType.SERVICE,
        )

    @property
    def meter(self) -> dict[str, Any]:
        return self.coordinator.store.data["meters"].get(self.meter_id, {})

    @property
    def result(self) -> dict[str, Any] | None:
        return (self.coordinator.data or {}).get(self.meter_id)

    @property
    def available(self) -> bool:
        return super().available and self.result is not None and bool(self.meter)


@callback
def async_setup_meter_entities(
    hass: HomeAssistant,
    coordinator: HearthEnergyCoordinator,
    add_entities: Callable[[list[Entity]], None],
    build: Callable[[str], list[Entity]],
    on_unload: Callable[[Callable[[], None]], None],
) -> None:
    """Create entities for every meter, now and whenever meters change."""
    known: dict[str, list[Entity]] = {}

    @callback
    def sync() -> None:
        current = set(coordinator.store.data["meters"])
        new = []
        for meter_id in current - set(known):
            entities = build(meter_id)
            known[meter_id] = entities
            new.extend(entities)
        if new:
            add_entities(new)
        ent_reg = er.async_get(hass)
        for meter_id in set(known) - current:
            for entity in known.pop(meter_id):
                if entity.entity_id and ent_reg.async_get(entity.entity_id):
                    ent_reg.async_remove(entity.entity_id)

    sync()
    on_unload(async_dispatcher_connect(hass, SIGNAL_METERS_CHANGED, sync))
