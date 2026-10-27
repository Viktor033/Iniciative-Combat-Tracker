import React, { useState } from 'react';
import { Combatant, Condition, TemporaryEffect } from '../types/encounter';

export interface CombatantCardProps {
  combatant: Combatant;
  isCurrentTurn: boolean;
  onHpDelta: (id: string, delta: number) => void;
  onSetDirectHp: (id: string, hp: number) => void;
  onToggleCondition: (id: string, condition: Condition) => void;
  onDelete: (id: string) => void;
  onOpenDiceRoller?: (combatant: Combatant) => void;
  onManualInitiativeChange?: (id: string, value: string | number) => void;
  onQuickAutoRoll?: (combatant: Combatant) => void;
  onAddTemporaryEffect?: (combatantId: string, name: string, rounds: number) => void;
  onDecrementEffectRound?: (combatantId: string, effectId: string) => void;
  onRemoveTemporaryEffect?: (combatantId: string, effectId: string) => void;
}

const SPANISH_CONDITIONS: string[] = [
  'Envenenado', 'Ciego', 'Asustado', 'Inconsciente', 'Paralizado',
  'Encantado', 'Ensordecido', 'Agarrado', 'Incapacitado', 'Invisible',
  'Petrificado', 'Derribado', 'Apresado', 'Aturdido', 'Agotamiento'
];

