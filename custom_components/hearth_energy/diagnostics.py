"""Diagnostics for Hearth Energy."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant

from . import HearthEnergyConfigEntry


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: HearthEnergyConfigEntry) -> dict[str, Any]:
    data = entry.runtime_data
    results = data.coordinator.data or {}
    return {
        "options": dict(entry.options),
        "meters": data.store.meters,
        "results": {
            meter_id: {
                "summary": result.get("summary"),
                "warnings": result.get("warnings"),
                "trend": result.get("trend"),
                "profile": result.get("profile"),
                "sources": result.get("sources"),
            }
            for meter_id, result in results.items()
        },
    }
