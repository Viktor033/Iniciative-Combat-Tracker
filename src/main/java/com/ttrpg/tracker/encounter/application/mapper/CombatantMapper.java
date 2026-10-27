package com.ttrpg.tracker.encounter.application.mapper;

import com.ttrpg.tracker.encounter.application.dto.CombatantRequestDto;
import com.ttrpg.tracker.encounter.application.dto.CombatantResponseDto;
import com.ttrpg.tracker.encounter.application.dto.EncounterResponseDto;
import com.ttrpg.tracker.encounter.domain.Combatant;
import com.ttrpg.tracker.encounter.domain.CombatantCondition;
import com.ttrpg.tracker.encounter.domain.Encounter;

import java.util.Collections;
import java.util.List;

public final class CombatantMapper {

    private CombatantMapper() {}

    public static Combatant toEntity(CombatantRequestDto dto) {
        int initialHp = dto.currentHp() != null ? dto.currentHp() : dto.maxHp();

        Combatant combatant = Combatant.builder()
            .name(dto.name())
            .type(dto.type())
            .initiative(dto.initiative())
            .armorClass(dto.armorClass())
            .maxHp(dto.maxHp())
            .currentHp(initialHp)
            .notes(dto.notes())
            .active(true)
            .build();

        if (dto.conditions() != null) {
            for (String conditionName : dto.conditions()) {
                if (conditionName != null && !conditionName.isBlank()) {
                    combatant.getConditions().add(
                        CombatantCondition.builder()
                            .combatant(combatant)
                            .conditionName(conditionName.trim())
                            .active(true)
                            .build()
                    );
                }
            }
        }

        return combatant;
    }

    public static CombatantResponseDto toDto(Combatant combatant) {
        List<String> activeConditions = combatant.getConditions() != null
            ? combatant.getConditions().stream()
                .filter(c -> Boolean.TRUE.equals(c.getActive()))
                .map(CombatantCondition::getConditionName)
                .toList()
            : Collections.emptyList();

        Long encounterId = combatant.getEncounter() != null ? combatant.getEncounter().getId() : null;

        return new CombatantResponseDto(
            combatant.getId(),
            encounterId,
            combatant.getName(),
            combatant.getType(),
            combatant.getInitiative(),
            combatant.getArmorClass(),
            combatant.getMaxHp(),
            combatant.getCurrentHp(),
            activeConditions,
            combatant.getNotes(),
            combatant.getCreatedAt(),
            combatant.getUpdatedAt(),
            combatant.getActive()
        );
    }

    public static EncounterResponseDto toDto(Encounter encounter) {
        List<CombatantResponseDto> combatantDtos = encounter.getCombatants() != null
            ? encounter.getCombatants().stream()
                .filter(c -> Boolean.TRUE.equals(c.getActive()))
                .map(CombatantMapper::toDto)
                .toList()
            : Collections.emptyList();

        return new EncounterResponseDto(
            encounter.getId(),
            encounter.getName(),
            encounter.getStatus(),
            encounter.getCurrentRound(),
            encounter.getActiveTurnIndex(),
            combatantDtos,
            encounter.getCreatedAt(),
            encounter.getUpdatedAt(),
            encounter.getActive()
        );
    }
}
