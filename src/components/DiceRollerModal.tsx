import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';

export interface DiceConfig {
  id: number;
  label: string;
  shape: string;
  icon: string;
}

export const DICE_CONFIG: DiceConfig[] = [
  { id: 4, label: 'd4', shape: 'Tetraedro', icon: '▲' },
  { id: 6, label: 'd6', shape: 'Cubo', icon: '■' },
  { id: 8, label: 'd8', shape: 'Octaedro', icon: '◆' },
  { id: 10, label: 'd10', shape: 'Decaedro', icon: '⬟' },
  { id: 12, label: 'd12', shape: 'Dodecaedro', icon: '⬢' },
  { id: 20, label: 'd20', shape: 'Icosaedro', icon: '⬡' },
  { id: 100, label: 'd100', shape: 'Porcentual', icon: '%' }
];

export interface RollHistoryItem {
  id: number;
  dice: string;
  raw: number;
  mod: number;
  total: number;
}

export interface PolyhedralDiceMeshProps {
  diceType: number;
  value: number;
  isCritHit: boolean;
  isCritMiss: boolean;
}

export const PolyhedralDiceMesh: React.FC<PolyhedralDiceMeshProps> = ({
  diceType,
  value,
  isCritHit,
  isCritMiss
}) => {
  const palette = isCritHit
    ? {
        faceCenter: '#065f46',
        faceLight: '#047857',
        faceMid: '#064e3b',
        faceDark: '#022c22',
        stroke: '#fbbf24',
        textColor: '#fef08a'
      }
    : isCritMiss
    ? {
        faceCenter: '#881337',
        faceLight: '#be123c',
        faceMid: '#4c0519',
        faceDark: '#2a020d',
        stroke: '#f43f5e',
        textColor: '#ffe4e6'
      }
    : {
        faceCenter: '#312e81',
        faceLight: '#4338ca',
        faceMid: '#1e1b4b',
        faceDark: '#0f0e26',
        stroke: '#818cf8',
        textColor: '#ffffff'
      };

  // 1. d20: Authentic Icosahedron with 10 visible triangular facets
  if (diceType === 20) {
    return (
      <svg viewBox="0 0 200 200" className="w-full h-full filter drop-shadow-2xl">
        <defs>
          <linearGradient id="grad-center" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.faceLight} />
            <stop offset="100%" stopColor={palette.faceCenter} />
          </linearGradient>
          <linearGradient id="grad-top" x1="0%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor={palette.faceMid} />
            <stop offset="100%" stopColor={palette.faceLight} />
          </linearGradient>
          <linearGradient id="grad-side" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.faceDark} />
            <stop offset="100%" stopColor={palette.faceMid} />
          </linearGradient>
        </defs>

        {/* Periphery Facets */}
        <polygon points="100,10 100,45 180,55" fill="url(#grad-top)" stroke={palette.stroke} strokeWidth="1.5" />
        <polygon points="100,10 20,55 100,45" fill="url(#grad-side)" stroke={palette.stroke} strokeWidth="1.5" />
        <polygon points="20,55 45,140 100,45" fill="url(#grad-top)" stroke={palette.stroke} strokeWidth="1.5" />
        <polygon points="20,55 20,145 45,140" fill="url(#grad-side)" stroke={palette.stroke} strokeWidth="1.5" />
        <polygon points="45,140 20,145 100,190" fill="url(#grad-top)" stroke={palette.stroke} strokeWidth="1.5" />
        <polygon points="45,140 100,190 155,140" fill="url(#grad-side)" stroke={palette.stroke} strokeWidth="1.5" />
        <polygon points="155,140 100,190 180,145" fill="url(#grad-top)" stroke={palette.stroke} strokeWidth="1.5" />
        <polygon points="155,140 180,145 180,55" fill="url(#grad-side)" stroke={palette.stroke} strokeWidth="1.5" />
        <polygon points="100,45 155,140 180,55" fill="url(#grad-top)" stroke={palette.stroke} strokeWidth="1.5" />

        {/* Center Triangular Face */}
        <polygon points="100,45 45,140 155,140" fill="url(#grad-center)" stroke={palette.stroke} strokeWidth="2.5" />

        <text
          x="100"
          y="118"
          textAnchor="middle"
          fill={palette.textColor}
          fontSize="46"
          fontWeight="900"
          fontFamily="JetBrains Mono, monospace"
        >
          {value}
        </text>
      </svg>
    );
  }

  // 2. d12: Dodecahedron with Pentagonal Facets
  if (diceType === 12) {
    return (
      <svg viewBox="0 0 200 200" className="w-full h-full filter drop-shadow-2xl">
        <polygon points="100,15 155,30 140,80 100,60 60,80 45,30" fill={palette.faceDark} stroke={palette.stroke} strokeWidth="1.5" />
        <polygon points="155,30 185,85 160,135 125,120 140,80" fill={palette.faceMid} stroke={palette.stroke} strokeWidth="1.5" />
        <polygon points="160,135 130,185 85,175 100,135 125,120" fill={palette.faceLight} stroke={palette.stroke} strokeWidth="1.5" />
        <polygon points="85,175 40,155 40,110 75,100 100,135" fill={palette.faceMid} stroke={palette.stroke} strokeWidth="1.5" />
        <polygon points="45,30 60,80 75,100 40,110 15,70" fill={palette.faceDark} stroke={palette.stroke} strokeWidth="1.5" />
        <polygon points="100,60 140,80 125,120 75,120 60,80" fill={palette.faceCenter} stroke={palette.stroke} strokeWidth="2.5" />
        <text x="100" y="105" textAnchor="middle" fill={palette.textColor} fontSize="38" fontWeight="900" fontFamily="JetBrains Mono, monospace">
          {value}
        </text>
      </svg>
    );
  }

  // 3. d6: Isometric 3D Cube
  if (diceType === 6) {
    return (
      <svg viewBox="0 0 200 200" className="w-full h-full filter drop-shadow-2xl">
        <polygon points="100,20 170,60 100,100 30,60" fill={palette.faceLight} stroke={palette.stroke} strokeWidth="2" />
        <polygon points="170,60 170,140 100,180 100,100" fill={palette.faceMid} stroke={palette.stroke} strokeWidth="2" />
        <polygon points="30,60 100,100 100,180 30,140" fill={palette.faceCenter} stroke={palette.stroke} strokeWidth="2.5" />
        <text x="65" y="132" textAnchor="middle" fill={palette.textColor} fontSize="44" fontWeight="900" fontFamily="JetBrains Mono, monospace">
          {value}
        </text>
      </svg>
    );
  }

  // 4. d8: Octahedron
  if (diceType === 8) {
    return (
      <svg viewBox="0 0 200 200" className="w-full h-full filter drop-shadow-2xl">
        <polygon points="100,15 175,95 100,120" fill={palette.faceLight} stroke={palette.stroke} strokeWidth="2" />
        <polygon points="100,15 25,95 100,120" fill={palette.faceCenter} stroke={palette.stroke} strokeWidth="2.5" />
        <polygon points="25,95 100,185 100,120" fill={palette.faceDark} stroke={palette.stroke} strokeWidth="2" />
        <polygon points="175,95 100,185 100,120" fill={palette.faceMid} stroke={palette.stroke} strokeWidth="2" />
        <text x="75" y="100" textAnchor="middle" fill={palette.textColor} fontSize="42" fontWeight="900" fontFamily="JetBrains Mono, monospace">
          {value}
        </text>
      </svg>
    );
  }

  // 5. d4: Tetrahedron
  if (diceType === 4) {
    return (
      <svg viewBox="0 0 200 200" className="w-full h-full filter drop-shadow-2xl">
        <polygon points="100,20 180,165 100,135" fill={palette.faceMid} stroke={palette.stroke} strokeWidth="2" />
        <polygon points="100,20 20,165 100,135" fill={palette.faceCenter} stroke={palette.stroke} strokeWidth="2.5" />
        <polygon points="20,165 180,165 100,135" fill={palette.faceDark} stroke={palette.stroke} strokeWidth="2" />
        <text x="100" y="125" textAnchor="middle" fill={palette.textColor} fontSize="42" fontWeight="900" fontFamily="JetBrains Mono, monospace">
          {value}
        </text>
      </svg>
    );
  }

  // 6. d10 / d100: Trapezohedron
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full filter drop-shadow-2xl">
      <polygon points="100,15 165,65 100,110 35,65" fill={palette.faceLight} stroke={palette.stroke} strokeWidth="2" />
      <polygon points="35,65 100,110 100,185 20,130" fill={palette.faceCenter} stroke={palette.stroke} strokeWidth="2.5" />
      <polygon points="165,65 100,110 100,185 180,130" fill={palette.faceMid} stroke={palette.stroke} strokeWidth="2" />
      <text x="100" y="115" textAnchor="middle" fill={palette.textColor} fontSize={diceType === 100 ? "34" : "44"} fontWeight="900" fontFamily="JetBrains Mono, monospace">
        {value}
      </text>
    </svg>
  );
};

