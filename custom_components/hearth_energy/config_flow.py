"""Config flow for Hearth Energy (single instance, meters live in the panel)."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback

from .const import CONF_REQUIRE_ADMIN, DOMAIN


class HearthEnergyConfigFlow(ConfigFlow, domain=DOMAIN):
    """Create the single Hearth Energy entry."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(title="Hearth Energy", data={}, options=user_input)
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema({vol.Required(CONF_REQUIRE_ADMIN, default=False): bool}),
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return HearthEnergyOptionsFlow()


class HearthEnergyOptionsFlow(OptionsFlow):
    """Panel options."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(data=user_input)
        current = self.config_entry.options.get(CONF_REQUIRE_ADMIN, False)
        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema({vol.Required(CONF_REQUIRE_ADMIN, default=current): bool}),
        )
