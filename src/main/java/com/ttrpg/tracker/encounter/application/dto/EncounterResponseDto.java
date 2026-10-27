package com.ttrpg.tracker.encounter.application.dto;

import com.ttrpg.tracker.encounter.domain.EncounterStatus;

import java.time.Instant;
import java.util.List;

public record EncounterResponseDto(
    Long id,
    String name,
    EncounterStatus status,
    Integer currentRound,
    Integer activeTurnIndex,
    List<CombatantResponseDto> combatants,
    Instant createdAt,
    Instant updatedAt,
    Boolean active
) {}
