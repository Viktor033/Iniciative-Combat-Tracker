import React, { useState, useRef, useEffect } from 'react';
import { Combatant, CombatantType } from '../types/encounter';

export interface AddCombatantModalProps {
  onClose: () => void;
  onAdd: (combatant: Omit<Combatant, 'id' | 'currentHp' | 'conditions'>) => void;
}

export const AddCombatantModal: React.FC<AddCombatantModalProps> = ({ onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<CombatantType>('MONSTER');
  const [initiative, setInitiative] = useState(10);
  const [armorClass, setArmorClass] = useState(12);
  const [maxHp, setMaxHp] = useState(20);
  const [notes, setNotes] = useState('');

  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  const rollDice = () => {
    const roll = Math.floor(Math.random() * 20) + 1;
    setInitiative(roll);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({
      name: name.trim(),
      type,
      initiative: Number(initiative),
      armorClass: Number(armorClass),
      maxHp: Number(maxHp),
      notes: notes.trim()
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 relative">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span>⚔️</span> Agregar Participante
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Nombre o Alias *</label>
            <input
              ref={nameInputRef}
              type="text"
              required
              placeholder="ej. Trasgo Arquero #1, Valeros..."
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full h-10 px-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Tipo de Participante</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'PLAYER' as CombatantType, label: 'Jugador' },
                { id: 'NPC' as CombatantType, label: 'PNJ' },
                { id: 'MONSTER' as CombatantType, label: 'Monstruo' },
              ].map(item => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setType(item.id)}
                  className={`h-9 text-xs font-medium rounded-xl border transition-all ${
                    type === item.id 
                      ? 'bg-slate-800 border-emerald-500 text-white font-bold' 
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-300">Iniciativa</label>
                <button
                  type="button"
                  onClick={rollDice}
                  title="Lanzar 1d20 al azar"
                  className="text-[10px] text-emerald-400 hover:underline"
                >
                  🎲 d20
                </button>
              </div>
              <input
                type="number"
                value={initiative}
                onChange={e => setInitiative(Number(e.target.value))}
                className="w-full h-10 px-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 font-mono text-center focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Clase Armadura / CA</label>
              <input
                type="number"
                min="0"
                value={armorClass}
                onChange={e => setArmorClass(Number(e.target.value))}
                className="w-full h-10 px-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 font-mono text-center focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Vida Máxima / HP</label>
              <input
                type="number"
                min="1"
                value={maxHp}
                onChange={e => setMaxHp(Number(e.target.value))}
                className="w-full h-10 px-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 font-mono text-center focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Notas tácticas / Rasgos</label>
            <textarea
              rows={2}
              placeholder="ej. Resistencia al fuego, conjuros preparados..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm rounded-xl transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl shadow-lg transition"
            >
              Confirmar y Agregar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
