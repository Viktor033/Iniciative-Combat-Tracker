import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Combatant, Condition } from '../types/encounter';
import { EncounterHeader } from './EncounterHeader';
import { CombatantCard } from './CombatantCard';
import { AddCombatantModal } from './AddCombatantModal';
import { DiceRollerModal } from './DiceRollerModal';
import { Fullscreen3DDiceOverlay } from './Fullscreen3DDiceOverlay';
import { QuickDiceBar } from './QuickDiceBar';
import { Toast } from './Toast';
import { LoginMonsterIntroView } from './LoginMonsterIntroView';
import { DiceRollRequest } from '../types/encounter';

const INITIAL_COMBATANTS: Combatant[] = [
  {
    id: '1',
    name: 'Sir Jonathan (Paladín)',
    type: 'PLAYER',
    initiative: 19,
    armorClass: 18,
    maxHp: 38,
    currentHp: 34,
    conditions: [],
    temporaryEffects: [
      { id: 'eff-1', name: 'Escudo de Fe', roundsRemaining: 10 },
      { id: 'eff-2', name: 'Bendición', roundsRemaining: 3 }
    ],
    notes: 'Aura de Protección +3, Espacios de Castigo: 3/4'
  },
  {
    id: '2',
    name: 'Elira Moonwhisper (Maga)',
    type: 'PLAYER',
    initiative: 16,
    armorClass: 13,
    maxHp: 24,
    currentHp: 18,
    conditions: ['Concentración'],
    temporaryEffects: [
      { id: 'eff-3', name: 'Armadura de Mago', roundsRemaining: 8 }
    ],
    notes: 'Manteniendo Hechizo: Telaraña CD 15'
  },
  {
    id: '3',
    name: 'Capitán Vane (Aliado)',
    type: 'NPC',
    initiative: 14,
    armorClass: 15,
    maxHp: 28,
    currentHp: 28,
    conditions: [],
    temporaryEffects: [],
    notes: 'Ballesta pesada cargada'
  },
  {
    id: '4',
    name: 'Jefe Trasgo Grumnok',
    type: 'MONSTER',
    initiative: 12,
    armorClass: 16,
    maxHp: 42,
    currentHp: 29,
    conditions: ['Derribado'],
    temporaryEffects: [
      { id: 'eff-4', name: 'Veneno', roundsRemaining: 2 }
    ],
    notes: 'Multiataque (2 ataques de cimitarra +5)'
  },
  {
    id: '5',
    name: 'Lobo Huargo Feral',
    type: 'MONSTER',
    initiative: 9,
    armorClass: 13,
    maxHp: 18,
    currentHp: 0,
    conditions: ['Inconsciente'],
    temporaryEffects: [],
    notes: 'Tácticas de manada, derribo con mordisco'
  }
];

