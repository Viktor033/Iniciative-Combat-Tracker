package com.ttrpg.tracker.encounter.infrastructure;

import com.ttrpg.tracker.encounter.domain.Combatant;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CombatantRepository extends JpaRepository<Combatant, Long> {

    @EntityGraph(attributePaths = {"conditions", "encounter"})
    @Query("SELECT c FROM Combatant c WHERE c.id = :id AND c.active = true")
    Optional<Combatant> findByIdWithConditions(@Param("id") Long id);

    Optional<Combatant> findByIdAndActiveTrue(Long id);
}
