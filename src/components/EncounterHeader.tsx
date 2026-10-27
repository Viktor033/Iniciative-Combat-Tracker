import React from 'react';

export interface EncounterHeaderProps {
  round: number;
  totalCombatants: number;
  filterType: string;
  hideDefeated: boolean;
  currentUser?: { role: string; name: string; avatar: string } | null;
  onAuthClick?: () => void;
  onTriggerMonsterIntro?: () => void;
  onFilterChange: (type: string) => void;
  onHideDefeatedToggle: (hide: boolean) => void;
  onNextTurn: () => void;
  onPrevTurn: () => void;
  onSortInitiative: () => void;
  onResetCombat: () => void;
  onOpenDiceRoller: () => void;
  onOpenAddModal: () => void;
  isPrevDisabled: boolean;
}

export const EncounterHeader: React.FC<EncounterHeaderProps> = ({
  round,
  totalCombatants,
  filterType,
  hideDefeated,
  currentUser,
  onAuthClick,
  onTriggerMonsterIntro,
  onFilterChange,
  onHideDefeatedToggle,
  onNextTurn,
  onPrevTurn,
  onSortInitiative,
  onResetCombat,
  onOpenDiceRoller,
  onOpenAddModal,
  isPrevDisabled
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md px-4 sm:px-6 py-3.5 shadow-xl">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        
        {/* Título y Contador de Ronda */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </span>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-lg sm:text-xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-[#d4af37] to-amber-500 drop-shadow-[0_0_12px_rgba(212,175,55,0.4)] flex items-center gap-2 font-serif" style={{ fontFamily: "'Cinzel', serif" }}>
                  Rastreador de Iniciativa
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-mono bg-slate-800 text-amber-300 border border-[#d4af37]/30">
                    {currentUser ? `${currentUser.avatar} ${currentUser.name}` : 'Edición DM'}
                  </span>
                </h1>

                {/* Botones de Autenticación y Animación */}
                <div className="flex items-center gap-2">
                  <button
                    id="btn-header-auth"
                    onClick={onAuthClick}
                    className="border border-amber-500/40 hover:bg-amber-500/20 text-amber-300 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all flex items-center gap-1.5 active:scale-95 shadow-sm cursor-pointer"
                    title={currentUser ? "Cerrar sesión actual" : "Iniciar sesión en la aplicación"}
                  >
                    <span>{currentUser ? "🚪 Cerrar Sesión" : "🔑 Iniciar Sesión"}</span>
                  </button>

                  <button
                    id="btn-header-monster-intro"
                    onClick={onTriggerMonsterIntro}
                    className="border border-amber-500/40 hover:bg-amber-500/20 text-amber-300 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all flex items-center gap-1.5 active:scale-95 shadow-sm cursor-pointer"
                    title="Ver animación épica del monstruo y pantalla de bienvenida"
                  >
                    <span>🐉 Animación de Login</span>
                  </button>
                </div>
              </div>
              <p className="text-xs text-emerald-300/80 font-medium tracking-wide font-serif" style={{ fontFamily: "'Cinzel', serif" }}>
                Gestor de Iniciativa y Orden de Turnos
              </p>
            </div>
          </div>

          <div className="h-8 w-px bg-slate-800 hidden sm:block" />

          {/* Contador de Ronda */}
          <div className="flex items-center gap-2 bg-slate-950/80 px-3.5 py-1.5 rounded-xl border border-slate-800 shadow-inner">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Ronda</span>
            <span className="font-mono text-xl font-extrabold text-emerald-400 tabular-nums">#{round}</span>
          </div>
        </div>

        {/* Acciones del Encabezado */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          
          {/* Lanzador de Dados */}
          <button
            id="header-btn-dice"
            onClick={onOpenDiceRoller}
            title="Lanzador Polihédrico de Dados (Tecla: D)"
            className="h-10 px-3 bg-indigo-950/80 hover:bg-indigo-900 active:scale-95 text-indigo-300 hover:text-indigo-100 text-sm font-medium rounded-xl border border-indigo-700/60 shadow-sm transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <span className="text-base">🎲</span>
            <span className="hidden md:inline">Dados</span>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-indigo-900/90 border border-indigo-700/80 rounded text-indigo-200">D</kbd>
          </button>

          {/* Reiniciar Combate */}
          <button
            id="header-btn-reset"
            onClick={onResetCombat}
            title="Reiniciar a la Ronda 1 (Tecla: R)"
            className="h-10 px-3 bg-slate-800 hover:bg-slate-700 active:bg-slate-750 text-slate-300 text-sm font-medium rounded-xl border border-slate-700 transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span className="hidden md:inline">Reiniciar</span>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-slate-900 border border-slate-700 rounded text-slate-400">R</kbd>
          </button>

          {/* Ordenar Iniciativa */}
          <button
            id="header-btn-sort"
            onClick={onSortInitiative}
            title="Ordenar combatientes por iniciativa descendente (Tecla: S)"
            className="h-10 px-3 bg-slate-800 hover:bg-slate-700 active:bg-slate-750 text-slate-200 text-sm font-medium rounded-xl border border-slate-700 transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
            </svg>
            <span>Ordenar</span>
            <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-slate-900 border border-slate-700 rounded text-slate-400">S</kbd>
          </button>

          {/* Turno Anterior */}
          <button
            id="header-btn-prev"
            onClick={onPrevTurn}
            disabled={isPrevDisabled}
            title="Retroceder al turno anterior"
            className="h-10 px-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-slate-300 text-sm font-medium rounded-xl border border-slate-700 transition-all flex items-center justify-center focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Siguiente Turno */}
          <button
            id="header-btn-next"
            onClick={onNextTurn}
            className="h-10 px-4 sm:px-5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-semibold text-sm rounded-xl shadow-lg shadow-emerald-950/60 transition-all flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <span>Siguiente Turno</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-emerald-800/80 border border-emerald-400/30 rounded text-emerald-100">Espacio</kbd>
          </button>

          {/* Agregar Participante */}
          <button
            id="header-btn-add"
            onClick={onOpenAddModal}
            title="Agregar un nuevo participante al combate (Tecla: A)"
            className="h-10 px-3.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-sm font-medium rounded-xl shadow-md transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="hidden sm:inline">Agregar Participante</span>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-blue-800 border border-blue-500/40 rounded text-blue-200">A</kbd>
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="max-w-7xl mx-auto mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 bg-slate-950/90 p-1 rounded-lg border border-slate-800">
          {[
            { id: 'ALL', label: 'Todos' },
            { id: 'PLAYER', label: 'Jugadores' },
            { id: 'NPC', label: 'PNJs' },
            { id: 'MONSTER', label: 'Monstruos' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => onFilterChange(tab.id)}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                filterType === tab.id 
                  ? 'bg-slate-800 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-slate-400">
          <label className="flex items-center gap-2 cursor-pointer select-none hover:text-slate-200">
            <input
              type="checkbox"
              checked={hideDefeated}
              onChange={e => onHideDefeatedToggle(e.target.checked)}
              className="rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-slate-950 w-4 h-4"
            />
            <span>Ocultar derrotados (0 HP)</span>
          </label>
          <span className="text-slate-600">|</span>
          <span>Total: <strong className="text-slate-200 font-mono">{totalCombatants}</strong> participantes</span>
        </div>
      </div>
    </header>
  );
};
