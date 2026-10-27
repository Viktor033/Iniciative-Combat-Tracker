package com.ttrpg.tracker.encounter.application.dto;

import jakarta.validation.constraints.NotNull;

public record DamageHealDto(
    @NotNull(message = "Amount must not be null (positive to heal, negative to damage)")
    Integer amount
) {}
