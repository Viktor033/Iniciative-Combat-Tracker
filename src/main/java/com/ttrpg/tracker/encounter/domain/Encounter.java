package com.ttrpg.tracker.encounter.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Entity
@Table(name = "encounters")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Encounter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private EncounterStatus status = EncounterStatus.PREPARATION;

    @Column(name = "current_round", nullable = false)
    @Builder.Default
    private Integer currentRound = 1;

    @Column(name = "active_turn_index", nullable = false)
    @Builder.Default
    private Integer activeTurnIndex = 0;

    @Builder.Default
    @OneToMany(mappedBy = "encounter", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Combatant> combatants = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Builder.Default
    @Column(name = "active", nullable = false)
    private Boolean active = true;

    /**
     * Adds a combatant to the encounter and establishes the bi-directional relationship.
     */
    public void addCombatant(Combatant combatant) {
        combatant.setEncounter(this);
        this.combatants.add(combatant);
    }

    /**
     * Removes a combatant from the encounter by ID.
     */
    public void removeCombatant(Long combatantId) {
        this.combatants.removeIf(c -> c.getId() != null && c.getId().equals(combatantId));
        if (this.activeTurnIndex >= this.combatants.size() && !this.combatants.isEmpty()) {
            this.activeTurnIndex = this.combatants.size() - 1;
        } else if (this.combatants.isEmpty()) {
            this.activeTurnIndex = 0;
        }
    }

    /**
     * Sorts combatants by initiative descending.
     * Tie-breaking rules:
     * 1. Initiative descending
     * 2. Type priority: PLAYER (0) > NPC (1) > MONSTER (2)
     * 3. Name alphabetical
     * 4. ID insertion order
     */
    public void sortByInitiative() {
        Comparator<Combatant> comparator = Comparator
            .comparing(Combatant::getInitiative, Comparator.reverseOrder())
            .thenComparing(c -> c.getType() != null ? c.getType().ordinal() : 99)
            .thenComparing(c -> c.getName() != null ? c.getName().toLowerCase() : "")
            .thenComparing(c -> c.getId() != null ? c.getId() : 0L);

        this.combatants.sort(comparator);
    }

    /**
     * Advances to the next turn.
     * When passing the last combatant, increments currentRound and resets activeTurnIndex to 0.
     */
    public void nextTurn() {
        if (this.combatants.isEmpty()) {
            return;
        }

        if (this.status == EncounterStatus.PREPARATION) {
            this.status = EncounterStatus.ACTIVE;
        }

        int nextIndex = this.activeTurnIndex + 1;
        if (nextIndex >= this.combatants.size()) {
            this.currentRound++;
            this.activeTurnIndex = 0;
        } else {
            this.activeTurnIndex = nextIndex;
        }
    }
}
