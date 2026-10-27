import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Dice3DPhysicsEngine,
  SingleDieSpec
} from '../lib/dicePhysicsEngine';
import { DiceRollRequest, DiceRollResult, SingleDieResult } from '../types/encounter';

export interface Fullscreen3DDiceOverlayProps {
  currentRollRequest: DiceRollRequest | null;
  onApplyInitiative?: (combatantId: string, total: number) => void;
  onClearRoll: () => void;
  onReThrow?: () => void;
}

export const Fullscreen3DDiceOverlay: React.FC<Fullscreen3DDiceOverlayProps> = ({
  currentRollRequest,
  onApplyInitiative,
  onClearRoll,
  onReThrow
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<Dice3DPhysicsEngine | null>(null);
  const [rollResult, setRollResult] = useState<DiceRollResult | null>(null);
  const [isSettled, setIsSettled] = useState<boolean>(false);
  const autoClearTimerRef = useRef<any>(null);

  // Initialize 3D Engine
  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new Dice3DPhysicsEngine(canvasRef.current, {
      onAllSettled: () => {
        setIsSettled(true);
      }
    });
    engineRef.current = engine;

    return () => {
      engine.destroy();
      if (autoClearTimerRef.current) {
        clearTimeout(autoClearTimerRef.current);
      }
    };
  }, []);

  // Execute Throw when currentRollRequest changes
  const executeThrow = useCallback((request: DiceRollRequest) => {
    if (!engineRef.current) return;

    setIsSettled(false);
    setRollResult(null);
    if (autoClearTimerRef.current) {
      clearTimeout(autoClearTimerRef.current);
    }

    // Generate random values for each requested die
    const diceSpecs: SingleDieSpec[] = [];
    const singleResults: SingleDieResult[] = [];

    request.dice.forEach((group) => {
      for (let i = 0; i < group.count; i++) {
        let rolled = Math.floor(Math.random() * group.type) + 1;
        if (group.type === 100) {
          rolled = Math.floor(Math.random() * 10) * 10;
        }

        const dieId = `die-${Date.now()}-${group.type}-${i}`;
        const isCrit20 = group.type === 20 && rolled === 20;
        const isCrit1 = group.type === 20 && rolled === 1;

        diceSpecs.push({
          id: dieId,
          diceType: group.type,
          targetValue: rolled
        });

        singleResults.push({
          id: dieId,
          diceType: group.type,
          value: rolled,
          isCrit20,
          isCrit1
        });
      }
    });

    // Calculate total
    const mod = request.modifier || 0;
    let total = 0;

    if (request.rollMode === 'ADVANTAGE' && singleResults.length >= 2) {
      const highest = Math.max(...singleResults.map(r => r.value));
      total = highest + mod;
    } else if (request.rollMode === 'DISADVANTAGE' && singleResults.length >= 2) {
      const lowest = Math.min(...singleResults.map(r => r.value));
      total = lowest + mod;
    } else {
      const sumDice = singleResults.reduce((acc, curr) => acc + curr.value, 0);
      total = sumDice + mod;
    }

    const isCriticalHit = singleResults.some(r => r.diceType === 20 && r.value === 20);
    const isCriticalMiss = singleResults.some(r => r.diceType === 20 && r.value === 1);

    const result: DiceRollResult = {
      request,
      diceResults: singleResults,
      modifier: mod,
      total,
      isCriticalHit,
      isCriticalMiss,
      timestamp: Date.now()
    };

    setRollResult(result);
    engineRef.current.throwDice(diceSpecs);
  }, []);

  useEffect(() => {
    if (currentRollRequest) {
      executeThrow(currentRollRequest);
    } else {
      if (engineRef.current) {
        engineRef.current.clear();
      }
      setIsSettled(false);
      setRollResult(null);
    }
  }, [currentRollRequest, executeThrow]);

  // Auto-clear countdown after settling (2.5 seconds)
  useEffect(() => {
    if (isSettled && rollResult) {
      autoClearTimerRef.current = setTimeout(() => {
        handleDismiss();
      }, 2500);

      return () => {
        if (autoClearTimerRef.current) {
          clearTimeout(autoClearTimerRef.current);
        }
      };
    }
  }, [isSettled, rollResult]);

  // Click anywhere on screen to dismiss when settled
  useEffect(() => {
    if (!isSettled) return;

    const handleGlobalClick = (e: MouseEvent) => {
      // If user clicked inside the banner action buttons, let button handler execute
      const target = e.target as HTMLElement;
      if (target.closest('#dice-result-banner')) return;
      handleDismiss();
    };

    window.addEventListener('pointerdown', handleGlobalClick);
    return () => {
      window.removeEventListener('pointerdown', handleGlobalClick);
    };
  }, [isSettled]);

  const handleDismiss = () => {
    if (autoClearTimerRef.current) {
      clearTimeout(autoClearTimerRef.current);
    }
    if (engineRef.current) {
      engineRef.current.clear();
    }
    setIsSettled(false);
    setRollResult(null);
    onClearRoll();
  };

  const handleApplyToInitiative = () => {
    if (rollResult?.request.targetCombatantId && onApplyInitiative) {
      onApplyInitiative(rollResult.request.targetCombatantId, rollResult.total);
    }
    handleDismiss();
  };

  const handleReThrowClick = () => {
    if (currentRollRequest) {
      executeThrow(currentRollRequest);
    } else if (onReThrow) {
      onReThrow();
    }
  };

  if (!currentRollRequest && !rollResult) {
    return (
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-50 w-full h-full"
      />
    );
  }

  return (
    <>
      {/* 3D WebGL Canvas Layer */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-50 w-full h-full"
      />

      {/* Slick Floating Result Banner */}
      {isSettled && rollResult && (
        <div
          id="dice-result-banner"
          className="fixed top-8 left-1/2 -translate-x-1/2 z-50 max-w-xl w-[92vw] pointer-events-auto animate-fade-in"
        >
          <div
            className={`rounded-2xl p-4 sm:p-5 shadow-2xl backdrop-blur-xl border transition-all duration-300 ${
              rollResult.isCriticalHit
                ? 'bg-slate-950/95 border-amber-400/90 shadow-glow-amber ring-2 ring-amber-400/40'
                : rollResult.isCriticalMiss
                ? 'bg-slate-950/95 border-rose-500/90 shadow-glow-rose ring-2 ring-rose-500/40'
                : 'bg-slate-900/95 border-slate-700/80 shadow-slate-950/90'
            }`}
          >
            {/* Header: Title & Close Button */}
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xl">🎲</span>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide">
                    {rollResult.request.title ||
                      (rollResult.request.targetCombatantName
                        ? `Tirada de ${rollResult.request.targetCombatantName}`
                        : 'Resultado de Dados 3D')}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Física 3D polihédrica realista en pantalla completa
                  </p>
                </div>
              </div>

              <button
                onClick={handleDismiss}
                title="Cerrar (Esc)"
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                ✕
              </button>
            </div>

            {/* Critical Hit / Miss Banner Callout */}
            {rollResult.isCriticalHit && (
              <div className="mt-3 py-1.5 px-3 rounded-xl bg-gradient-to-r from-amber-500/20 via-emerald-500/25 to-amber-500/20 border border-amber-400 text-amber-300 font-extrabold text-xs uppercase tracking-widest text-center shadow-glow-amber animate-pulse">
                ✨ ¡ÉXITO CRÍTICO! (Natural 20) ✨
              </div>
            )}
            {rollResult.isCriticalMiss && (
              <div className="mt-3 py-1.5 px-3 rounded-xl bg-gradient-to-r from-rose-950 via-rose-900 to-rose-950 border border-rose-500 text-rose-300 font-extrabold text-xs uppercase tracking-widest text-center shadow-glow-rose animate-pulse">
                💀 ¡PIFIA CRÍTICA! (Natural 1) 💀
              </div>
            )}

            {/* Results Grid / Formula Breakdown */}
            <div className="my-3.5 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {/* Individual Dice Badges */}
              <div className="flex flex-wrap items-center gap-1.5">
                {rollResult.diceResults.map((die) => (
                  <span
                    key={die.id}
                    className={`font-mono px-2.5 py-1 rounded-lg border text-sm font-bold flex items-center gap-1 ${
                      die.isCrit20
                        ? 'bg-emerald-950/80 border-emerald-400 text-amber-300 shadow-glow-amber'
                        : die.isCrit1
                        ? 'bg-rose-950/80 border-rose-500 text-rose-300 shadow-glow-rose'
                        : 'bg-slate-950/90 border-slate-700 text-slate-100'
                    }`}
                  >
                    <span className="text-[10px] text-slate-400 font-normal">
                      d{die.diceType}:
                    </span>
                    <span>{die.value}</span>
                  </span>
                ))}
              </div>

              {/* Modifier */}
              {rollResult.modifier !== 0 && (
                <div className="flex items-center gap-1 text-slate-400 text-sm font-mono">
                  <span>{rollResult.modifier >= 0 ? '+' : '-'}</span>
                  <span className="text-slate-200 font-bold">
                    {Math.abs(rollResult.modifier)}
                  </span>
                </div>
              )}

              <span className="text-slate-500 font-bold">=</span>

              {/* Final Total */}
              <div
                className={`font-mono text-2xl sm:text-3xl font-black px-3.5 py-1 rounded-xl shadow-inner border flex items-center gap-1 tabular-nums ${
                  rollResult.isCriticalHit
                    ? 'bg-amber-950/60 border-amber-400 text-amber-300 shadow-glow-amber'
                    : rollResult.isCriticalMiss
                    ? 'bg-rose-950/60 border-rose-500 text-rose-300 shadow-glow-rose'
                    : 'bg-slate-950 border-emerald-500/50 text-emerald-400 shadow-glow-emerald'
                }`}
              >
                {rollResult.total}
              </div>
            </div>

            {/* Actions: Apply to Initiative / Re-roll / Dismiss */}
            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-800/80">
              <span className="text-[10px] text-slate-400 hidden sm:inline">
                Auto-ocultado en 2.5s (o clic en pantalla)
              </span>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={handleReThrowClick}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition flex items-center gap-1"
                >
                  <span>🎲 Tirar de nuevo</span>
                </button>

                {rollResult.request.targetCombatantId && onApplyInitiative && (
                  <button
                    id="btn-apply-initiative"
                    type="button"
                    onClick={handleApplyToInitiative}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1 focus:ring-2 focus:ring-emerald-400"
                  >
                    <span>✓ Asignar Iniciativa</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleDismiss}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl transition"
                >
                  Cerrar
                </button>
              </div>
            </div>

            {/* Auto-clear countdown progress bar */}
            <div className="w-full h-1 bg-slate-800/60 rounded-full mt-2.5 overflow-hidden">
              <div className="h-full bg-emerald-500/70 transition-all duration-[2500ms] w-0 ease-linear animate-[shrink_2.5s_linear_forwards]" />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
