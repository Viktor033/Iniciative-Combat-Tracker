package com.ttrpg.tracker.encounter.application.dto;

import com.ttrpg.tracker.encounter.domain.CombatantType;

import java.time.Instant;
import java.util.List;

public record CombatantResponseDto(
    Long id,
    Long encounterId,
    String name,
    CombatantType type,
    Integer initiative,
    Integer armorClass,
    Integer maxHp,
    Integer currentHp,
    List<String> conditions,
    String notes,
    Instant createdAt,
    Instant updatedAt,
    Boolean active
) {}
