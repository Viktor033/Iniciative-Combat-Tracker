package com.ttrpg.tracker.encounter.infrastructure;

import com.ttrpg.tracker.encounter.domain.Encounter;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EncounterRepository extends JpaRepository<Encounter, Long> {

    @EntityGraph(attributePaths = {"combatants", "combatants.conditions"})
    @Query("SELECT e FROM Encounter e WHERE e.id = :id AND e.active = true")
    Optional<Encounter> findByIdWithCombatantsAndConditions(@Param("id") Long id);

    Optional<Encounter> findByIdAndActiveTrue(Long id);
}