export const CombatantCard: React.FC<CombatantCardProps> = ({
  combatant,
  isCurrentTurn,
  onHpDelta,
  onSetDirectHp,
  onToggleCondition,
  onDelete,
  onOpenDiceRoller,
  onManualInitiativeChange,
  onQuickAutoRoll,
  onAddTemporaryEffect,
  onDecrementEffectRound,
  onRemoveTemporaryEffect
}) => {
  const [newEffectName, setNewEffectName] = useState('');
  const [newEffectRounds, setNewEffectRounds] = useState(3);
  const [isAddingEffect, setIsAddingEffect] = useState(false);

  const isDefeated = combatant.currentHp <= 0;
  const hpPercentage = Math.round((combatant.currentHp / combatant.maxHp) * 100);
  const activeEffects = combatant.temporaryEffects || [];

  const typeConfig = {
    PLAYER: {
      badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      border: 'border-slate-800 hover:border-emerald-500/40',
      label: 'Jugador'
    },
    NPC: {
      badge: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      border: 'border-slate-800 hover:border-amber-500/40',
      label: 'PNJ'
    },
    MONSTER: {
      badge: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
      border: 'border-slate-800 hover:border-rose-500/40',
      label: 'Monstruo'
    }
  }[combatant.type];

  const hpBarColor = hpPercentage > 50 
    ? 'bg-emerald-500' 
    : hpPercentage > 20 
    ? 'bg-amber-500' 
    : hpPercentage > 0 
    ? 'bg-rose-500' 
    : 'bg-slate-600';

  const handleCreateEffect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEffectName.trim() || !onAddTemporaryEffect) return;
    onAddTemporaryEffect(combatant.id, newEffectName.trim(), Math.max(1, Number(newEffectRounds)));
    setNewEffectName('');
    setNewEffectRounds(3);
    setIsAddingEffect(false);
  };

  return (
    <div
      id={`combatant-card-${combatant.id}`}
      className={`relative rounded-2xl transition-all duration-200 border p-4 sm:p-5 ${
        isCurrentTurn 
          ? 'ring-2 ring-emerald-500 shadow-lg shadow-emerald-500/20 bg-slate-900 border-emerald-500/80 scale-[1.01]' 
          : isDefeated
          ? 'bg-slate-950/70 border-slate-850 opacity-60'
          : `bg-slate-900/90 ${typeConfig.border} shadow-md`
      }`}
    >
      {/* Insignia de Turno Activo y Temporizador */}
      {isCurrentTurn && (
        <div className="absolute -top-3 left-6 flex items-center gap-2 z-10">
          <div className="px-3 py-0.5 bg-emerald-500 text-slate-950 text-[11px] font-extrabold uppercase tracking-wider rounded-full shadow-md flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-ping" />
            Turno Activo
          </div>
          {activeEffects.length > 0 && (
            <div className="px-2.5 py-0.5 bg-cyan-950 text-cyan-300 border border-cyan-500/80 text-[11px] font-bold rounded-full shadow-lg flex items-center gap-1.5 backdrop-blur-md animate-pulse">
              <span>⏱️</span>
              <span>{activeEffects.length} {activeEffects.length === 1 ? 'temporizador activo' : 'temporizadores activos'}</span>
            </div>
          )}
        </div>
      )}

      {/* Fila Principal: Iniciativa, Datos, HP Controls, Acciones */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Izquierda: Iniciativa, Nombre, Tipo, CA y Temporizadores */}
        <div className="flex items-start sm:items-center gap-4 flex-1">
          
          {/* Bloque de Iniciativa: Entrada Manual de Mesa y Botones de Tirada */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <div className="flex flex-col items-center justify-center w-16 h-16 rounded-xl bg-slate-950/90 border border-amber-500/30 hover:border-amber-400 shadow-inner relative p-1 transition-colors">
              <label htmlFor={`input-inic-${combatant.id}`} className="text-[9px] text-amber-300/90 font-mono font-bold uppercase leading-none mb-0.5">
                Inic.
              </label>
              <input
                id={`input-inic-${combatant.id}`}
                type="number"
                min="0"
                max="99"
                value={combatant.initiative}
                onChange={(e) => onManualInitiativeChange && onManualInitiativeChange(combatant.id, e.target.value)}
                title="Ingresar valor de dado físico de la mesa (se reordena automáticamente de mayor a menor)"
                className="w-12 h-7 text-center font-mono text-lg font-extrabold text-amber-200 bg-slate-900 border border-slate-700 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 rounded-lg outline-none tabular-nums transition"
              />
              <span className="text-[8px] text-slate-500 font-mono">mesa</span>
            </div>

            {/* Acciones de Dado: Auto-Roll rápido (PNJ/Monstruos) y Dado 3D */}
            <div className="flex flex-col gap-1">
              {onQuickAutoRoll && (
                <button
                  id={`btn-autoroll-${combatant.id}`}
                  type="button"
                  onClick={() => onQuickAutoRoll(combatant)}
                  title="Auto-generar tirada d20 rápida y reordenar turno"
                  className="px-2 py-1 bg-amber-600/20 hover:bg-amber-600/40 text-amber-300 border border-amber-500/40 rounded-lg text-[10px] font-semibold flex items-center gap-1 shadow-sm transition active:scale-95 cursor-pointer"
                >
                  <span>⚡</span>
                  <span className="hidden sm:inline">Auto</span>
                </button>
              )}
              {onOpenDiceRoller && (
                <button
                  id={`btn-dice3d-${combatant.id}`}
                  type="button"
                  onClick={() => onOpenDiceRoller(combatant)}
                  title="Lanzar dado polihédrico 3D con físicas en pantalla completa"
                  className="px-2 py-1 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 rounded-lg text-[10px] font-semibold flex items-center gap-1 shadow-sm transition active:scale-95 cursor-pointer"
                >
                  <span>🎲</span>
                  <span className="hidden sm:inline">3D</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className={`text-base sm:text-lg font-bold truncate ${isDefeated ? 'line-through text-slate-500' : 'text-white'}`}>
                {combatant.name}
              </h3>
              <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md border ${typeConfig.badge}`}>
                {typeConfig.label}
              </span>

              {/* Insignia Automática Inconsciente cuando Vida === 0 */}
              {isDefeated && (
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-md bg-rose-950 text-rose-300 border border-rose-700 animate-pulse flex items-center gap-1">
                  <span>💀</span> Inconsciente
                </span>
              )}

              {/* Indicador visual / Temporizador de Efectos Activos en cabecera */}
              {activeEffects.length > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-cyan-950/80 text-cyan-300 border border-cyan-700/60 flex items-center gap-1 shadow-sm">
                  <span>⏳</span> {activeEffects.length} {activeEffects.length === 1 ? 'efecto activo' : 'efectos activos'}
                </span>
              )}

              {/* Botón rápido "Tirar d20" */}
              {onOpenDiceRoller && (
                <button
                  onClick={() => onOpenDiceRoller(combatant)}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-indigo-950/70 hover:bg-indigo-900 border border-indigo-700/50 text-indigo-300 transition-all flex items-center gap-1"
                >
                  <span>🎲 Tirar d20</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <strong>Clase de Armadura (CA):</strong> <span className="font-mono text-slate-200">{combatant.armorClass}</span>
              </span>
              {combatant.notes && (
                <span className="text-slate-400 truncate max-w-sm" title={combatant.notes}>
                  📝 {combatant.notes}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Centro: Controles de Vida / HP con botones ampliados (+/-10, +/-5, +/-1) */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
          
          {/* Barra de Vida e Input Numérico */}
          <div className="w-full sm:w-40">
            <div className="flex justify-between items-baseline mb-1">
              <span className="text-xs text-slate-400 font-medium">Vida / HP</span>
              <div className="flex items-center gap-1 font-mono text-sm">
                <input
                  type="number"
                  value={combatant.currentHp}
                  onChange={(e) => onSetDirectHp(combatant.id, parseInt(e.target.value, 10) || 0)}
                  className="w-12 text-right bg-slate-900 border border-slate-700 rounded px-1 text-slate-100 font-bold focus:ring-1 focus:ring-emerald-500"
                />
                <span className="text-slate-500">/</span>
                <span className="text-slate-400">{combatant.maxHp}</span>
              </div>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-300 ${hpBarColor}`}
                style={{ width: `${Math.max(0, Math.min(100, hpPercentage))}%` }}
              />
            </div>
          </div>

          {/* Botones de Modificación Rápida de HP: -10, -5, -1 | +1, +5, +10 */}
          <div className="flex items-center gap-1">
            {/* Daño (Paleta Roja) */}
            <div className="flex items-center gap-1 border-r border-slate-800 pr-1.5">
              <button
                onClick={() => onHpDelta(combatant.id, -10)}
                title="Restar 10 puntos de vida (Daño mayor)"
                className="min-w-[36px] min-h-[36px] px-2 py-1 bg-slate-900/90 hover:bg-rose-950/90 hover:text-rose-300 hover:border-rose-600 active:scale-95 text-rose-300/90 font-mono font-bold text-xs rounded-lg border border-slate-700/80 transition-all flex items-center justify-center shadow-sm"
              >
                -10
              </button>
              <button
                onClick={() => onHpDelta(combatant.id, -5)}
                title="Restar 5 puntos de vida"
                className="min-w-[36px] min-h-[36px] px-2 py-1 bg-slate-900/90 hover:bg-rose-950/90 hover:text-rose-300 hover:border-rose-600 active:scale-95 text-rose-300/90 font-mono font-bold text-xs rounded-lg border border-slate-700/80 transition-all flex items-center justify-center shadow-sm"
              >
                -5
              </button>
              <button
                onClick={() => onHpDelta(combatant.id, -1)}
                title="Restar 1 punto de vida"
                className="min-w-[36px] min-h-[36px] px-2 py-1 bg-slate-900/90 hover:bg-rose-950/90 hover:text-rose-300 hover:border-rose-600 active:scale-95 text-rose-300/90 font-mono font-bold text-xs rounded-lg border border-slate-700/80 transition-all flex items-center justify-center shadow-sm"
              >
                -1
              </button>
            </div>

            {/* Curación (Paleta Esmeralda) */}
            <div className="flex items-center gap-1 pl-0.5">
              <button
                onClick={() => onHpDelta(combatant.id, 1)}
                title="Curar 1 punto de vida"
                className="min-w-[36px] min-h-[36px] px-2 py-1 bg-slate-900/90 hover:bg-emerald-950/90 hover:text-emerald-300 hover:border-emerald-600 active:scale-95 text-emerald-300/90 font-mono font-bold text-xs rounded-lg border border-slate-700/80 transition-all flex items-center justify-center shadow-sm"
              >
                +1
              </button>
              <button
                onClick={() => onHpDelta(combatant.id, 5)}
                title="Curar 5 puntos de vida"
                className="min-w-[36px] min-h-[36px] px-2 py-1 bg-slate-900/90 hover:bg-emerald-950/90 hover:text-emerald-300 hover:border-emerald-600 active:scale-95 text-emerald-300/90 font-mono font-bold text-xs rounded-lg border border-slate-700/80 transition-all flex items-center justify-center shadow-sm"
              >
                +5
              </button>
              <button
                onClick={() => onHpDelta(combatant.id, 10)}
                title="Curar 10 puntos de vida (Curación mayor)"
                className="min-w-[36px] min-h-[36px] px-2 py-1 bg-slate-900/90 hover:bg-emerald-950/90 hover:text-emerald-300 hover:border-emerald-600 active:scale-95 text-emerald-300/90 font-mono font-bold text-xs rounded-lg border border-slate-700/80 transition-all flex items-center justify-center shadow-sm"
              >
                +10
              </button>
            </div>
          </div>
        </div>

        {/* Derecha: Eliminar */}
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => onDelete(combatant.id)}
            title="Eliminar participante del combate"
            className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Fila 1 de Estados: Condiciones Tradicionales TTRPG */}
      <div className="mt-3.5 pt-3 border-t border-slate-800/60 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] text-slate-500 font-medium mr-1">Estados:</span>
        {SPANISH_CONDITIONS.map(cond => {
          const isActive = combatant.conditions.includes(cond);
          return (
            <button
              key={cond}
              onClick={() => onToggleCondition(combatant.id, cond)}
              className={`text-[11px] px-2 py-0.5 rounded-full border transition-all ${
                isActive 
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-medium shadow-sm'
                  : 'bg-slate-950/60 text-slate-500 border-slate-800 hover:border-slate-700 hover:text-slate-300'
              }`}
            >
              {cond}
            </button>
          );
        })}
      </div>

      {/* Fila 2 Dedicada: Efectos Temporales y Temporizadores de Conjuros */}
      <div className="mt-2.5 pt-2.5 border-t border-slate-800/40 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-cyan-400 font-medium flex items-center gap-1 mr-1">
            <span>⏱️</span> Efectos Temporales:
          </span>

          {activeEffects.length === 0 && !isAddingEffect && (
            <span className="text-[11px] text-slate-500 italic">Sin efectos activos</span>
          )}

          {activeEffects.map(effect => {
            const isExpiring = effect.roundsRemaining <= 1;
            return (
              <div
                key={effect.id}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium transition-all shadow-sm ${
                  isExpiring
                    ? 'bg-amber-950/60 text-amber-300 border-amber-600/70 animate-pulse'
                    : 'bg-cyan-950/50 text-cyan-200 border-cyan-700/60'
                }`}
              >
                <span>{effect.name}</span>
                <span className="font-mono px-1.5 py-0.2 rounded bg-slate-900 border border-slate-700/60 text-[10px] text-slate-300">
                  {effect.roundsRemaining} {effect.roundsRemaining === 1 ? 'ronda' : 'rondas'}
                </span>

                {/* Botón Decrementar 1 Ronda */}
                {onDecrementEffectRound && (
                  <button
                    onClick={() => onDecrementEffectRound(combatant.id, effect.id)}
                    title="Avanzar 1 ronda de duración (-1)"
                    className="p-0.5 hover:bg-cyan-800/50 text-cyan-400 hover:text-cyan-200 rounded text-[10px]"
                  >
                    -1R
                  </button>
                )}

                {/* Botón Eliminar Efecto */}
                {onRemoveTemporaryEffect && (
                  <button
                    onClick={() => onRemoveTemporaryEffect(combatant.id, effect.id)}
                    title="Disipar o eliminar efecto"
                    className="p-0.5 hover:bg-rose-950/70 text-slate-400 hover:text-rose-400 rounded text-[10px]"
                  >
                    ✕
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Control Rápido para Añadir Nuevo Efecto / Conjuro */}
        <div className="flex items-center gap-1.5">
          {isAddingEffect ? (
            <form onSubmit={handleCreateEffect} className="flex items-center gap-1.5 animate-fade-in">
              <input
                type="text"
                required
                autoFocus
                placeholder="ej. Bendición, Furia..."
                value={newEffectName}
                onChange={e => setNewEffectName(e.target.value)}
                className="h-7 px-2 bg-slate-950 border border-slate-700 rounded-md text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 w-36"
              />
              <input
                type="number"
                min="1"
                max="99"
                title="Rondas de duración"
                value={newEffectRounds}
                onChange={e => setNewEffectRounds(Number(e.target.value))}
                className="h-7 w-12 px-1 bg-slate-950 border border-slate-700 rounded-md text-xs font-mono text-center text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />
              <span className="text-[10px] text-slate-400">R</span>
              <button
                type="submit"
                className="h-7 px-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-md shadow-sm transition"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => setIsAddingEffect(false)}
                className="h-7 px-1.5 text-slate-400 hover:text-slate-200 text-xs rounded-md"
              >
                ✕
              </button>
            </form>
          ) : (
            <button
              onClick={() => setIsAddingEffect(true)}
              className="text-[11px] px-2 py-0.5 bg-slate-950 hover:bg-cyan-950/70 border border-slate-800 hover:border-cyan-600/60 text-slate-400 hover:text-cyan-300 rounded-md transition-all flex items-center gap-1"
            >
              <span>+ Nuevo Efecto</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
