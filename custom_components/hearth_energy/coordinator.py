"""Coordinator: reads linked sub meters from the recorder and runs the engine."""

from __future__ import annotations

from collections.abc import Callable
from datetime import date, datetime, timedelta
import hashlib
import json
import logging
from typing import Any

from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.models import StatisticData, StatisticMeanType, StatisticMetaData
from homeassistant.components.recorder.statistics import async_add_external_statistics, statistics_during_period
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import area_registry as ar, device_registry as dr, entity_registry as er
from homeassistant.helpers.event import async_track_time_change
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.util import dt as dt_util

from . import engine
from .const import DOMAIN, MAX_HISTORY_DAYS, UNIT_CLASS
from .store import EnergyStore

_LOGGER = logging.getLogger(__name__)

SOURCE_DEVICE_CLASSES = {"energy": "energy", "gas": "volume", "water": "volume"}


class HearthEnergyCoordinator(DataUpdateCoordinator[dict[str, dict[str, Any]]]):
    """Holds the computed results for all meters."""

    config_entry: ConfigEntry

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, store: EnergyStore) -> None:
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entry,
            name=DOMAIN,
            update_interval=timedelta(hours=1),
            always_update=True,
        )
        self.store = store
        self._stat_hashes: dict[str, str] = {}
        self._unsub_midnight: Callable[[], None] | None = None
        self.resolved_sources: dict[str, list[str]] = {}

    @callback
    def async_start(self) -> None:
        """Recompute right after midnight so 'today' moves on."""
        self._unsub_midnight = async_track_time_change(
            self.hass, self._midnight, hour=0, minute=0, second=30
        )

    @callback
    def async_stop(self) -> None:
        if self._unsub_midnight:
            self._unsub_midnight()
            self._unsub_midnight = None

    async def _midnight(self, _now: datetime) -> None:
        await self.async_request_refresh()

    # ------------------------------------------------------------ sources
    def resolve_sources(self, meter: dict[str, Any]) -> list[str]:
        """Linked entities plus matching sensors of linked areas, minus excludes."""
        ent_reg = er.async_get(self.hass)
        dev_reg = dr.async_get(self.hass)
        wanted = UNIT_CLASS.get(meter.get("unit", ""))
        ids: list[str] = [e for e in meter.get("sources", []) if e]
        areas = set(meter.get("areas", []))
        if areas:
            for entry in ent_reg.entities.values():
                if entry.domain != "sensor" or entry.disabled_by:
                    continue
                area = entry.area_id
                if area is None and entry.device_id and (device := dev_reg.async_get(entry.device_id)):
                    area = device.area_id
                if area not in areas:
                    continue
                state = self.hass.states.get(entry.entity_id)
                if state is None:
                    continue
                dc = state.attributes.get("device_class")
                if SOURCE_DEVICE_CLASSES.get(dc) != wanted:
                    continue
                if state.attributes.get("state_class") not in ("total", "total_increasing"):
                    continue
                ids.append(entry.entity_id)
        exclude = set(meter.get("exclude", []))
        seen: list[str] = []
        for entity_id in ids:
            if entity_id not in exclude and entity_id not in seen:
                seen.append(entity_id)
        return seen

    async def _daily_changes(self, entity_ids: list[str], start: datetime, unit: str) -> dict[str, dict[date, float]]:
        if not entity_ids:
            return {}
        unit_class = UNIT_CLASS.get(unit)
        units = {unit_class: unit} if unit_class else None
        rows = await get_instance(self.hass).async_add_executor_job(
            statistics_during_period, self.hass, start, None, set(entity_ids), "day", units, {"change"}
        )
        out: dict[str, dict[date, float]] = {}
        for entity_id, items in rows.items():
            series: dict[date, float] = {}
            for row in items:
                change = row.get("change")
                if change is None or change < 0:
                    continue
                day = dt_util.as_local(dt_util.utc_from_timestamp(row["start"])).date()
                series[day] = series.get(day, 0.0) + float(change)
            out[entity_id] = series
        return out

    async def _daily_temps(self, entity_id: str, start: datetime) -> dict[date, float]:
        if not entity_id:
            return {}
        rows = await get_instance(self.hass).async_add_executor_job(
            statistics_during_period, self.hass, start, None, {entity_id}, "day", None, {"mean"}
        )
        out: dict[date, float] = {}
        for row in rows.get(entity_id, []):
            if row.get("mean") is None:
                continue
            out[dt_util.as_local(dt_util.utc_from_timestamp(row["start"])).date()] = float(row["mean"])
        return out

    # ------------------------------------------------------------ update
    async def _async_update_data(self) -> dict[str, dict[str, Any]]:
        today = dt_util.now().date()
        results: dict[str, dict[str, Any]] = {}
        for meter in self.store.meters:
            try:
                results[meter["id"]] = await self._compute_meter(meter, today)
            except Exception:  # noqa: BLE001 - one broken meter must not break the others
                _LOGGER.exception("Calculation failed for meter %s", meter.get("name"))
        return results

    async def _compute_meter(self, meter: dict[str, Any], today: date) -> dict[str, Any]:
        readings = meter.get("readings") or []
        earliest = min((r["ts"][:10] for r in readings), default=today.isoformat())
        first_day = max(date.fromisoformat(earliest) - timedelta(days=2), today - timedelta(days=MAX_HISTORY_DAYS))
        start = dt_util.start_of_local_day(first_day)
        source_ids = self.resolve_sources(meter)
        self.resolved_sources[meter["id"]] = source_ids
        sources = await self._daily_changes(source_ids, start, meter.get("unit", "kWh"))
        temps = {}
        if meter.get("weighting") == "degree_days" and meter.get("temperature_entity"):
            temps = await self._daily_temps(meter["temperature_entity"], start)
        result = await self.hass.async_add_executor_job(engine.compute, meter, today, sources, temps)
        result["sources"] = source_ids
        if meter.get("statistics"):
            self._import_statistics(meter, result)
        return result

    # ------------------------------------------------------------ statistics
    def statistic_ids(self, meter_id: str) -> tuple[str, str]:
        return f"{DOMAIN}:{meter_id}_consumption", f"{DOMAIN}:{meter_id}_cost"

    @callback
    def _import_statistics(self, meter: dict[str, Any], result: dict[str, Any]) -> None:
        """Push the reading-backed daily consumption as external statistics.

        These can be picked in Home Assistant's own energy dashboard.
        """
        daily: list[tuple[date, float]] = result.get("_daily") or []
        if not daily:
            return
        digest = hashlib.sha1(
            json.dumps([meter.get("tariffs"), meter.get("factor"), meter.get("name"), [(d.isoformat(), round(v, 4)) for d, v in daily]]).encode()
        ).hexdigest()
        if self._stat_hashes.get(meter["id"]) == digest:
            return
        self._stat_hashes[meter["id"]] = digest
        cons_id, cost_id = self.statistic_ids(meter["id"])
        unit = meter.get("unit", "kWh")
        factor = float(meter.get("factor") or 1)
        tariffs = meter.get("tariffs") or []
        cons_rows: list[StatisticData] = []
        cost_rows: list[StatisticData] = []
        run = cost = 0.0
        for day, value in daily:
            run += value
            cost += value * factor * float(engine.tariff_at(tariffs, day).get("unit_price") or 0)
            start = dt_util.as_utc(dt_util.start_of_local_day(day))
            cons_rows.append(StatisticData(start=start, state=run, sum=run))
            cost_rows.append(StatisticData(start=start, state=cost, sum=cost))
        currency = self.hass.config.currency
        async_add_external_statistics(
            self.hass,
            StatisticMetaData(
                mean_type=StatisticMeanType.NONE,
                has_sum=True,
                name=meter["name"],
                source=DOMAIN,
                statistic_id=cons_id,
                unit_class=UNIT_CLASS.get(unit),
                unit_of_measurement=unit if UNIT_CLASS.get(unit) else unit,
            ),
            cons_rows,
        )
        async_add_external_statistics(
            self.hass,
            StatisticMetaData(
                mean_type=StatisticMeanType.NONE,
                has_sum=True,
                name=f"{meter['name']} ({currency})",
                source=DOMAIN,
                statistic_id=cost_id,
                unit_class=None,
                unit_of_measurement=currency,
            ),
            cost_rows,
        )

    async def async_clear_statistics(self, meter_id: str) -> None:
        self._stat_hashes.pop(meter_id, None)
        get_instance(self.hass).async_clear_statistics(list(self.statistic_ids(meter_id)))

    def area_names(self) -> dict[str, str]:
        return {a.id: a.name for a in ar.async_get(self.hass).async_list_areas()}
