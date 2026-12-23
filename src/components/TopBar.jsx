import { Bell } from 'lucide-react';

export default function TopBar({ activeView, isDark, unreadCount, onNav, onOpenShare, onOpenNotifs }) {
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
    <header className={`no-print sticky top-0 z-30 border-b backdrop-blur ${isDark ? 'bg-[#090D16]/95 border-slate-800 text-slate-100' : 'bg-white/95 border-slate-200 text-slate-900'}`}>
      <div className={`max-w-6xl mx-auto px-3 py-2.5 sm:px-4 sm:py-3 flex ${isKidMode ? 'flex-nowrap' : 'flex-wrap'} items-center justify-between gap-2`}>
        {isKidMode ? (
          <div className="flex items-center gap-2 font-extrabold text-base tracking-tight select-none">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-indigo-600 text-white flex items-center justify-center text-sm shadow-sm">FL</span>
            <span>Family Ledger</span>
          </div>
        ) : (
          <button onClick={() => onNav('switcher')} className="flex items-center gap-2 font-extrabold text-base tracking-tight hover:opacity-80">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-indigo-600 text-white flex items-center justify-center text-sm shadow-sm">FL</span>
            <span>Family Ledger</span>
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
