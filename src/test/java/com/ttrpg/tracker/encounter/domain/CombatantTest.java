package com.ttrpg.tracker.encounter.domain;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class CombatantTest {

    @Test
    @DisplayName("applyDamageOrHeal should decrease HP but clamp at minimum 0")
    void shouldClampHpAtZeroWhenDamaged() {
        Combatant combatant = Combatant.builder()
            .name("Goblin")
            .type(CombatantType.MONSTER)
            .initiative(12)
            .armorClass(13)
            .maxHp(15)
            .currentHp(5)
            .build();

        combatant.applyDamageOrHeal(-10);

        assertEquals(0, combatant.getCurrentHp(), "Current HP should not fall below 0");
    }

    @Test
    @DisplayName("applyDamageOrHeal should increase HP but clamp at maxHp")
    void shouldClampHpAtMaxHpWhenHealed() {
        Combatant combatant = Combatant.builder()
            .name("Paladin")
            .type(CombatantType.PLAYER)
            .initiative(14)
            .armorClass(18)
            .maxHp(30)
            .currentHp(25)
            .build();

        combatant.applyDamageOrHeal(10);

        assertEquals(30, combatant.getCurrentHp(), "Current HP should not exceed maxHp");
    }

    @Test
    @DisplayName("toggleCondition should add condition when absent and remove when present")
    void shouldToggleConditionsDynamically() {
        Combatant combatant = Combatant.builder()
            .name("Rogue")
            .type(CombatantType.PLAYER)
            .initiative(18)
            .armorClass(15)
            .maxHp(22)
            .currentHp(22)
            .build();

        combatant.toggleCondition("Poisoned");
        assertEquals(1, combatant.getConditions().size());
        assertEquals("Poisoned", combatant.getConditions().get(0).getConditionName());

        combatant.toggleCondition("Poisoned");
        assertEquals(0, combatant.getConditions().size(), "Condition should be removed on second toggle");
    }
}
