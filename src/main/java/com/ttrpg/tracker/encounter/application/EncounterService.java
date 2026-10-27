package com.ttrpg.tracker.encounter.application;

import com.ttrpg.tracker.encounter.application.dto.CombatantRequestDto;
import com.ttrpg.tracker.encounter.application.dto.CombatantResponseDto;
import com.ttrpg.tracker.encounter.application.dto.EncounterResponseDto;

public interface EncounterService {

    EncounterResponseDto getEncounter(Long encounterId);

    CombatantResponseDto addCombatant(Long encounterId, CombatantRequestDto request);

    void removeCombatant(Long encounterId, Long combatantId);

    EncounterResponseDto sortByInitiative(Long encounterId);

    CombatantResponseDto applyDamageOrHeal(Long combatantId, Integer amount);

    CombatantResponseDto toggleCondition(Long combatantId, String condition);

    EncounterResponseDto nextTurn(Long encounterId);
}
