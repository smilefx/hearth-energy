# Hearth Energy

Billing-period tracking for homes without smart meters. You enter the readings you take from your meters (electricity, gas, water, heat, oil), add your tariff and monthly payment, and Hearth Energy tells you what the annual bill will look like and whether you will get money back.

It works next to the built-in energy dashboard and does not replace it.

## Features

- **Sidebar panel** with an overview of all meters, a detail view per meter, quick reading entry, bulk paste of old readings and full settings.
- **Any number of meters**, each with its own billing period (start date, 1 to 12 months), payments per period (for example 11 or 12) and payment day.
- **Tariff history**: energy price, base price (per year or per month) and monthly payment, each valid from a date. Price changes in the middle of a period are calculated day by day.
- **Gas in m³** with calorific value and Z-number, billed in kWh.
- **Meter swap** support: enter the final value of the old meter and the start value of the new one, the counter stays continuous.
- **Sub meters**: link smart plugs or whole areas to a meter. Their daily values from the recorder are the known part of every day, only the unmetered rest is spread over the days between two readings. Sub meters that only belong to one meter never mix into another.
- **Daily split of the rest** by a seasonal profile, evenly, or by heating degree days from an outdoor temperature sensor (gas and heat).
- **Forecast** for the rest of the period: your own average per calendar month from previous years, gaps filled with a typical profile for the meter type, scaled by a trend factor from the last 90 days.
- **Charts**: billing period compared with previous years (cumulative), cost against payments, per month by period, last 2 months per day with sub meter split, share per sub meter, next 12 months, and a table of all billing periods.
- **Suggested monthly payment** for the running and the next period.
- **Sensors per meter**: reading, last reading, consumption in period, forecast, per day, cost so far, forecast cost, paid so far, forecast balance, suggested payment, days since reading, plus a "reading due" binary sensor for reminders.
- **Energy dashboard**: optionally publishes the reading-backed daily consumption and cost as long-term statistics (`hearth_energy:<meter>_consumption`, `hearth_energy:<meter>_cost`) that can be picked in the built-in energy dashboard.
- **Action** `hearth_energy.add_reading` for automations, scripts, NFC tags or voice.
- English and German.

## Installation

### HACS

1. HACS, three dots, Custom repositories, add this repository as type "Integration".
2. Install "Hearth Energy" and restart Home Assistant.
3. Settings, Devices & services, Add integration, "Hearth Energy".

### Manual

Copy `custom_components/hearth_energy` to `<config>/custom_components/`, restart, add the integration.

## Usage

Open "Hearth Energy" in the sidebar, add a meter, enter its tariff and billing period, then add readings. Two readings are enough for a first forecast, more readings and older data make it better.

Example automation step:

```yaml
action: hearth_energy.add_reading
data:
  meter: Strom
  value: 51234.5
```

## How the numbers are made

Between two readings the consumption is exact. For each day in between:

```
day = sub meters of that day + (interval - sub meters of the interval) * weight of the day / sum of weights
```

The weight comes from the seasonal profile, is constant, or follows heating degree days (20/15). If the sub meters add up to more than the meter itself, they are scaled down and a warning is shown.

Days after the last reading are estimated with the seasonal profile times the trend factor. Costs are `consumption * factor * energy price + base price / 365` per day. The balance is all payments of the period minus the cost of the period.

## Development

- `custom_components/hearth_energy/engine.py` is pure Python and covered by `tests/` (`python -m pytest tests`).
- The panel lives in `panel/src`, `node panel/build.mjs` bundles it into `custom_components/hearth_energy/frontend/`.
- `python panel/dev/server.py` serves the panel with synthetic data on http://localhost:8766/hearth-energy.
- `python tools/translations.py` writes `strings.json` and the translations.
