import React, { useState } from 'react';
import { DiceRollRequest, PolyhedralDiceType } from '../types/encounter';

export interface QuickDiceBarProps {
  onThrowDice: (request: DiceRollRequest) => void;
}

export const QuickDiceBar: React.FC<QuickDiceBarProps> = ({ onThrowDice }) => {
  const [diceCount, setDiceCount] = useState<number>(1);
  const [selectedDie, setSelectedDie] = useState<PolyhedralDiceType>(20);
  const [modifier, setModifier] = useState<number>(0);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  const diceTypes: { type: PolyhedralDiceType; label: string; icon: string; color: string }[] = [
    { type: 4, label: 'd4', icon: '▲', color: 'hover:border-amber-500/80 hover:text-amber-300' },
    { type: 6, label: 'd6', icon: '■', color: 'hover:border-cyan-500/80 hover:text-cyan-300' },
    { type: 8, label: 'd8', icon: '◆', color: 'hover:border-blue-500/80 hover:text-blue-300' },
    { type: 10, label: 'd10', icon: '⬟', color: 'hover:border-indigo-500/80 hover:text-indigo-300' },
    { type: 12, label: 'd12', icon: '⬢', color: 'hover:border-purple-500/80 hover:text-purple-300' },
    { type: 20, label: 'd20', icon: '⬡', color: 'hover:border-emerald-500/80 hover:text-emerald-300' },
    { type: 100, label: 'd100', icon: '%', color: 'hover:border-rose-500/80 hover:text-rose-300' }
  ];

  const handleQuickRoll = (type: PolyhedralDiceType, count = diceCount) => {
    setSelectedDie(type);
    const modStr = modifier !== 0 ? (modifier > 0 ? `+${modifier}` : `${modifier}`) : '';
    onThrowDice({
      dice: [{ type, count }],
      modifier,
      title: `Tirada DM: ${count > 1 ? `${count}` : ''}d${type}${modStr}`
    });
  };

  const handleAdvantageRoll = (mode: 'ADVANTAGE' | 'DISADVANTAGE') => {
    onThrowDice({
      dice: [{ type: 20, count: 2 }],
      modifier,
      rollMode: mode,
      title: mode === 'ADVANTAGE' ? 'Tirada con Ventaja (2d20)' : 'Tirada con Desventaja (2d20)'
    });
  };

  const handleCountChange = (val: string) => {
    const parsed = parseInt(val, 10);
    setDiceCount(isNaN(parsed) ? 1 : Math.max(1, Math.min(99, parsed)));
  };

  if (isCollapsed) {
    return (
      <div className="fixed bottom-4 right-4 z-40">
        <button
          onClick={() => setIsCollapsed(false)}
          className="h-10 px-3.5 bg-indigo-950/90 hover:bg-indigo-900 border border-indigo-700/80 text-indigo-200 text-xs font-bold rounded-2xl shadow-2xl backdrop-blur-md flex items-center gap-1.5 transition-all active:scale-95 hover:shadow-indigo-500/20"
          title="Abrir barra de dados 3D para el DM"
        >
          <span>🎲</span>
          <span>Dados DM 3D</span>
          <span className="text-amber-400 font-mono text-xs font-bold">[{diceCount}d{selectedDie}]</span>
          <span className="text-slate-400">▲</span>
        </button>
      </div>
    );
  }

  return (
    <div id="quick-dice-bar" className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 max-w-4xl w-[96vw] sm:w-auto animate-fade-in pointer-events-auto">
      <div className="bg-slate-900/95 backdrop-blur-2xl border border-slate-700/80 rounded-2xl p-2 sm:px-3 sm:py-2.5 shadow-2xl shadow-slate-950/90 flex flex-wrap items-center justify-between sm:justify-center gap-2">
        
        {/* CONTROL DINÁMICO DE CANTIDAD DE DADOS (STEPPER 1 A 20+ Y PRESETS) */}
        <div className="flex items-center gap-1 bg-slate-950/90 px-2 py-1 rounded-xl border border-slate-800">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 hidden md:inline mr-1">
            Dados:
          </span>
          
          <button
            type="button"
            id="btn-dice-count-minus"
            onClick={() => setDiceCount(prev => Math.max(1, prev - 1))}
            disabled={diceCount <= 1}
            className="w-6 h-7 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-bold rounded flex items-center justify-center transition active:scale-95"
            title="Disminuir cantidad de dados"
          >
            -
          </button>

          <input
            id="input-dice-count"
            type="number"
            min="1"
            max="99"
            value={diceCount}
            onChange={(e) => handleCountChange(e.target.value)}
            className="w-10 h-7 text-center font-mono font-bold bg-slate-900 border border-slate-700 rounded text-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-400 text-xs shadow-inner"
            title="Escribe cualquier cantidad dinámica de dados (1 a 99)"
          />

          <button
            type="button"
            id="btn-dice-count-plus"
            onClick={() => setDiceCount(prev => Math.min(99, prev + 1))}
            className="w-6 h-7 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded flex items-center justify-center transition active:scale-95"
            title="Aumentar cantidad de dados"
          >
            +
          </button>

          {/* Botones de Selección Rápida para el DM */}
          <div className="flex items-center gap-0.5 ml-1 border-l border-slate-800 pl-1">
            {[1, 2, 4, 8, 10, 20].map(qty => (
              <button
                key={qty}
                type="button"
                onClick={() => setDiceCount(qty)}
                className={`px-1.5 py-0.5 text-[10px] font-mono font-bold rounded transition-all ${
                  diceCount === qty
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title={`Fijar a ${qty} dado(s)`}
              >
                {qty}x
              </button>
            ))}
          </div>
        </div>

        {/* SELECTOR DE TIPO DE DADO CON LANZAMIENTO INMEDIATO */}
        <div className="flex items-center gap-1">
          {diceTypes.map(d => {
            const isSelected = selectedDie === d.type;
            return (
              <button
                key={d.type}
                type="button"
                id={`btn-quick-die-${d.label}`}
                onClick={() => handleQuickRoll(d.type, diceCount)}
                className={`min-w-[36px] sm:min-w-[42px] h-9 px-1.5 bg-slate-950/90 hover:bg-slate-800 active:scale-95 border rounded-xl text-xs font-mono font-bold text-slate-200 shadow-sm transition-all flex flex-col items-center justify-center ${d.color} ${
                  isSelected
                    ? 'border-indigo-500 ring-1 ring-indigo-400/50 bg-indigo-950/40 text-indigo-200'
                    : 'border-slate-800'
                }`}
                title={`Lanzar ${diceCount > 1 ? `${diceCount}` : ''}${d.label} con física 3D`}
              >
                <span className="text-[10px] leading-none text-slate-400">{d.icon}</span>
                <span className="text-[11px] font-extrabold">
                  {diceCount > 1 ? `${diceCount}${d.label}` : d.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* BOTÓN MAESTRO DE LANZAMIENTO */}
        <button
          type="button"
          id="btn-master-throw-dice"
          onClick={() => handleQuickRoll(selectedDie, diceCount)}
          className="h-9 px-3 bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-1.5"
          title={`Lanzar tirada actual: ${diceCount}d${selectedDie}`}
        >
          <span>🎲</span>
          <span className="hidden sm:inline">Lanzar</span>
          <span className="font-mono">{diceCount}d{selectedDie}</span>
        </button>

        {/* MODIFICADORES DE VENTAJA Y DESVENTAJA */}
        <div className="flex items-center gap-1 border-l border-slate-800 pl-1.5">
          <button
            type="button"
            id="btn-quick-advantage"
            onClick={() => handleAdvantageRoll('ADVANTAGE')}
            className="h-9 px-2 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 rounded-xl text-[11px] font-bold shadow-sm transition-all flex items-center gap-1 active:scale-95"
            title="Lanzar 2d20 y tomar el resultado más alto (Ventaja)"
          >
            <span>✨</span>
            <span className="hidden sm:inline">Ventaja</span>
          </button>
          <button
            type="button"
            id="btn-quick-disadvantage"
            onClick={() => handleAdvantageRoll('DISADVANTAGE')}
            className="h-9 px-2 bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-700/60 rounded-xl text-[11px] font-bold shadow-sm transition-all flex items-center gap-1 active:scale-95"
            title="Lanzar 2d20 y tomar el resultado más bajo (Desventaja)"
          >
            <span>💀</span>
            <span className="hidden sm:inline">Desventaja</span>
          </button>
        </div>

        {/* SELECTOR DE MODIFICADOR */}
        <div className="flex items-center gap-1 border-l border-slate-800 pl-1.5">
          <span className="text-[10px] text-slate-500 font-medium hidden lg:inline">Mod:</span>
          {[-2, -1, 0, 1, 2, 3, 5].map(val => (
            <button
              key={val}
              type="button"
              onClick={() => setModifier(val)}
              className={`px-1.5 py-0.5 text-[11px] font-mono rounded-lg transition-all ${
                modifier === val
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200 bg-slate-950/60 border border-slate-800'
              }`}
            >
              {val >= 0 ? `+${val}` : val}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setIsCollapsed(true)}
          className="text-slate-500 hover:text-slate-300 p-1.5 rounded-lg hover:bg-slate-800 transition"
          title="Minimizar barra rápida"
        >
          ▼
        </button>
      </div>
    </div>
  );
};
