import { Bell } from 'lucide-react';
import ChrsLogo from './ChrsLogo';

export default function TopBar({ activeView, isDark, darkMode, onToggleDarkMode, unreadCount, onNav, onOpenShare, onOpenNotifs }) {
  const isKidMode = activeView === 'member';
  const btnCls = (target) =>
    `px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
      activeView === target
        ? 'bg-indigo-600 text-white'
        : isDark
          ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
    }`;

  return (
    <header className={`no-print sticky top-0 z-30 border-b backdrop-blur transition-colors duration-300 ${isDark ? 'bg-[#090D16]/95 border-slate-800 text-slate-100' : 'bg-white/95 border-slate-200 text-slate-900'}`}>
      <div className={`max-w-6xl mx-auto px-3 py-2.5 sm:px-4 sm:py-3 flex ${isKidMode ? 'flex-nowrap' : 'flex-wrap'} items-center justify-between gap-2`}>
        {isKidMode ? (
          <div className="flex items-center gap-2 font-extrabold text-lg tracking-tight select-none">
            <ChrsLogo size={32} className="shadow-sm rounded-[9px]" />
            <span className="tracking-wider">CHRS</span>
          </div>
        ) : (
          <button onClick={() => onNav('switcher')} className="flex items-center gap-2 font-extrabold text-lg tracking-tight hover:opacity-85 transition">
            <ChrsLogo size={32} className="shadow-sm rounded-[9px]" />
            <span className="tracking-wider">CHRS</span>
          </button>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {!isKidMode && (
            <>
              <button onClick={() => onNav('switcher')} className={btnCls('switcher')}>Switch Profile</button>
              <button onClick={() => onNav('parent')} className={btnCls('parent')}>Parent Hub</button>
              <button onClick={() => onNav('admin')} className={btnCls('admin')}>Super Admin</button>
              <button onClick={onOpenShare} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition">
                Share with Kids
              </button>
            </>
          )}

          {/* Playful Day / Night Toggle for Kids & Parents */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}
            title={darkMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}
            className={`relative w-14 h-8 rounded-full p-1 transition-all duration-300 flex items-center shrink-0 border shadow-inner ${
              darkMode
                ? 'bg-gradient-to-r from-indigo-950 via-indigo-900 to-violet-900 border-indigo-500/60'
                : 'bg-gradient-to-r from-sky-200 via-sky-100 to-amber-100 border-sky-300/80'
            }`}
          >
            <span className={`absolute text-[9px] select-none transition-opacity duration-300 ${darkMode ? 'left-1.5 opacity-90' : 'opacity-0'}`}>
              ✨
            </span>
            <span className={`absolute text-[9px] select-none transition-opacity duration-300 ${darkMode ? 'opacity-0' : 'right-1.5 opacity-80'}`}>
              ☁️
            </span>
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-sm leading-none shadow-md transform transition-transform duration-300 ${
                darkMode ? 'translate-x-6 bg-indigo-950 ring-1 ring-indigo-300/50' : 'translate-x-0 bg-amber-300 ring-1 ring-amber-400/70'
              }`}
            >
              {darkMode ? '🌙' : '☀️'}
            </span>
          </button>

          <button onClick={onOpenNotifs} className={`relative p-2 rounded-lg transition ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`} aria-label="Notifications">
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
