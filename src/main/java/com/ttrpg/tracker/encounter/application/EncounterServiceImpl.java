package com.ttrpg.tracker.encounter.application;

import com.ttrpg.tracker.encounter.application.dto.CombatantRequestDto;
import com.ttrpg.tracker.encounter.application.dto.CombatantResponseDto;
import com.ttrpg.tracker.encounter.application.dto.EncounterResponseDto;
import com.ttrpg.tracker.encounter.application.mapper.CombatantMapper;
import com.ttrpg.tracker.encounter.domain.Combatant;
import com.ttrpg.tracker.encounter.domain.Encounter;
import com.ttrpg.tracker.encounter.infrastructure.CombatantRepository;
import com.ttrpg.tracker.encounter.infrastructure.EncounterRepository;
import com.ttrpg.tracker.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EncounterServiceImpl implements EncounterService {

    private final EncounterRepository encounterRepository;
    private final CombatantRepository combatantRepository;

    @Override
    public EncounterResponseDto getEncounter(Long encounterId) {
        Encounter encounter = findEncounterById(encounterId);
        return CombatantMapper.toDto(encounter);
    }

    @Override
    @Transactional
    public CombatantResponseDto addCombatant(Long encounterId, CombatantRequestDto request) {
        Encounter encounter = findEncounterById(encounterId);

        Combatant combatant = CombatantMapper.toEntity(request);
        encounter.addCombatant(combatant);

        Combatant saved = combatantRepository.save(combatant);
        return CombatantMapper.toDto(saved);
    }

    @Override
    @Transactional
    public void removeCombatant(Long encounterId, Long combatantId) {
        Encounter encounter = findEncounterById(encounterId);

        Combatant combatant = combatantRepository.findByIdAndActiveTrue(combatantId)
            .orElseThrow(() -> new ResourceNotFoundException("Combatant not found with id: " + combatantId));

        combatant.setActive(false);
        encounter.removeCombatant(combatantId);

        combatantRepository.save(combatant);
        encounterRepository.save(encounter);
    }

    @Override
    @Transactional
    public EncounterResponseDto sortByInitiative(Long encounterId) {
        Encounter encounter = findEncounterById(encounterId);
        encounter.sortByInitiative();

        Encounter saved = encounterRepository.save(encounter);
        return CombatantMapper.toDto(saved);
    }

    @Override
    @Transactional
    public CombatantResponseDto applyDamageOrHeal(Long combatantId, Integer amount) {
        Combatant combatant = combatantRepository.findByIdWithConditions(combatantId)
            .orElseThrow(() -> new ResourceNotFoundException("Combatant not found with id: " + combatantId));

        combatant.applyDamageOrHeal(amount);
        Combatant saved = combatantRepository.save(combatant);
        return CombatantMapper.toDto(saved);
    }

    @Override
    @Transactional
    public CombatantResponseDto toggleCondition(Long combatantId, String condition) {
        Combatant combatant = combatantRepository.findByIdWithConditions(combatantId)
            .orElseThrow(() -> new ResourceNotFoundException("Combatant not found with id: " + combatantId));

        combatant.toggleCondition(condition);
        Combatant saved = combatantRepository.save(combatant);
        return CombatantMapper.toDto(saved);
    }

    @Override
    @Transactional
    public EncounterResponseDto nextTurn(Long encounterId) {
        Encounter encounter = findEncounterById(encounterId);
        encounter.nextTurn();

        Encounter saved = encounterRepository.save(encounter);
        return CombatantMapper.toDto(saved);
    }

    private Encounter findEncounterById(Long encounterId) {
        return encounterRepository.findByIdWithCombatantsAndConditions(encounterId)
            .orElseThrow(() -> new ResourceNotFoundException("Encounter not found with id: " + encounterId));
    }
}
