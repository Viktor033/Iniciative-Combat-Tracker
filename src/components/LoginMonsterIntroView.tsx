import React, { useState, useMemo, useEffect } from 'react';

export interface LoginMonsterIntroViewProps {
  onSelectRole: (role: 'DM' | 'PLAYER', name: string) => void;
  onSkip: () => void;
  currentUser?: { role: string; name: string; avatar: string } | null;
  onSwitchToLoginForm?: () => void;
}

export const LoginMonsterIntroView: React.FC<LoginMonsterIntroViewProps> = ({
  onSelectRole,
  onSkip,
  currentUser,
  onSwitchToLoginForm
}) => {
  const [customName, setCustomName] = useState('');
  const [customRole, setCustomRole] = useState<'DM' | 'PLAYER'>('DM');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const handleExit = (action: () => void) => {
    if (isExiting) return;
    setIsExiting(true);
    setTimeout(action, 250);
  };

  const embers = useMemo(() => {
    return Array.from({ length: 18 }).map((_, i) => ({
      id: i,
      left: 5 + (i * 5.2) + (Math.sin(i * 3) * 3),
      bottom: 2 + (i % 5) * 4,
      size: 3 + (i % 4) * 2,
      delay: (i * 0.28) % 3.5,
      duration: 3 + (i % 3) * 1.2,
      driftX: -25 + (i % 5) * 12
    }));
  }, []);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = customName.trim() || (customRole === 'DM' ? 'Director de Juego' : 'Jugador');
    handleExit(() => onSelectRole(customRole, finalName));
  };

  return (
    <div 
      id="login-monster-modal"
      className={`fixed inset-0 z-50 overflow-y-auto bg-slate-950/95 backdrop-blur-2xl flex flex-col items-center justify-center p-4 sm:p-6 select-none transition-all duration-300 ${
        isExiting ? 'opacity-0 pointer-events-none invisible' : 'opacity-100 animate-intro-in visible'
      }`}
      style={{
        minHeight: '100vh',
        display: isExiting ? 'none' : 'flex',
        visibility: isExiting ? 'hidden' : 'visible',
        backgroundImage: "linear-gradient(to bottom, rgba(2, 6, 23, 0.75), rgba(4, 23, 24, 0.82), rgba(2, 6, 23, 0.92)), url('./assets/epic-battle01.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Fondo Ambiental con Partículas y Resplandor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-amber-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[400px] bg-rose-900/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[400px] bg-emerald-900/10 rounded-full blur-3xl pointer-events-none" />

        {/* Brasas / Embers flotantes */}
        {embers.map(e => (
          <div
            key={e.id}
            className="absolute rounded-full bg-gradient-to-t from-amber-500 to-rose-400 animate-ember opacity-0"
            style={{
              left: `${e.left}%`,
              bottom: `${e.bottom}%`,
              width: `${e.size}px`,
              height: `${e.size}px`,
              animationDelay: `${e.delay}s`,
              boxShadow: '0 0 10px 1px rgba(245, 158, 11, 0.8)'
            }}
          />
        ))}
      </div>

      {/* Contenedor Principal Centrado */}
      <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center text-center my-auto py-6">
        
        {/* Barra Superior con Controles Auxiliares */}
        <div className="w-full flex items-center justify-between gap-4 mb-3 px-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono tracking-wider font-semibold bg-amber-950/80 text-amber-300 border border-amber-500/40 shadow-inner">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              TTRPG BATTLE MATRIX • V2.5
            </span>
          </div>

          {/* Botón para Cerrar / Omitir */}
          <button
            id="btn-skip-login"
            type="button"
            onClick={() => handleExit(onSkip)}
            className="px-3.5 py-1 text-xs text-slate-400 hover:text-slate-100 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 rounded-full transition flex items-center gap-1.5 active:scale-95 shadow-sm"
            title="Omitir pantalla de bienvenida e ir al rastreador"
          >
            <span>✕ Omitir / Modo Libre</span>
          </button>
        </div>

        {/* Ilustración Vectorial del Monstruo (Dragón Rojo Ancestral) */}
        <div className="relative flex flex-col items-center justify-center my-1">
          <div className="animate-dragon-hover">
            <svg viewBox="0 0 400 320" className="w-72 sm:w-80 md:w-96 max-w-full h-auto drop-shadow-[0_10px_35px_rgba(245,158,11,0.3)] select-none">
              <defs>
                <linearGradient id="dragonHornGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="40%" stopColor="#d97706" />
                  <stop offset="100%" stopColor="#451a03" />
                </linearGradient>
                <linearGradient id="dragonSkinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="50%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#090d16" />
                </linearGradient>
                <linearGradient id="dragonCrestGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#dc2626" />
                  <stop offset="50%" stopColor="#ef4444" />
                  <stop offset="100%" stopColor="#991b1b" />
                </linearGradient>
                <linearGradient id="fireBreathGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
                  <stop offset="35%" stopColor="#f97316" stopOpacity="0.8" />
                  <stop offset="75%" stopColor="#dc2626" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0" />
                </linearGradient>
                <filter id="eyeGlowFilter" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="runeGlowFilter" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Silueta de Alas en el Fondo */}
              <path d="M 60,180 C 30,120 40,60 90,40 C 130,80 120,130 160,160 C 120,165 80,185 60,180 Z" fill="#0f172a" stroke="#334155" strokeWidth="1.5" opacity="0.85" />
              <path d="M 340,180 C 370,120 360,60 310,40 C 270,80 280,130 240,160 C 280,165 320,185 340,180 Z" fill="#0f172a" stroke="#334155" strokeWidth="1.5" opacity="0.85" />
              
              {/* Cuernos Principales */}
              <path d="M 170,110 C 140,70 100,50 65,55 C 75,75 110,95 150,125 Z" fill="url(#dragonHornGrad)" stroke="#f59e0b" strokeWidth="1" />
              <path d="M 230,110 C 260,70 300,50 335,55 C 325,75 290,95 250,125 Z" fill="url(#dragonHornGrad)" stroke="#f59e0b" strokeWidth="1" />

              {/* Cuernos Secundarios */}
              <path d="M 180,105 C 160,75 130,70 110,80 C 125,95 155,108 175,115 Z" fill="url(#dragonHornGrad)" opacity="0.9" />
              <path d="M 220,105 C 240,75 270,70 290,80 C 275,95 245,108 225,115 Z" fill="url(#dragonHornGrad)" opacity="0.9" />

              {/* Cuello y Cresta Espinada */}
              <path d="M 160,200 L 200,160 L 240,200 L 230,280 L 170,280 Z" fill="url(#dragonSkinGrad)" stroke="#475569" strokeWidth="1.5" />
              <polygon points="200,140 193,170 207,170" fill="url(#dragonCrestGrad)" />
              <polygon points="200,180 191,215 209,215" fill="url(#dragonCrestGrad)" />
              <polygon points="200,225 190,260 210,260" fill="url(#dragonCrestGrad)" />

              {/* Cabeza del Monstruo */}
              <path d="M 200,85 C 160,85 145,120 150,155 C 153,178 170,205 185,225 L 200,240 L 215,225 C 230,205 247,178 250,155 C 255,120 240,85 200,85 Z" fill="url(#dragonSkinGrad)" stroke="#64748b" strokeWidth="2" />

              {/* Arcos de las Cejas */}
              <path d="M 160,135 Q 200,110 240,135" stroke="#f59e0b" strokeWidth="2" fill="none" opacity="0.75" />
              <path d="M 168,122 Q 200,102 232,122" stroke="#94a3b8" strokeWidth="1.5" fill="none" opacity="0.5" />

              {/* Ojos Brillantes Amenazantes con Pulso */}
              <g className="animate-pulse" filter="url(#eyeGlowFilter)">
                <polygon points="168,142 188,146 172,154" fill="#fbbf24" stroke="#ef4444" strokeWidth="1" />
                <circle cx="178" cy="147" r="2.5" fill="#ffffff" />
                <polygon points="232,142 212,146 228,154" fill="#fbbf24" stroke="#ef4444" strokeWidth="1" />
                <circle cx="222" cy="147" r="2.5" fill="#ffffff" />
              </g>

              {/* Fosas nasales / Mandíbula */}
              <path d="M 190,205 Q 200,202 210,205 L 200,218 Z" fill="#020617" stroke="#dc2626" strokeWidth="1" />
              <circle cx="194" cy="207" r="1.5" fill="#ef4444" className="animate-ping" />
              <circle cx="206" cy="207" r="1.5" fill="#ef4444" className="animate-ping" />

              {/* Aliento Ígneo / Resplandor de Fuego */}
              <g className="animate-flame-flicker">
                <path d="M 192,228 Q 200,250 208,228 Q 225,295 200,318 Q 175,295 192,228 Z" fill="url(#fireBreathGrad)" opacity="0.9" />
              </g>

              {/* Runas Arcanas del Pecho */}
              <g filter="url(#runeGlowFilter)" stroke="#f59e0b" strokeWidth="1.5" fill="none" opacity="0.85">
                <circle cx="200" cy="255" r="8" strokeDasharray="3 2" />
                <path d="M 195,255 L 205,255 M 200,250 L 200,260" />
                <path d="M 185,270 L 200,264 L 215,270" />
              </g>
            </svg>
          </div>

          {/* Insignia D&D TTRPG */}
          <div className="mt-1 px-3 py-1 bg-[#082a2c]/90 border border-[#d4af37]/40 rounded-full text-[11px] font-serif text-amber-200 shadow-md flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#d4af37] animate-pulse" />
            <span>EL GRIMORIO ERRANTE • MESA TÁCTICA</span>
          </div>
        </div>

        {/* Títulos y Subtítulos */}
        <div className="mt-4 mb-6 max-w-2xl text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#fef08a] via-[#d4af37] to-[#b8860b] drop-shadow-[0_0_16px_rgba(212,175,55,0.45)] mb-2 font-serif" style={{ fontFamily: "'Cinzel Decorative', 'Cinzel', serif" }}>
            Rastreador de Combate
          </h1>
          <p className="text-sm sm:text-base text-emerald-200/90 font-medium tracking-wide font-serif" style={{ fontFamily: "'Cinzel', serif" }}>
            Gestor de Iniciativa y Orden de Turnos
          </p>
          <p className="mt-1 text-xs sm:text-sm text-slate-300/80 leading-relaxed max-w-lg mx-auto">
            Elige tu modo de acceso para entrar a la mesa táctica. Gestiona turnos, estados de combate y dados 3D con físicas en tiempo real.
          </p>
        </div>

        {/* CUENTAS DE PRUEBA RÁPIDA (DIRECTOR DE JUEGO / JUGADOR) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 w-full max-w-3xl mb-5">
          
          {/* Opción 1: DIRECTOR DE JUEGO (DM) */}
          <div
            onClick={() => handleExit(() => onSelectRole('DM', 'Director de Juego (DM)'))}
            className="group relative bg-gradient-to-b from-amber-950/40 via-slate-900/90 to-slate-950 border-2 border-amber-500/40 hover:border-amber-400 rounded-2xl p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/20 hover:-translate-y-1.5 flex flex-col justify-between cursor-pointer text-left"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="px-2.5 py-1 text-[11px] font-bold font-mono tracking-wider rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase">
                  Acceso Maestro
                </span>
                <span className="text-2xl p-2 bg-amber-500/10 rounded-xl border border-amber-500/30 group-hover:scale-110 transition-transform">
                  👑
                </span>
              </div>

              <h2 className="text-xl font-bold text-white mb-1 group-hover:text-amber-300 transition-colors">
                Director de Juego
              </h2>
              <p className="text-xs text-amber-200/70 font-mono mb-3">Dungeon Master / Game Master</p>
              
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Control absoluto del combate: ordena iniciativas, controla monstruos y PNJ, aplica daño o curación y lanza dados en pantalla completa.
              </p>

              <ul className="text-xs text-slate-300 space-y-1.5 mb-5 font-sans">
                <li className="flex items-center gap-2">
                  <span className="text-amber-400 font-bold">✓</span> Control de Rondas y Siguiente Turno
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-amber-400 font-bold">✓</span> Monstruos hostiles y PNJ aliados
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-amber-400 font-bold">✓</span> Temporizadores de Hechizos & Estados
                </li>
              </ul>
            </div>

            <button
              id="btn-login-dm"
              type="button"
              className="w-full py-3 px-4 bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-extrabold text-sm rounded-xl shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 group-hover:shadow-amber-500/40 transition-all active:scale-95"
            >
              <span>👑</span>
              <span>Entrar como Director de Juego</span>
              <span>→</span>
            </button>
          </div>

          {/* Opción 2: JUGADOR (AVENTURERO) */}
          <div
            onClick={() => handleExit(() => onSelectRole('PLAYER', 'Aventurero Valiente'))}
            className="group relative bg-gradient-to-b from-emerald-950/40 via-slate-900/90 to-slate-950 border-2 border-emerald-500/40 hover:border-emerald-400 rounded-2xl p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/20 hover:-translate-y-1.5 flex flex-col justify-between cursor-pointer text-left"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="px-2.5 py-1 text-[11px] font-bold font-mono tracking-wider rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase">
                  Vista Héroe
                </span>
                <span className="text-2xl p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/30 group-hover:scale-110 transition-transform">
                  ⚔️
                </span>
              </div>

              <h2 className="text-xl font-bold text-white mb-1 group-hover:text-emerald-300 transition-colors">
                Jugador
              </h2>
              <p className="text-xs text-emerald-200/70 font-mono mb-3">Hero Character / Adventurer</p>

              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Supervisa tu personaje, registra puntos de vida, verifica estados alterados y lanza tiradas de salvación y ataques con ventaja en 3D.
              </p>

              <ul className="text-xs text-slate-300 space-y-1.5 mb-5 font-sans">
                <li className="flex items-center gap-2">
                  <span className="text-emerald-400 font-bold">✓</span> Monitor de Vida (HP) y Curación rápida
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-400 font-bold">✓</span> Dados 3D con Ventaja / Desventaja
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-400 font-bold">✓</span> Seguimiento de Concentración y Efectos
                </li>
              </ul>
            </div>

            <button
              id="btn-login-player"
              type="button"
              className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-extrabold text-sm rounded-xl shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 group-hover:shadow-emerald-500/40 transition-all active:scale-95"
            >
              <span>⚔️</span>
              <span>Entrar como Jugador</span>
              <span>→</span>
            </button>
          </div>

        </div>

        {/* Acceso Manual / Personalizado Desplegable */}
        <div className="w-full max-w-3xl mb-4">
          <button
            type="button"
            onClick={() => setShowCustomForm(!showCustomForm)}
            className="text-xs text-slate-400 hover:text-amber-300 transition flex items-center justify-center gap-1.5 mx-auto py-1 px-3 rounded-lg hover:bg-slate-900 border border-transparent hover:border-slate-800"
          >
            <span>{showCustomForm ? '▲ Ocultar formulario personalizado' : '▼ O ingresa con un nombre o perfil personalizado'}</span>
          </button>

          {showCustomForm && (
            <form
              onSubmit={handleCustomSubmit}
              className="mt-3 p-4 bg-slate-900/90 border border-slate-800 rounded-xl flex flex-wrap items-center justify-center gap-3 text-left max-w-xl mx-auto"
            >
              <div className="flex-1 min-w-[200px]">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Nombre o Apodo:</label>
                <input
                  type="text"
                  placeholder="ej. Gandalf el Gris / DM Roberto"
                  value={customName}
                  onChange={e => setCustomName(e.target.value)}
                  className="w-full h-9 px-3 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="w-36">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Rol de Acceso:</label>
                <select
                  value={customRole}
                  onChange={e => setCustomRole(e.target.value as 'DM' | 'PLAYER')}
                  className="w-full h-9 px-2.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-500"
                >
                  <option value="DM">Director (DM)</option>
                  <option value="PLAYER">Jugador</option>
                </select>
              </div>

              <div className="w-full sm:w-auto pt-4 sm:pt-4">
                <button
                  type="submit"
                  className="h-9 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition shadow active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <span>Entrar</span>
                  <span>→</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Pie de Página con Enlace de Salto y Acceso DM */}
        <div className="text-xs text-slate-400 flex items-center justify-center gap-3 flex-wrap pt-3 border-t border-slate-800/80 w-full max-w-3xl">
          {onSwitchToLoginForm && (
            <button
              id="btn-switch-login-form"
              type="button"
              onClick={() => handleExit(onSwitchToLoginForm)}
              className="text-cyan-400 hover:text-cyan-300 hover:underline font-medium flex items-center gap-1 cursor-pointer"
            >
              <span>🔑</span>
              <span>Formulario de Acceso DM</span>
            </button>
          )}
          <span className="text-slate-600">•</span>
          <span className="text-slate-400">¿Primera vez usando el sistema?</span>
          <button
            type="button"
            onClick={() => handleExit(onSkip)}
            className="text-amber-400 hover:text-amber-300 hover:underline font-medium cursor-pointer"
          >
            Entrar en Modo Invitado directamente →
          </button>
        </div>

      </div>
    </div>
  );
};
