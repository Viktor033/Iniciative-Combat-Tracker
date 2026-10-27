package com.ttrpg.tracker.encounter.application.dto;

import com.ttrpg.tracker.encounter.domain.CombatantType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import java.util.List;

public record CombatantRequestDto(
    @NotBlank(message = "Combatant name cannot be blank")
    String name,

    @NotNull(message = "Combatant type is required (PLAYER, NPC, MONSTER)")
    CombatantType type,

    @NotNull(message = "Initiative score is required")
    Integer initiative,

    @NotNull(message = "Armor class is required")
    @PositiveOrZero(message = "Armor class must be zero or positive")
    Integer armorClass,

    @NotNull(message = "Maximum HP is required")
    @Positive(message = "Maximum HP must be greater than zero")
    Integer maxHp,

    Integer currentHp,

    List<String> conditions,

    String notes
) {}
