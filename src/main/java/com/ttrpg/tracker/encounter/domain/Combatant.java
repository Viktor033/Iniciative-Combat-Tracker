package com.ttrpg.tracker.encounter.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "combatants")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Combatant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "encounter_id", nullable = false)
    private Encounter encounter;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 20)
    private CombatantType type;

    @Column(name = "initiative", nullable = false)
    private Integer initiative;

    @Column(name = "armor_class", nullable = false)
    private Integer armorClass;

    @Column(name = "max_hp", nullable = false)
    private Integer maxHp;

    @Column(name = "current_hp", nullable = false)
    private Integer currentHp;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Builder.Default
    @OneToMany(mappedBy = "combatant", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CombatantCondition> conditions = new ArrayList<>();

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
     * Updates current hit points bounded between 0 and maxHp.
     * Positive amount heals; negative amount damages.
     *
     * @param amount HP delta (+ for healing, - for damage)
     */
    public void applyDamageOrHeal(int amount) {
        int updated = this.currentHp + amount;
        this.currentHp = Math.min(this.maxHp, Math.max(0, updated));
    }

    /**
     * Toggles condition state: removes if present and active, adds if missing.
     *
     * @param conditionName condition name to toggle
     */
    public void toggleCondition(String conditionName) {
        if (conditionName == null || conditionName.trim().isEmpty()) {
            return;
        }
        String normalized = conditionName.trim();
        var existing = conditions.stream()
            .filter(c -> Boolean.TRUE.equals(c.getActive()) && c.getConditionName().equalsIgnoreCase(normalized))
            .findFirst();

        if (existing.isPresent()) {
            existing.get().setActive(false);
            conditions.remove(existing.get());
        } else {
            CombatantCondition newCondition = CombatantCondition.builder()
                .combatant(this)
                .conditionName(normalized)
                .active(true)
                .build();
            conditions.add(newCondition);
        }
    }
}
