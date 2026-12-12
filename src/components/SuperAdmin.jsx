import { useState } from 'react';
import { isSupabaseConfigured } from '../services/storage';
import { copyText } from '../utils/qr';
import schemaSql from '../../supabase/schema.sql?raw';

export default function SuperAdmin({ state, onPublishTip, onResetDemo, onToast }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [target, setTarget] = useState('all');

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'family-ledger-backup.json';
    a.click();
  };

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="px-2.5 py-1 rounded-full bg-violet-100 text-violet-800 text-xs font-bold">Phase 4 · God Mode</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2">Super Admin &amp; Content CMS</h1>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${isSupabaseConfigured() ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
          Storage: {isSupabaseConfigured() ? 'Supabase Connected' : 'Local Browser Storage'}
        </span>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <h2 className="font-bold text-slate-900 mb-3">Global Money Tips CMS</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)} type="text" placeholder="Tip headline" className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
          <select value={target} onChange={(e) => setTarget(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm">
            <option value="all">All Ages</option>
            <option value="kid">Kid Mode</option>
            <option value="teen">Teen Mode</option>
          </select>
          <button
            onClick={() => {
              if (!title.trim() || !body.trim()) return;
              onPublishTip({ title: title.trim(), body: body.trim(), target });
              setTitle('');
              setBody('');
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl py-2 text-sm"
          >
            Publish Tip
          </button>
        </div>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={2} placeholder="Tip message..." className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm mb-3" />
        <div className="space-y-2">
          {state.moneyTips.map((t) => (
            <div key={t.id} className="p-3 bg-slate-50 rounded-xl text-xs">
              <strong>[{t.target}] {t.title}:</strong> {t.body}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-900 text-slate-100 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-sm">Supabase PostgreSQL Migration Schema</h2>
          <button
            onClick={() => {
              copyText(schemaSql);
              onToast('Supabase SQL copied!', 'emerald');
            }}
            className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold"
          >
            Copy SQL
          </button>
        </div>
        <pre className="text-xs font-mono-num overflow-x-auto text-slate-300 max-h-64">{schemaSql}</pre>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900 text-sm">Portable Family Data (JSON)</h3>
          <p className="text-xs text-slate-500">Export or reset local browser data.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold">
            Export JSON
          </button>
          <button onClick={onResetDemo} className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold">
            Reset Demo Data
          </button>
        </div>
      </div>
    </main>
  );
}
