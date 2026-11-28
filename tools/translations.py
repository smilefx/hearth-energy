"""Writes strings.json and translations/{en,de}.json. Run: python tools/translations.py"""

import json
from pathlib import Path

ROOT = Path(__file__).parents[1] / "custom_components" / "hearth_energy"

SENSORS = {
    "reading": ("Meter reading", "Zählerstand"),
    "last_reading": ("Last reading", "Letzte Ablesung"),
    "consumption_period": ("Consumption billing period", "Verbrauch Abrechnungszeitraum"),
    "consumption_forecast": ("Forecast consumption", "Prognose Verbrauch"),
    "avg_daily": ("Consumption per day", "Verbrauch pro Tag"),
    "cost_to_date": ("Cost so far", "Kosten bisher"),
    "cost_forecast": ("Forecast cost", "Prognose Kosten"),
    "paid_to_date": ("Paid so far", "Abschläge bisher"),
    "balance_forecast": ("Forecast balance", "Prognose Guthaben"),
    "suggested_payment": ("Suggested payment", "Empfohlener Abschlag"),
    "days_since_reading": ("Days since reading", "Tage seit Ablesung"),
}


def build(i: int) -> dict:
    t = lambda en, de: (en, de)[i]  # noqa: E731
    admin = {
        "data": {"require_admin": t("Admins only", "Nur für Administratoren")},
        "data_description": {"require_admin": t("Show the panel to administrators only.", "Das Panel nur Administratoren zeigen.")},
    }
    return {
        "config": {
            "abort": {"single_instance_allowed": t("Hearth Energy is already set up.", "Hearth Energy ist bereits eingerichtet.")},
            "step": {
                "user": {
                    "title": "Hearth Energy",
                    "description": t(
                        "Meters, tariffs and readings are managed in the Hearth Energy sidebar panel.",
                        "Zähler, Tarife und Ablesungen verwaltest du im Seitenmenü unter Hearth Energy.",
                    ),
                    **admin,
                }
            },
        },
        "options": {"step": {"init": admin}},
        "entity": {
            "sensor": {k: {"name": v[i]} for k, v in SENSORS.items()},
            "binary_sensor": {"reading_due": {"name": t("Reading due", "Ablesung fällig")}},
        },
        "exceptions": {
            "unknown_meter": {"message": t('Meter "{meter}" not found.', 'Zähler "{meter}" nicht gefunden.')},
            "not_loaded": {"message": t("Hearth Energy is not loaded.", "Hearth Energy ist nicht geladen.")},
        },
        "services": {
            "add_reading": {
                "name": t("Add meter reading", "Zählerstand eintragen"),
                "description": t("Adds a reading to a meter.", "Trägt eine Ablesung für einen Zähler ein."),
                "fields": {
                    "meter": {"name": t("Meter", "Zähler"), "description": t("Name, ID or device ID of the meter.", "Name, ID oder Geräte-ID des Zählers.")},
                    "value": {"name": t("Value", "Zählerstand"), "description": t("The value shown on the meter.", "Der abgelesene Wert.")},
                    "timestamp": {"name": t("Timestamp", "Zeitpunkt"), "description": t("When the meter was read, defaults to now.", "Zeitpunkt der Ablesung, Standard ist jetzt.")},
                    "note": {"name": t("Note", "Notiz"), "description": t("Optional note.", "Optionale Notiz.")},
                    "old_value": {
                        "name": t("Old meter final value", "Endstand alter Zähler"),
                        "description": t("Only for a meter swap: final value of the removed meter.", "Nur bei Zählerwechsel: Endstand des ausgebauten Zählers."),
                    },
                },
            }
        },
    }


def dump(path: Path, data: dict) -> None:
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf8")


dump(ROOT / "strings.json", build(0))
dump(ROOT / "translations" / "en.json", build(0))
dump(ROOT / "translations" / "de.json", build(1))
print("ok")
