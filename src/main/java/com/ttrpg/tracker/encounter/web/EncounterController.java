package com.ttrpg.tracker.encounter.web;

import com.ttrpg.tracker.encounter.application.EncounterService;
import com.ttrpg.tracker.encounter.application.dto.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/encounter")
@RequiredArgsConstructor
public class EncounterController {

    private final EncounterService encounterService;

    @GetMapping("/{id}")
    public ResponseEntity<EncounterResponseDto> getEncounter(@PathVariable Long id) {
        return ResponseEntity.ok(encounterService.getEncounter(id));
    }

    @PostMapping("/{id}/combatants")
    public ResponseEntity<CombatantResponseDto> addCombatant(
        @PathVariable Long id,
        @Valid @RequestBody CombatantRequestDto request
    ) {
        CombatantResponseDto response = encounterService.addCombatant(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/{id}/combatants/{combatantId}")
    public ResponseEntity<Void> removeCombatant(
        @PathVariable Long id,
        @PathVariable Long combatantId
    ) {
        encounterService.removeCombatant(id, combatantId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/sort-initiative")
    public ResponseEntity<EncounterResponseDto> sortByInitiative(@PathVariable Long id) {
        return ResponseEntity.ok(encounterService.sortByInitiative(id));
    }

    @PostMapping("/{id}/turn/next")
    public ResponseEntity<EncounterResponseDto> nextTurn(@PathVariable Long id) {
        return ResponseEntity.ok(encounterService.nextTurn(id));
    }

    @PostMapping("/combatants/{combatantId}/damage-heal")
    public ResponseEntity<CombatantResponseDto> applyDamageOrHeal(
        @PathVariable Long combatantId,
        @Valid @RequestBody DamageHealDto request
    ) {
        return ResponseEntity.ok(encounterService.applyDamageOrHeal(combatantId, request.amount()));
    }

    @PostMapping("/combatants/{combatantId}/conditions/toggle")
    public ResponseEntity<CombatantResponseDto> toggleCondition(
        @PathVariable Long combatantId,
        @Valid @RequestBody ConditionUpdateDto request
    ) {
        return ResponseEntity.ok(encounterService.toggleCondition(combatantId, request.condition()));
    }
}
