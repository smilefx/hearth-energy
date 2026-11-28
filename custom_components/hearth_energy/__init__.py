"""Hearth Energy: manual meter readings, tariffs, forecasts and a sidebar panel."""

from __future__ import annotations

from dataclasses import dataclass
import logging
from pathlib import Path

import voluptuous as vol

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv, device_registry as dr
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.typing import ConfigType
from homeassistant.util import dt as dt_util

from .const import (
    CONF_REQUIRE_ADMIN,
    DOMAIN,
    PANEL_ELEMENT,
    PANEL_ICON,
    PANEL_URL,
    SIGNAL_METERS_CHANGED,
    STATIC_URL,
    VERSION,
)
from .coordinator import HearthEnergyCoordinator
from .store import EnergyStore
from .websocket import async_register_websocket

_LOGGER = logging.getLogger(__name__)

PLATFORMS: list[Platform] = [Platform.BINARY_SENSOR, Platform.SENSOR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

SERVICE_ADD_READING = "add_reading"
ADD_READING_SCHEMA = vol.Schema(
    {
        vol.Required("meter"): cv.string,
        vol.Required("value"): vol.Coerce(float),
        vol.Optional("timestamp"): cv.datetime,
        vol.Optional("note"): cv.string,
        vol.Optional("old_value"): vol.Coerce(float),
    }
)


@dataclass
class HearthEnergyData:
    """Runtime data of the config entry."""

    store: EnergyStore
    coordinator: HearthEnergyCoordinator


type HearthEnergyConfigEntry = ConfigEntry[HearthEnergyData]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register static files, websocket commands and services once."""
    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_URL, str(Path(__file__).parent / "frontend"), cache_headers=False)]
    )
    async_register_websocket(hass)

    async def add_reading(call: ServiceCall) -> dict:
        entry = _loaded_entry(hass)
        store = entry.runtime_data.store
        meter_id = _resolve_meter(hass, store, call.data["meter"])
        ts = call.data.get("timestamp") or dt_util.now()
        if ts.tzinfo is not None:
            ts = dt_util.as_local(ts)
        reading = {"ts": ts.replace(tzinfo=None).isoformat(timespec="minutes"), "value": call.data["value"], "note": call.data.get("note", "")}
        if "old_value" in call.data:
            reading["old_value"] = call.data["old_value"]
        saved = store.save_reading(meter_id, reading)
        await entry.runtime_data.coordinator.async_refresh()
        return {"meter_id": meter_id, "reading_id": saved["id"]}

    hass.services.async_register(
        DOMAIN, SERVICE_ADD_READING, add_reading, schema=ADD_READING_SCHEMA, supports_response=SupportsResponse.OPTIONAL
    )
    return True


def _loaded_entry(hass: HomeAssistant) -> HearthEnergyConfigEntry:
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_loaded")
    return entries[0]


def _resolve_meter(hass: HomeAssistant, store: EnergyStore, ref: str) -> str:
    """Accept a meter id, a meter name or a device id."""
    for meter in store.meters:
        if ref in (meter["id"], meter["name"]) or ref.casefold() == meter["name"].casefold():
            return meter["id"]
    device = dr.async_get(hass).async_get(ref)
    if device:
        for domain, ident in device.identifiers:
            if domain == DOMAIN and ident in store.data["meters"]:
                return ident
    raise ServiceValidationError(
        translation_domain=DOMAIN, translation_key="unknown_meter", translation_placeholders={"meter": ref}
    )


async def async_setup_entry(hass: HomeAssistant, entry: HearthEnergyConfigEntry) -> bool:
    store = EnergyStore(hass)
    await store.async_load()
    coordinator = HearthEnergyCoordinator(hass, entry, store)
    await coordinator.async_config_entry_first_refresh()
    coordinator.async_start()
    entry.runtime_data = HearthEnergyData(store, coordinator)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await _register_panel(hass, entry)
    entry.async_on_unload(entry.add_update_listener(_options_updated))
    return True


async def _register_panel(hass: HomeAssistant, entry: HearthEnergyConfigEntry) -> None:
    js = Path(__file__).parent / "frontend" / "hearth-energy-panel.js"
    stamp = int(js.stat().st_mtime) if await hass.async_add_executor_job(js.exists) else 0
    frontend.async_remove_panel(hass, PANEL_URL, warn_if_unknown=False)
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL,
        webcomponent_name=PANEL_ELEMENT,
        sidebar_title="Hearth Energy",
        sidebar_icon=PANEL_ICON,
        module_url=f"{STATIC_URL}/hearth-energy-panel.js?v={VERSION}-{stamp}",
        embed_iframe=False,
        require_admin=entry.options.get(CONF_REQUIRE_ADMIN, False),
        config={"version": VERSION},
    )


async def _options_updated(hass: HomeAssistant, entry: HearthEnergyConfigEntry) -> None:
    await _register_panel(hass, entry)


async def async_unload_entry(hass: HomeAssistant, entry: HearthEnergyConfigEntry) -> bool:
    frontend.async_remove_panel(hass, PANEL_URL, warn_if_unknown=False)
    entry.runtime_data.coordinator.async_stop()
    await entry.runtime_data.store.async_flush()
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


async def async_remove_config_entry_device(
    hass: HomeAssistant, entry: HearthEnergyConfigEntry, device: dr.DeviceEntry
) -> bool:
    """Allow removing a device only when its meter is gone."""
    return not any(d == DOMAIN and i in entry.runtime_data.store.data["meters"] for d, i in device.identifiers)


@callback
def async_meters_changed(hass: HomeAssistant, entry: HearthEnergyConfigEntry) -> None:
    """Tell the platforms to add or remove meter entities."""
    async_dispatcher_send(hass, SIGNAL_METERS_CHANGED)
    dev_reg = dr.async_get(hass)
    known = set(entry.runtime_data.store.data["meters"])
    for device in dr.async_entries_for_config_entry(dev_reg, entry.entry_id):
        ids = {i for d, i in device.identifiers if d == DOMAIN}
        if ids and not ids & known:
            dev_reg.async_remove_device(device.id)
        elif ids:
            meter = entry.runtime_data.store.data["meters"][next(iter(ids & known))]
            if device.name != meter["name"]:
                dev_reg.async_update_device(device.id, name=meter["name"])