export const CombatTrackerApp: React.FC = () => {
  const [viewState, setViewState] = useState<'login' | 'tracker'>('login');
  const [currentUser, setCurrentUser] = useState<{ role: string; name: string; avatar: string } | null>(null);
  const [round, setRound] = useState<number>(1);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [combatants, setCombatants] = useState<Combatant[]>(() => {
    const saved = localStorage.getItem('ttrpg_combat_roster_effects_es');
    return saved ? JSON.parse(saved) : INITIAL_COMBATANTS;
  });
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [hideDefeated, setHideDefeated] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'warning' | 'info' | 'error' } | null>(null);

  const [diceModalState, setDiceModalState] = useState<{
    isOpen: boolean;
    diceType: number;
    modifier: number;
    targetCombatantId: string | null;
    title: string;
  }>({
    isOpen: false,
    diceType: 20,
    modifier: 0,
    targetCombatantId: null,
    title: 'Lanzador de Dados TTRPG'
  });

  useEffect(() => {
    localStorage.setItem('ttrpg_combat_roster_effects_es', JSON.stringify(combatants));
  }, [combatants]);

  const showToast = useCallback((message: string, type: 'success' | 'warning' | 'info' | 'error' = 'info') => {
    setToast({ message, type });
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleNextTurn = useCallback(() => {
    if (combatants.length === 0) return;
    const nextIndex = activeIndex + 1;
    if (nextIndex >= combatants.length) {
      setRound(r => r + 1);
      setActiveIndex(0);
      showToast(`¡Ronda ${round + 1} comenzada!`, 'success');
    } else {
      setActiveIndex(nextIndex);
    }
  }, [activeIndex, combatants.length, round, showToast]);

  const handlePrevTurn = useCallback(() => {
    if (combatants.length === 0) return;
    if (activeIndex === 0) {
      if (round > 1) {
        setRound(r => r - 1);
        setActiveIndex(combatants.length - 1);
      }
    } else {
      setActiveIndex(i => i - 1);
    }
  }, [activeIndex, combatants.length, round]);

  const handleSortInitiative = useCallback(() => {
    const sorted = [...combatants].sort((a, b) => {
      if (b.initiative !== a.initiative) return b.initiative - a.initiative;
      const priority: Record<string, number> = { PLAYER: 0, NPC: 1, MONSTER: 2 };
      if (priority[a.type] !== priority[b.type]) return priority[a.type] - priority[b.type];
      return a.name.localeCompare(b.name);
    });
    setCombatants(sorted);
    setActiveIndex(0);
    showToast('Iniciativa ordenada de mayor a menor', 'info');
  }, [combatants, showToast]);

  const handleResetCombat = useCallback(() => {
    setRound(1);
    setActiveIndex(0);
    showToast('Combate reiniciado a Ronda 1', 'warning');
  }, [showToast]);

  const [fullscreenRoll, setFullscreenRoll] = useState<DiceRollRequest | null>(null);

  const handleThrow3DDice = useCallback((request: DiceRollRequest) => {
    setFullscreenRoll(request);
  }, []);

  const openDiceRoller = useCallback((diceType: number = 20, targetCombatant?: Combatant) => {
    handleThrow3DDice({
      dice: [{ type: diceType as any, count: 1 }],
      modifier: 0,
      targetCombatantId: targetCombatant ? targetCombatant.id : null,
      targetCombatantName: targetCombatant ? targetCombatant.name : null,
      title: targetCombatant ? `Iniciativa: ${targetCombatant.name}` : `Tirada de d${diceType}`
    });
  }, [handleThrow3DDice]);

  const handleApplyInitiative = (combatantId: string, total: number) => {
    setCombatants(prev => {
      const updated = prev.map(c => {
        if (c.id !== combatantId) return c;
        return { ...c, initiative: total };
      });
      return [...updated].sort((a, b) => {
        if (b.initiative !== a.initiative) return b.initiative - a.initiative;
        const priority: Record<string, number> = { PLAYER: 0, NPC: 1, MONSTER: 2 };
        if (priority[a.type] !== priority[b.type]) return priority[a.type] - priority[b.type];
        return a.name.localeCompare(b.name);
      });
    });
    showToast(`Iniciativa actualizada a ${total} y reordenada`, 'success');
    setDiceModalState(prev => ({ ...prev, isOpen: false }));
    setFullscreenRoll(null);
  };

  const handleManualInitiativeChange = useCallback((id: string, value: string | number) => {
    const val = typeof value === 'number' ? value : parseInt(value, 10);
    if (isNaN(val)) return;
    setCombatants(prev => {
      const updated = prev.map(c => c.id === id ? { ...c, initiative: Math.max(0, val) } : c);
      return [...updated].sort((a, b) => {
        if (b.initiative !== a.initiative) return b.initiative - a.initiative;
        const priority: Record<string, number> = { PLAYER: 0, NPC: 1, MONSTER: 2 };
        if (priority[a.type] !== priority[b.type]) return priority[a.type] - priority[b.type];
        return a.name.localeCompare(b.name);
      });
    });
    showToast('Iniciativa actualizada y reordenada de mayor a menor', 'info');
  }, [showToast]);

  const handleQuickAutoRoll = useCallback((combatant: Combatant) => {
    const roll = Math.floor(Math.random() * 20) + 1;
    setCombatants(prev => {
      const updated = prev.map(c => c.id === combatant.id ? { ...c, initiative: roll } : c);
      return [...updated].sort((a, b) => {
        if (b.initiative !== a.initiative) return b.initiative - a.initiative;
        const priority: Record<string, number> = { PLAYER: 0, NPC: 1, MONSTER: 2 };
        if (priority[a.type] !== priority[b.type]) return priority[a.type] - priority[b.type];
        return a.name.localeCompare(b.name);
      });
    });
    showToast(`🎲 ${combatant.name}: Tirada d20 = ${roll} (Reordenado)`, 'success');
  }, [showToast]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (activeEl && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl.tagName)) {
        if (e.key === 'Escape') {
          (activeEl as HTMLElement).blur();
          setIsAddModalOpen(false);
          setDiceModalState(prev => ({ ...prev, isOpen: false }));
        }
        return;
      }

      if (e.code === 'Space' || e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        handleNextTurn();
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        handleSortInitiative();
      } else if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setIsAddModalOpen(true);
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        openDiceRoller(20);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleResetCombat();
      } else if (e.key === 'Escape') {
        setIsAddModalOpen(false);
        setDiceModalState(prev => ({ ...prev, isOpen: false }));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNextTurn, handleSortInitiative, handleResetCombat, openDiceRoller]);

  const handleHpDelta = (id: string, delta: number) => {
    setCombatants(prev => prev.map(c => {
      if (c.id !== id) return c;
      const newHp = Math.min(c.maxHp, Math.max(0, c.currentHp + delta));
      let updatedConditions = [...c.conditions];
      if (newHp === 0 && !updatedConditions.includes('Inconsciente')) {
        updatedConditions.push('Inconsciente');
      } else if (newHp > 0 && c.currentHp === 0) {
        updatedConditions = updatedConditions.filter(cond => cond !== 'Inconsciente');
      }
      return { ...c, currentHp: newHp, conditions: updatedConditions };
    }));
  };

  const handleSetDirectHp = (id: string, hp: number) => {
    setCombatants(prev => prev.map(c => {
      if (c.id !== id) return c;
      const clamped = Math.min(c.maxHp, Math.max(0, hp));
      let updatedConditions = [...c.conditions];
      if (clamped === 0 && !updatedConditions.includes('Inconsciente')) {
        updatedConditions.push('Inconsciente');
      } else if (clamped > 0 && c.currentHp === 0) {
        updatedConditions = updatedConditions.filter(cond => cond !== 'Inconsciente');
      }
      return { ...c, currentHp: clamped, conditions: updatedConditions };
    }));
  };

  const handleToggleCondition = (id: string, condition: Condition) => {
    setCombatants(prev => prev.map(c => {
      if (c.id !== id) return c;
      const has = c.conditions.includes(condition);
      const conditions = has 
        ? c.conditions.filter(item => item !== condition)
        : [...c.conditions, condition];
      return { ...c, conditions };
    }));
  };

  // Manejo de Efectos Temporales
  const handleAddTemporaryEffect = (combatantId: string, name: string, rounds: number) => {
    const newEffect = {
      id: `eff-${Date.now()}`,
      name,
      roundsRemaining: rounds
    };
    setCombatants(prev => prev.map(c => {
      if (c.id !== combatantId) return c;
      return {
        ...c,
        temporaryEffects: [...(c.temporaryEffects || []), newEffect]
      };
    }));
    showToast(`Efecto "${name}" añadido (${rounds} rondas)`, 'info');
  };

  const handleDecrementEffectRound = (combatantId: string, effectId: string) => {
    setCombatants(prev => prev.map(c => {
      if (c.id !== combatantId) return c;
      let expiredName = '';
      const updated = (c.temporaryEffects || []).map(eff => {
        if (eff.id === effectId) {
          const nextRounds = eff.roundsRemaining - 1;
          if (nextRounds <= 0) expiredName = eff.name;
          return { ...eff, roundsRemaining: nextRounds };
        }
        return eff;
      }).filter(eff => eff.roundsRemaining > 0);

      if (expiredName) {
        showToast(`¡El efecto "${expiredName}" ha expirado!`, 'warning');
      }

      return { ...c, temporaryEffects: updated };
    }));
  };

  const handleRemoveTemporaryEffect = (combatantId: string, effectId: string) => {
    setCombatants(prev => prev.map(c => {
      if (c.id !== combatantId) return c;
      return {
        ...c,
        temporaryEffects: (c.temporaryEffects || []).filter(eff => eff.id !== effectId)
      };
    }));
    showToast('Efecto temporal disipado', 'info');
  };

  const handleDeleteCombatant = (id: string) => {
    setCombatants(prev => {
      const filtered = prev.filter(c => c.id !== id);
      if (activeIndex >= filtered.length && filtered.length > 0) {
        setActiveIndex(filtered.length - 1);
      }
      return filtered;
    });
    showToast('Participante eliminado del combate', 'warning');
  };

  const handleAddCombatant = (newCombatant: Omit<Combatant, 'id' | 'currentHp' | 'conditions' | 'temporaryEffects'>) => {
    const added: Combatant = {
      ...newCombatant,
      id: Date.now().toString(),
      currentHp: newCombatant.maxHp,
      conditions: [],
      temporaryEffects: []
    };
    setCombatants(prev => [...prev, added]);
    setIsAddModalOpen(false);
    showToast(`${added.name} agregado al combate`, 'success');
  };

  const handleSelectRole = (roleType: 'DM' | 'PLAYER', userName: string) => {
    setCurrentUser({
      role: roleType,
      name: userName,
      avatar: roleType === 'DM' ? '👑' : '⚔️'
    });
    setViewState('tracker');
    showToast(`¡Bienvenido, ${userName}! Has ingresado al combate.`, 'success');
  };

  const handleAuthClick = () => {
    if (currentUser) {
      setCurrentUser(null);
      setViewState('login');
      showToast('Has cerrado la sesión correctamente.', 'info');
    } else {
      setViewState('login');
    }
  };

  const handleTriggerMonsterIntro = () => {
    setViewState('login');
  };

  const filteredCombatants = useMemo(() => {
    return combatants.filter(c => {
      if (hideDefeated && c.currentHp <= 0) return false;
      if (filterType === 'ALL') return true;
      return c.type === filterType;
    });
  }, [combatants, filterType, hideDefeated]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans relative">
      {/* Vista de Login con Animación de Monstruo */}
      {viewState === 'login' && (
        <LoginMonsterIntroView
          onSelectRole={handleSelectRole}
          onSkip={() => setViewState('tracker')}
          currentUser={currentUser}
        />
      )}

      <EncounterHeader
        round={round}
        totalCombatants={filteredCombatants.length}
        filterType={filterType}
        hideDefeated={hideDefeated}
        currentUser={currentUser}
        onAuthClick={handleAuthClick}
        onTriggerMonsterIntro={handleTriggerMonsterIntro}
        onFilterChange={setFilterType}
        onHideDefeatedToggle={setHideDefeated}
        onNextTurn={handleNextTurn}
        onPrevTurn={handlePrevTurn}
        onSortInitiative={handleSortInitiative}
        onResetCombat={handleResetCombat}
        onOpenDiceRoller={() => openDiceRoller(20)}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        isPrevDisabled={round === 1 && activeIndex === 0}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-3.5">
          {filteredCombatants.map(combatant => (
            <CombatantCard
              key={combatant.id}
              combatant={combatant}
              isCurrentTurn={combatants[activeIndex]?.id === combatant.id}
              onHpDelta={handleHpDelta}
              onSetDirectHp={handleSetDirectHp}
              onToggleCondition={handleToggleCondition}
              onDelete={handleDeleteCombatant}
              onOpenDiceRoller={openDiceRoller}
              onManualInitiativeChange={handleManualInitiativeChange}
              onQuickAutoRoll={handleQuickAutoRoll}
              onAddTemporaryEffect={handleAddTemporaryEffect}
              onDecrementEffectRound={handleDecrementEffectRound}
              onRemoveTemporaryEffect={handleRemoveTemporaryEffect}
            />
          ))}
        </div>
      </main>

      {/* Modal Lanzador de Dados */}
      {diceModalState.isOpen && (
        <DiceRollerModal
          initialDiceType={diceModalState.diceType}
          initialModifier={diceModalState.modifier}
          targetCombatantId={diceModalState.targetCombatantId}
          title={diceModalState.title}
          onClose={() => setDiceModalState(prev => ({ ...prev, isOpen: false }))}
          onApplyInitiative={handleApplyInitiative}
        />
      )}

      {/* Modal Agregar Participante */}
      {isAddModalOpen && (
        <AddCombatantModal
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddCombatant}
        />
      )}

      {/* Capa de Dados 3D en Pantalla Completa (Física y Banner) */}
      <Fullscreen3DDiceOverlay
        currentRollRequest={fullscreenRoll}
        onApplyInitiative={handleApplyInitiative}
        onClearRoll={() => setFullscreenRoll(null)}
        onReThrow={() => {
          if (fullscreenRoll) {
            setFullscreenRoll({ ...fullscreenRoll });
          }
        }}
      />

      {/* Barra Flotante Rápida de Dados (Estilo Nivel20 / Dice-Box) */}
      <QuickDiceBar onThrowDice={handleThrow3DDice} />

      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
};
