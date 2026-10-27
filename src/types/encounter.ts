/**
 * TTRPG Combat & Initiative Tracker - Core Domain Types
 */

export type CombatantType = 'PLAYER' | 'NPC' | 'MONSTER';

/**
 * Standard Conditions in Spanish (Reglamento TTRPG / D&D 5e)
 */
export type StandardCondition =
  | 'Envenenado'
  | 'Ciego'
  | 'Asustado'
  | 'Inconsciente'
  | 'Paralizado'
  | 'Encantado'
  | 'Ensordecido'
  | 'Agarrado'
  | 'Incapacitado'
  | 'Invisible'
  | 'Petrificado'
  | 'Derribado'
  | 'Apresado'
  | 'Aturdido'
  | 'Agotamiento';

export type Condition = StandardCondition | string;

/**
 * Temporary Effect or Spell Buff/Debuff with round-based duration
 */
export interface TemporaryEffect {
  id: string;
  name: string;
  roundsRemaining: number;
}

export interface Combatant {
  id: string;
  name: string;
  type: CombatantType;
  initiative: number;
  armorClass: number;
  maxHp: number;
  currentHp: number;
  conditions: Condition[];
  temporaryEffects: TemporaryEffect[];
  notes: string;
}

export type EncounterStatus = 'PREPARATION' | 'ACTIVE' | 'COMPLETED';

export interface Encounter {
  encounterId: string;
  name: string;
  status: EncounterStatus;
  currentRound: number;
  activeTurnIndex: number;
  combatants: Combatant[];
}

/**
 * State Transition Action Contracts
 */
export type EncounterAction =
  | { type: 'ADD_COMBATANT'; payload: Combatant }
  | { type: 'REMOVE_COMBATANT'; payload: { combatantId: string } }
  | { type: 'UPDATE_COMBATANT'; payload: Partial<Combatant> & { id: string } }
  | { type: 'SET_INITIATIVE'; payload: { combatantId: string; initiative: number } }
  | { type: 'SORT_BY_INITIATIVE' }
  | { type: 'START_COMBAT' }
  | { type: 'NEXT_TURN' }
  | { type: 'PREVIOUS_TURN' }
  | { type: 'RESET_COMBAT' }
  | { type: 'APPLY_DAMAGE'; payload: { combatantId: string; amount: number } }
  | { type: 'APPLY_HEALING'; payload: { combatantId: string; amount: number } }
  | { type: 'TOGGLE_CONDITION'; payload: { combatantId: string; condition: Condition } }
  | { type: 'ADD_TEMPORARY_EFFECT'; payload: { combatantId: string; effect: Omit<TemporaryEffect, 'id'> } }
  | { type: 'DECREMENT_EFFECT_ROUND'; payload: { combatantId: string; effectId: string } }
  | { type: 'REMOVE_TEMPORARY_EFFECT'; payload: { combatantId: string; effectId: string } }
  | { type: 'RESET_ENCOUNTER' };

/**
 * 3D Physics Dice Roller Types
 */
export type PolyhedralDiceType = 4 | 6 | 8 | 10 | 12 | 20 | 100;

export interface SingleDieResult {
  id: string;
  diceType: PolyhedralDiceType;
  value: number;
  isCrit20?: boolean;
  isCrit1?: boolean;
}

export interface DiceRollRequest {
  dice: { type: PolyhedralDiceType; count: number }[];
  modifier?: number;
  title?: string;
  targetCombatantId?: string | null;
  targetCombatantName?: string | null;
  rollMode?: 'NORMAL' | 'ADVANTAGE' | 'DISADVANTAGE';
}

export interface DiceRollResult {
  request: DiceRollRequest;
  diceResults: SingleDieResult[];
  modifier: number;
  total: number;
  chosenValue?: number; // In case of advantage/disadvantage
  isCriticalHit: boolean;
  isCriticalMiss: boolean;
  timestamp: number;
}

