"""Constants for Hearth Energy."""

from __future__ import annotations

from typing import Final

DOMAIN: Final = "hearth_energy"
VERSION: Final = "0.3.0"

STORAGE_KEY: Final = DOMAIN
STORAGE_VERSION: Final = 1

PANEL_URL: Final = "hearth-energy"
PANEL_ELEMENT: Final = "hearth-energy-panel"
PANEL_ICON: Final = "mdi:meter-electric-outline"
STATIC_URL: Final = "/hearth_energy_static"

CONF_REQUIRE_ADMIN: Final = "require_admin"

SIGNAL_METERS_CHANGED: Final = f"{DOMAIN}_meters_changed"

KINDS: Final = ("electricity", "gas", "water", "heat", "oil", "other")
WEIGHTINGS: Final = ("profile", "even", "degree_days")

# Units the linked sub meters are converted to, per meter unit.
UNIT_CLASS: Final = {
    "kWh": "energy",
    "Wh": "energy",
    "MWh": "energy",
    "m³": "volume",
    "L": "volume",
}

DEFAULT_READING_INTERVAL: Final = 30
MAX_HISTORY_DAYS: Final = 6 * 366
