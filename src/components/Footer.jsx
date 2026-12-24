import { useState } from 'react';
import pkg from '../../package.json';
import { CHANGELOG } from '../data/changelog';

export default function Footer({ isDark, isKidMode, onOpenParent }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <footer className={`no-print border-t py-4 px-4 text-xs ${isDark ? 'bg-[#090D16] border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'}`}>
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>CHRS · Kids&apos; Chore &amp; Allowance Tracker</span>
          <div className="flex items-center gap-3">
            <span className="font-mono-num font-semibold">v{pkg.version}</span>
            <button onClick={() => setOpen(true)} className="underline hover:text-indigo-500 transition font-medium">
              Changelog
            </button>
            {isKidMode && onOpenParent && (
              <button onClick={onOpenParent} className="underline hover:text-indigo-500 transition font-medium">
                Parent Login
              </button>
            )}
          </div>
        </div>
      </footer>

      {open && (
        <div onClick={() => setOpen(false)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white text-slate-900 rounded-2xl shadow-2xl max-w-md w-full max-h-[85vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Release Changelog</h3>
              <button onClick={() => setOpen(false)} aria-label="Close" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 font-bold flex items-center justify-center">✕</button>
            </div>
            <div className="space-y-4">
              {CHANGELOG.map((release) => (
                <div key={release.version} className="border-b border-slate-100 pb-3 last:border-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono-num font-bold text-indigo-600">v{release.version}</span>
                    <span className="text-xs text-slate-400">{release.date}</span>
                  </div>
                  <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
                    {release.changes.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
