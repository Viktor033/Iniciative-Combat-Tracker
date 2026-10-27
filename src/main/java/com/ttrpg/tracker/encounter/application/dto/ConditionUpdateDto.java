package com.ttrpg.tracker.encounter.application.dto;

import jakarta.validation.constraints.NotBlank;

public record ConditionUpdateDto(
    @NotBlank(message = "Condition name cannot be blank")
    String condition
) {}
