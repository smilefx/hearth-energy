"""Websocket API used by the sidebar panel."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN, VERSION


def _entry(hass: HomeAssistant):
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    return entries[0] if entries else None


def _payload(hass: HomeAssistant) -> dict[str, Any]:
    entry = _entry(hass)
    if entry is None:
        return {"loaded": False}
    data = entry.runtime_data
    results = {}
    for meter_id, result in (data.coordinator.data or {}).items():
        results[meter_id] = {k: v for k, v in result.items() if not k.startswith("_")}
    return {
        "loaded": True,
        "version": VERSION,
        "currency": hass.config.currency,
        "meters": data.store.meters,
        "results": results,
        "is_admin": None,
    }


@callback
def async_register_websocket(hass: HomeAssistant) -> None:
    for handler in (
        ws_data,
        ws_subscribe,
        ws_meter_save,
        ws_meter_delete,
        ws_meter_reorder,
        ws_reading_save,
        ws_reading_delete,
        ws_readings_import,
        ws_candidates,
    ):
        websocket_api.async_register_command(hass, handler)


async def _changed(hass: HomeAssistant, meters_changed: bool = False) -> None:
    """Recompute in the background so the panel gets its answer at once.

    The subscription pushes the new numbers as soon as they are ready.
    """
    from . import async_meters_changed  # noqa: PLC0415 - avoid import cycle

    entry = _entry(hass)
    coordinator = entry.runtime_data.coordinator

    async def refresh() -> None:
        await coordinator.async_refresh()
        if meters_changed:
            async_meters_changed(hass, entry)

    coordinator.async_update_listeners()  # push the stored change right away
    entry.async_create_background_task(hass, refresh(), f"{DOMAIN}_refresh")


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/data"})
@callback
def ws_data(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    payload = _payload(hass)
    payload["is_admin"] = connection.user.is_admin
    connection.send_result(msg["id"], payload)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/candidates", vol.Required("areas"): [str], vol.Required("unit"): str}
)
@callback
def ws_candidates(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The counters Hearth Energy would pick for these areas (before excludes)."""
    entry = _entry(hass)
    ids = entry.runtime_data.coordinator.area_candidates(msg["areas"], msg["unit"]) if entry else []
    connection.send_result(msg["id"], {"entities": ids})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@callback
def ws_subscribe(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Push the full payload every time the coordinator updates."""
    entry = _entry(hass)
    if entry is None:
        connection.send_error(msg["id"], "not_loaded", "Hearth Energy is not set up")
        return
    is_admin = connection.user.is_admin

    @callback
    def forward() -> None:
        payload = _payload(hass)
        payload["is_admin"] = is_admin
        connection.send_message(websocket_api.event_message(msg["id"], payload))

    connection.subscriptions[msg["id"]] = entry.runtime_data.coordinator.async_add_listener(forward)
    connection.send_result(msg["id"])
    forward()


def _wrap_errors(connection, msg, func):
    try:
        return func()
    except KeyError:
        connection.send_error(msg["id"], "not_found", "Meter or reading not found")
    except vol.Invalid as err:
        connection.send_error(msg["id"], "invalid_format", str(err))
    return None


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/meter/save", vol.Required("meter"): dict}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_meter_save(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    entry = _entry(hass)
    store = entry.runtime_data.store
    before = store.data["meters"].get(msg["meter"].get("id") or "", {})
    meter = _wrap_errors(connection, msg, lambda: store.save_meter(msg["meter"]))
    if meter is None:
        return
    if before.get("statistics") and not meter.get("statistics"):
        await entry.runtime_data.coordinator.async_clear_statistics(meter["id"])
    await _changed(hass, True)
    connection.send_result(msg["id"], {"meter_id": meter["id"]})


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/meter/delete", vol.Required("meter_id"): str}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_meter_delete(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    entry = _entry(hass)
    meter = entry.runtime_data.store.data["meters"].get(msg["meter_id"])
    if meter and meter.get("statistics"):
        await entry.runtime_data.coordinator.async_clear_statistics(msg["meter_id"])
    entry.runtime_data.store.delete_meter(msg["meter_id"])
    await _changed(hass, True)
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/meter/reorder", vol.Required("order"): [str]}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_meter_reorder(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    _entry(hass).runtime_data.store.reorder(msg["order"])
    await _changed(hass)
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/reading/save",
        vol.Required("meter_id"): str,
        vol.Required("reading"): dict,
    }
)
@websocket_api.async_response
async def ws_reading_save(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    store = _entry(hass).runtime_data.store
    reading = _wrap_errors(connection, msg, lambda: store.save_reading(msg["meter_id"], msg["reading"]))
    if reading is None:
        return
    await _changed(hass)
    connection.send_result(msg["id"], {"reading_id": reading["id"]})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/reading/delete",
        vol.Required("meter_id"): str,
        vol.Required("reading_id"): str,
    }
)
@websocket_api.async_response
async def ws_reading_delete(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    store = _entry(hass).runtime_data.store
    if _wrap_errors(connection, msg, lambda: store.delete_reading(msg["meter_id"], msg["reading_id"]) or True) is None:
        return
    await _changed(hass)
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/readings/import",
        vol.Required("meter_id"): str,
        vol.Required("readings"): [dict],
        vol.Optional("replace", default=False): bool,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_readings_import(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    store = _entry(hass).runtime_data.store
    count = _wrap_errors(connection, msg, lambda: store.import_readings(msg["meter_id"], msg["readings"], msg["replace"]))
    if count is None:
        return
    await _changed(hass)
    connection.send_result(msg["id"], {"count": count})
