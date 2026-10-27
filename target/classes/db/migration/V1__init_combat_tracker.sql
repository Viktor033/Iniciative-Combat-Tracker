-- V1__init_combat_tracker.sql
-- Tabletop RPG Combat & Initiative Tracker Schema (MySQL 8)

CREATE TABLE IF NOT EXISTS encounters (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    status ENUM('PREPARATION', 'ACTIVE', 'COMPLETED') NOT NULL DEFAULT 'PREPARATION',
    current_round INT UNSIGNED NOT NULL DEFAULT 1,
    active_turn_index INT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    active TINYINT(1) NOT NULL DEFAULT 1,
    INDEX idx_encounters_status (status),
    INDEX idx_encounters_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS combatants (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    encounter_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    type ENUM('PLAYER', 'NPC', 'MONSTER') NOT NULL DEFAULT 'MONSTER',
    initiative INT NOT NULL DEFAULT 0,
    armor_class INT NOT NULL DEFAULT 10,
    max_hp INT NOT NULL DEFAULT 10,
    current_hp INT NOT NULL DEFAULT 10,
    notes TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    active TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT fk_combatants_encounter FOREIGN KEY (encounter_id) 
        REFERENCES encounters(id) ON DELETE CASCADE,
    INDEX idx_combatants_encounter_initiative (encounter_id, initiative DESC),
    INDEX idx_combatants_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS combatant_conditions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    combatant_id BIGINT NOT NULL,
    condition_name VARCHAR(60) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    active TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT fk_conditions_combatant FOREIGN KEY (combatant_id) 
        REFERENCES combatants(id) ON DELETE CASCADE,
    INDEX idx_conditions_combatant_active (combatant_id, active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
