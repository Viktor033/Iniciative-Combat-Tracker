package com.ttrpg.tracker.encounter.application;

import com.ttrpg.tracker.encounter.application.dto.CombatantRequestDto;
import com.ttrpg.tracker.encounter.application.dto.CombatantResponseDto;
import com.ttrpg.tracker.encounter.application.dto.EncounterResponseDto;
import com.ttrpg.tracker.encounter.domain.Combatant;
import com.ttrpg.tracker.encounter.domain.CombatantType;
import com.ttrpg.tracker.encounter.domain.Encounter;
import com.ttrpg.tracker.encounter.domain.EncounterStatus;
import com.ttrpg.tracker.encounter.infrastructure.CombatantRepository;
import com.ttrpg.tracker.encounter.infrastructure.EncounterRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EncounterServiceTest {

    @Mock
    private EncounterRepository encounterRepository;

    @Mock
    private CombatantRepository combatantRepository;

    @InjectMocks
    private EncounterServiceImpl encounterService;

    @Test
    @DisplayName("addCombatant should associate entity with encounter and persist")
    void shouldAddCombatantSuccessfully() {
        Encounter encounter = Encounter.builder()
            .id(1L)
            .name("Goblin Ambush")
            .combatants(new ArrayList<>())
            .build();

        CombatantRequestDto request = new CombatantRequestDto(
            "Fighter",
            CombatantType.PLAYER,
            16,
            18,
            28,
            28,
            List.of(),
            "Sword and shield"
        );

        when(encounterRepository.findByIdWithCombatantsAndConditions(1L)).thenReturn(Optional.of(encounter));
        when(combatantRepository.save(any(Combatant.class))).thenAnswer(invocation -> {
            Combatant c = invocation.getArgument(0);
            c.setId(10L);
            return c;
        });

        CombatantResponseDto response = encounterService.addCombatant(1L, request);

        assertNotNull(response);
        assertEquals("Fighter", response.name());
        assertEquals(1, encounter.getCombatants().size());
        verify(combatantRepository, times(1)).save(any(Combatant.class));
    }

    @Test
    @DisplayName("sortByInitiative should sort descending with player precedence on ties")
    void shouldSortByInitiativeDescending() {
        Combatant monster = Combatant.builder().id(1L).name("Goblin").type(CombatantType.MONSTER).initiative(15).build();
        Combatant player = Combatant.builder().id(2L).name("Ranger").type(CombatantType.PLAYER).initiative(15).build();
        Combatant boss = Combatant.builder().id(3L).name("Dragon").type(CombatantType.MONSTER).initiative(22).build();

        List<Combatant> list = new ArrayList<>(List.of(monster, player, boss));
        Encounter encounter = Encounter.builder().id(1L).name("Boss Fight").combatants(list).build();

        when(encounterRepository.findByIdWithCombatantsAndConditions(1L)).thenReturn(Optional.of(encounter));
        when(encounterRepository.save(any(Encounter.class))).thenReturn(encounter);

        EncounterResponseDto response = encounterService.sortByInitiative(1L);

        assertEquals("Dragon", response.combatants().get(0).name());
        assertEquals("Ranger", response.combatants().get(1).name()); // Player wins tie with Goblin
        assertEquals("Goblin", response.combatants().get(2).name());
    }

    @Test
    @DisplayName("nextTurn should advance index and increment round when wrapping around")
    void shouldIncrementRoundOnTurnWrapAround() {
        Combatant c1 = Combatant.builder().id(1L).name("A").initiative(20).build();
        Combatant c2 = Combatant.builder().id(2L).name("B").initiative(10).build();

        List<Combatant> list = new ArrayList<>(List.of(c1, c2));
        Encounter encounter = Encounter.builder()
            .id(1L)
            .name("Encounter")
            .currentRound(1)
            .activeTurnIndex(0)
            .status(EncounterStatus.ACTIVE)
            .combatants(list)
            .build();

        when(encounterRepository.findByIdWithCombatantsAndConditions(1L)).thenReturn(Optional.of(encounter));
        when(encounterRepository.save(any(Encounter.class))).thenReturn(encounter);

        // Turn 0 -> 1 (same round)
        encounterService.nextTurn(1L);
        assertEquals(1, encounter.getActiveTurnIndex());
        assertEquals(1, encounter.getCurrentRound());

        // Turn 1 -> 0 (round increments to 2)
        encounterService.nextTurn(1L);
        assertEquals(0, encounter.getActiveTurnIndex());
        assertEquals(2, encounter.getCurrentRound());
    }
}