export interface DiceRollerModalProps {
  initialDiceType?: number;
  initialModifier?: number;
  targetCombatantId?: string | null;
  title?: string;
  onClose: () => void;
  onApplyInitiative?: (combatantId: string, total: number) => void;
}

export const DiceRollerModal: React.FC<DiceRollerModalProps> = ({
  initialDiceType = 20,
  initialModifier = 0,
  targetCombatantId = null,
  title = 'Lanzador de Dados TTRPG',
  onClose,
  onApplyInitiative
}) => {
  const [diceType, setDiceType] = useState<number>(initialDiceType);
  const [modifier, setModifier] = useState<number>(initialModifier);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [rawRoll, setRawRoll] = useState<number | null>(null);
  const [displayNumber, setDisplayNumber] = useState<number>(20);
  const [hasSettled, setHasSettled] = useState<boolean>(false);
  const [rollHistory, setRollHistory] = useState<RollHistoryItem[]>([]);

  const rollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const spinIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const particles = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => {
      const angle = (i / 12) * Math.PI * 2;
      const dist = 75 + Math.random() * 45;
      return {
        id: i,
        dx: `${Math.cos(angle) * dist}px`,
        dy: `${Math.sin(angle) * dist}px`,
        size: 4 + Math.random() * 5
      };
    });
  }, [rawRoll, hasSettled]);

  const executeRoll = useCallback((dType: number = diceType, mod: number = modifier) => {
    if (isRolling) return;
    setIsRolling(true);
    setHasSettled(false);
    setRawRoll(null);

    // Multi-number spin during the 1.2s physics simulation
    spinIntervalRef.current = setInterval(() => {
      setDisplayNumber(Math.floor(Math.random() * dType) + 1);
    }, 50);

    rollTimeoutRef.current = setTimeout(() => {
      if (spinIntervalRef.current) clearInterval(spinIntervalRef.current);
      const finalRaw = Math.floor(Math.random() * dType) + 1;
      const total = finalRaw + mod;
      setRawRoll(finalRaw);
      setDisplayNumber(finalRaw);
      setIsRolling(false);
      setHasSettled(true);

      setRollHistory(prev => [
        { id: Date.now(), dice: `d${dType}`, raw: finalRaw, mod, total },
        ...prev.slice(0, 4)
      ]);
    }, 1200);
  }, [diceType, modifier, isRolling]);

  useEffect(() => {
    executeRoll(initialDiceType, initialModifier);
    return () => {
      if (rollTimeoutRef.current) clearTimeout(rollTimeoutRef.current);
      if (spinIntervalRef.current) clearInterval(spinIntervalRef.current);
    };
  }, [executeRoll, initialDiceType, initialModifier]);

  const isCriticalHit = diceType === 20 && rawRoll === 20;
  const isCriticalMiss = diceType === 20 && rawRoll === 1;
  const totalCalculated = rawRoll !== null ? rawRoll + modifier : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl p-6 relative overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-lg">
              🎲
            </span>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">{title}</h3>
              <p className="text-xs text-slate-400">Simulación física y geometría polihédrica 3D</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1.5 rounded-xl hover:bg-slate-800 transition"
          >
            ✕
          </button>
        </div>

        {/* Polyhedral Dice Selector */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
            Geometría Polihédrica
          </label>
          <div className="grid grid-cols-7 gap-1.5">
            {DICE_CONFIG.map(d => (
              <button
                key={d.id}
                onClick={() => {
                  setDiceType(d.id);
                  executeRoll(d.id, modifier);
                }}
                disabled={isRolling}
                className={`h-12 rounded-xl text-xs font-mono font-bold flex flex-col items-center justify-center border transition-all ${
                  diceType === d.id
                    ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-950/80 scale-105'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <span className="text-base leading-none">{d.icon}</span>
                <span className="text-[10px] mt-0.5">{d.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 3D Tumbling Stage with Shockwave and Particles */}
        <div className="my-5 flex flex-col items-center justify-center min-h-[220px] relative">
          
          {/* Shockwave Ring on Impact */}
          {hasSettled && (
            <div
              className={`absolute w-36 h-36 rounded-full border-2 animate-shockwave pointer-events-none ${
                isCriticalHit
                  ? 'border-amber-400 shadow-glow-amber'
                  : isCriticalMiss
                  ? 'border-rose-500 shadow-glow-rose'
                  : 'border-indigo-400 shadow-glow-indigo'
              }`}
            />
          )}

          {/* Spark Particle Bursts */}
          {hasSettled && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {particles.map(p => (
                <span
                  key={p.id}
                  className={`absolute rounded-full animate-spark ${
                    isCriticalHit
                      ? 'bg-amber-300 shadow-glow-amber'
                      : isCriticalMiss
                      ? 'bg-rose-400 shadow-glow-rose'
                      : 'bg-indigo-300'
                  }`}
                  style={{
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    // @ts-expect-error CSS variable custom properties
                    '--dx': p.dx,
                    '--dy': p.dy
                  }}
                />
              ))}
            </div>
          )}

          {/* 3D Tumbling Container */}
          <div className="relative w-40 h-40 flex items-center justify-center select-none">
            <div
              className={`w-36 h-36 flex items-center justify-center transition-all ${
                isRolling ? 'animate-realistic-tumble' : ''
              }`}
            >
              <PolyhedralDiceMesh
                diceType={diceType}
                value={displayNumber}
                isCritHit={isCriticalHit}
                isCritMiss={isCriticalMiss}
              />
            </div>
          </div>

          {/* Critical Hit / Miss / Roll Breakdown */}
          <div className="mt-3 text-center min-h-[50px]">
            {isRolling ? (
              <p className="text-xs text-indigo-400 font-mono tracking-wide animate-pulse">
                Rodando {DICE_CONFIG.find(d => d.id === diceType)?.shape} ({diceType} caras)...
              </p>
            ) : (
              <div>
                {isCriticalHit && (
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-500/20 via-emerald-500/30 to-amber-500/20 border border-amber-400 text-amber-300 font-black text-xs uppercase tracking-widest mb-1 shadow-glow-amber animate-bounce">
                    <span>✨</span> ¡CRÍTICO! (Natural 20) <span>✨</span>
                  </div>
                )}
                {isCriticalMiss && (
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-rose-950 via-rose-900 to-rose-950 border border-rose-500 text-rose-300 font-black text-xs uppercase tracking-widest mb-1 shadow-glow-rose animate-pulse">
                    <span>💀</span> ¡PIFIA! (Natural 1) <span>💀</span>
                  </div>
                )}

                {rawRoll !== null && (
                  <div className="flex items-center justify-center gap-2 text-sm mt-1">
                    <span className="text-slate-400">Tirada base: <strong className="font-mono text-slate-100">{rawRoll}</strong></span>
                    <span className="text-slate-500">{modifier >= 0 ? '+' : '-'}</span>
                    <span className="text-slate-400">Modif: <strong className="font-mono text-slate-100">{Math.abs(modifier)}</strong></span>
                    <span className="text-slate-500">=</span>
                    <span className="text-xl font-black font-mono text-emerald-400 px-2.5 py-0.5 rounded-lg bg-emerald-950/70 border border-emerald-500/40">
                      {totalCalculated}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Modifier Buttons */}
        <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between mb-4">
          <span className="text-xs font-semibold text-slate-300">Modificador de Tirada:</span>
          <div className="flex items-center gap-1.5">
            {[-5, -2, -1, 0, 1, 2, 3, 5].map(val => (
              <button
                key={val}
                type="button"
                onClick={() => setModifier(val)}
                className={`px-2 py-1 text-xs font-mono rounded-lg border transition ${
                  modifier === val 
                    ? 'bg-indigo-600 border-indigo-400 text-white font-bold' 
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {val >= 0 ? `+${val}` : val}
              </button>
            ))}
          </div>
        </div>

        {/* Recent Roll History */}
        {rollHistory.length > 0 && (
          <div className="pt-2 border-t border-slate-800/80 mb-4">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Historial reciente:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {rollHistory.map(h => (
                <span key={h.id} className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
                  {h.dice} ({h.raw}) {h.mod >= 0 ? `+${h.mod}` : h.mod} = <strong className="text-slate-200">{h.total}</strong>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={() => executeRoll(diceType, modifier)}
            disabled={isRolling}
            className="flex-1 h-11 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2"
          >
            <span>🎲 Volver a Rodar</span>
          </button>

          {targetCombatantId && totalCalculated !== null && onApplyInitiative && (
            <button
              type="button"
              onClick={() => onApplyInitiative(targetCombatantId, totalCalculated)}
              className="h-11 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg transition flex items-center gap-1.5"
            >
              <span>✓ Aplicar a Iniciativa</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="h-11 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-xl transition"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
