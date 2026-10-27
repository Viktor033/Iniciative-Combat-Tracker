# Architecture Specification: TTRPG Combat & Initiative Tracker

## 1. Supuestos Iniciales (Assumptions)
1. **Modelo de Ejecución Híbrido**: La aplicación operará primeramente en el cliente (offline-first / LocalStorage) con sincronización opcional hacia backend Spring Boot / MySQL para persistencia de campañas multi-sesión.
2. **Cálculo de Desempate de Iniciativa (Tie-breaking)**: Se priorizará orden por valor de iniciativa descendente; ante empate se respetará la regla `PLAYER > NPC > MONSTER` y como último criterio orden alfabético por nombre.
3. **Manejo de Puntos de Golpe (HP)**: El valor `currentHp` puede reducirse a 0 o valores negativos (para compatibilidad con reglas de muerte instantánea en sistemas estilo D&D 5e/Pathfinder), sin bloquear la interfaz.
4. **Condiciones y Estados**: Se maneja un catálogo estándar precargado (e.g., Stunned, Poisoned), permitiendo texto abierto para condiciones homebrew de cada director de juego.
5. **Autenticación en MVP**: Para la primera fase de desarrollo no se requiere login complejo; se asume un único perfil de Game Master local por navegador o token simple de sesión.

---

## 2. Glosario de Dominio y Módulos Delimitados (Bounded Modules)

### Domain Glossary
| Term | Definition |
| :--- | :--- |
| **Encounter** | Active combat instance containing round count, active turn pointer, and participating combatants. |
| **Combatant** | An entity participating in combat with stats, hit points, conditions, and turn order. |
| **CombatantType** | Categorization enum: `PLAYER` (Party members), `NPC` (Allied/neutral non-players), `MONSTER` (Hostile creatures). |
| **Initiative** | Numeric score determining turn sequence in descending order for each combat round. |
| **Round** | A single full cycle where each active combatant takes one turn. |
| **Turn** | An individual combatant's phase during a round, tracked via `activeTurnIndex`. |
| **Condition** | Status effect or debuff altering combatant capabilities (e.g., Blinded, Prone, Stunned). |

### Bounded Modules
- **`encounter-engine`**: Responsable del ciclo de combate (iniciar, avanzar turno, retroceder, calcular rondas y ordenar iniciativa).
- **`combatant-roster`**: Gestión del inventario de combatientes, cálculo de vida (daño/curación), notas y condiciones.
- **`persistence-sync`**: Adaptadores para almacenamiento local (IndexedDB/LocalStorage) y sincronización REST hacia MySQL.

```
src/
├── main/
│   ├── java/com/ttrpg/tracker/
│   │   ├── encounter/
│   │   │   ├── domain/         # Entities, Value Objects, Repository Ports
│   │   │   ├── application/    # Use cases, DTOs, Mappers
│   │   │   ├── infrastructure/ # Spring Data JPA Adapters, MySQL Repositories
│   │   │   └── web/            # REST Controllers, API Request/Response
│   │   └── shared/
│   │       ├── exception/      # Global ControllerAdvice & Standard Error Body
│   │       └── audit/          # BaseEntity (created_at, updated_at, active)
│   └── resources/
│       └── db/migration/       # Flyway SQL migrations (V1__init_combat_tracker.sql)
├── schemas/                    # JSON Schemas (encounter.schema.json)
└── types/                      # TypeScript Contracts (encounter.ts)
```

---

## 3. Modelo de Datos y Esquemas (Data Model & Schemas)

### Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    ENCOUNTERS ||--o{ COMBATANTS : "contains"
    COMBATANTS ||--o{ COMBATANT_CONDITIONS : "has"

    ENCOUNTERS {
        BIGINT id PK
        VARCHAR name
        ENUM status "PREPARATION, ACTIVE, COMPLETED"
        INT current_round
        INT active_turn_index
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TINYINT active
    }

    COMBATANTS {
        BIGINT id PK
        BIGINT encounter_id FK
        VARCHAR name
        ENUM type "PLAYER, NPC, MONSTER"
        INT initiative
        INT armor_class
        INT max_hp
        INT current_hp
        TEXT notes
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TINYINT active
    }

    COMBATANT_CONDITIONS {
        BIGINT id PK
        BIGINT combatant_id FK
        VARCHAR condition_name
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TINYINT active
    }
```

### MySQL 8 Flyway Migration Script (`V1__init_combat_tracker.sql`)
Ubicación del archivo: [src/main/resources/db/migration/V1__init_combat_tracker.sql](file:///c:/PROYECTOS/Iniciative%20&%20Combat%20Tracker/src/main/resources/db/migration/V1__init_combat_tracker.sql)

```sql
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
```

### TypeScript State & Action Contract
Ubicación del archivo: [src/types/encounter.ts](file:///c:/PROYECTOS/Iniciative%20&%20Combat%20Tracker/src/types/encounter.ts)

---

## 4. Contrato de API REST (API Contract)

### Base Path: `/api/v1`
Standard Error Format:
```json
{
  "timestamp": "2026-10-21T12:00:00Z",
  "status": 404,
  "code": "ENCOUNTER_NOT_FOUND",
  "message": "Encounter with ID 42 was not found.",
  "path": "/api/v1/encounters/42",
  "details": []
}
```

### Endpoints Table
| Method | Endpoint | Request Body | Response Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/encounters` | `{ name: string }` | `EncounterResponse` (201) | Create new blank encounter |
| `GET` | `/api/v1/encounters` | None | `{ content: EncounterSummary[], page, size, totalElements }` | Paginated encounter list |
| `GET` | `/api/v1/encounters/{id}` | None | `EncounterDetailResponse` (200) | Fetch encounter with sorted combatants |
| `POST` | `/api/v1/encounters/{id}/combatants` | `CreateCombatantRequest` | `CombatantResponse` (201) | Add combatant to encounter |
| `PUT` | `/api/v1/combatants/{id}` | `UpdateCombatantRequest` | `CombatantResponse` (200) | Update stats, HP, or notes |
| `DELETE`| `/api/v1/combatants/{id}` | None | `204 No Content` | Soft delete combatant |
| `POST` | `/api/v1/encounters/{id}/turn/next` | None | `EncounterDetailResponse` (200) | Advance to next turn/round |
| `POST` | `/api/v1/encounters/{id}/turn/prev` | None | `EncounterDetailResponse` (200) | Rewind to previous turn/round |
| `POST` | `/api/v1/combatants/{id}/damage` | `{ amount: number }` | `CombatantResponse` (200) | Apply damage to combatant |
| `POST` | `/api/v1/combatants/{id}/heal` | `{ amount: number }` | `CombatantResponse` (200) | Apply healing to combatant |
| `POST` | `/api/v1/combatants/{id}/conditions` | `{ condition: string }`| `CombatantResponse` (200) | Add condition to combatant |
| `DELETE`| `/api/v1/combatants/{id}/conditions/{name}` | None | `204 No Content` | Remove condition |

---

## 5. Plan de Implementación por Vertical Slices (Slice Plan)

### Slice 1: Roster Management & Encounter Setup
- **Objetivo**: Permitir al GM crear un encuentro y registrar combatientes con sus atributos base (HP, AC, Tipo, Notas) con persistencia local y backend.
- **Scope**:
  - DB: Migración `encounters` y `combatants`. Repositorios JPA con `active = 1`.
  - API: Endpoints `POST /api/v1/encounters`, `POST /api/v1/encounters/{id}/combatants`, `GET /api/v1/encounters/{id}`.
  - UI: Formulario modal rápido de adición de combatientes (atajo de teclado `Enter`), lista de combatientes agrupada por tipo con badges visuales.
- **Definition of Done (DoD)**:
  - [ ] Tablas creadas con claves foráneas e índices.
  - [ ] CRUD funcional de combatientes con validación Jakarta `@Valid` (maxHp > 0, nombre no vacío).
  - [ ] Manejo de persistencia local en `localStorage` con fallback reactivo si el backend no está disponible.
  - [ ] Cobertura de pruebas unitarias en servicio `EncounterServiceTest` (>80%).

### Slice 2: Initiative Rolling & Turn Progression Engine
- **Objetivo**: Ordenar automáticamente a los combatientes por iniciativa y gestionar el flujo de rondas y turnos.
- **Scope**:
  - DB: Consultas con índice optimizado `(encounter_id, initiative DESC)`.
  - API: Endpoints `/turn/next` y `/turn/prev`.
  - UI: Barra superior de combate mostrando Ronda actual, combatiente activo destacado con iluminación/halo visual, y botones "Next Turn" (`Spacebar`) / "Previous Turn".
- **Definition of Done (DoD)**:
  - [ ] Algoritmo de ordenamiento decreciente con criterio de desempate implementado y testeado.
  - [ ] Al llegar al último combatiente, `/turn/next` incrementa `currentRound` y reinicia `activeTurnIndex` a 0.
  - [ ] `/turn/prev` en el índice 0 decrementa `currentRound` (mínimo 1) y posiciona el índice en el último combatiente.
  - [ ] Soporte para teclas rápidas (`Space` para siguiente turno).

### Slice 3: Combat Execution (HP Dials, Damage/Heal & Conditions)
- **Objetivo**: Control dinámico en tiempo real de daño, curación y aplicación de condiciones con alertas visuales para el GM.
- **Scope**:
  - DB: Tabla `combatant_conditions`.
  - API: Endpoints atómicos de `/damage`, `/heal` y gestión de condiciones.
  - UI: Micro-componentes de HP (input rápido de daño/curación con botones rápidos `+1, +5, -1, -5`), barra de vida proporcional con color dinámico (verde > 50%, amarillo > 20%, rojo <= 20%, gris = 0), y selector multi-tag de condiciones.
- **Definition of Done (DoD)**:
  - [ ] Operaciones de daño y curación son atómicas y actualizan `currentHp`.
  - [ ] Marcador visual automático de "Inconsciente/Derrotado" cuando `currentHp <= 0`.
  - [ ] Tags de condiciones editables con opción de remover en un clic.
  - [ ] Test de integración completo simulando un ciclo de 3 rondas de combate.
