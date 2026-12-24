import { useState } from 'react';
import { copyText } from '../utils/qr';
import QrCode from './QrCode';

export default function ShareModal({ members, onClose, onToast }) {
  const baseUrl = window.location.href.split('#')[0];
  const [revealedIds, setRevealedIds] = useState({});
  const [linkMode, setLinkMode] = useState('pair'); // 'pair' (asks for PIN) | 'profile' (instant)

  const toggleReveal = (id) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div onClick={onClose} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div onClick={(e) => e.stopPropagation()} className="bg-white text-slate-900 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold">📲 Share with Kids</h3>
          <button onClick={onClose} aria-label="Close" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 font-bold flex items-center justify-center">✕</button>
        </div>
        <p className="text-xs text-slate-600 mb-3">
          Real scannable QR codes! Use <strong>PIN Pairing</strong> (default) so kids unlock with their 4-digit code after scanning.
        </p>
        <div className="inline-flex rounded-xl border border-slate-200 overflow-hidden mb-4 text-xs font-bold">
          <button
            type="button"
            onClick={() => setLinkMode('pair')}
            className={`px-3 py-1.5 transition ${linkMode === 'pair' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
          >
            🔒 PIN Pairing Link
          </button>
          <button
            type="button"
            onClick={() => setLinkMode('profile')}
            className={`px-3 py-1.5 transition ${linkMode === 'profile' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
          >
            ⚡ Instant Link (No PIN)
          </button>
        </div>
        <div className="space-y-4">
          {members.map((m) => {
            const url = `${baseUrl}#${linkMode}=${m.id}`;
            const isShown = Boolean(revealedIds[m.id]);
            return (
              <div key={m.id} className="border border-slate-200 rounded-2xl p-4 flex items-center gap-4">
                <QrCode value={url} size={96} alt={`${m.name} pairing QR code`} />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-900 mb-1">{m.avatar} {m.name}</div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2.5">
                    <span>Code: <strong className="font-mono-num text-slate-800">{isShown ? m.kidCode : '••••'}</strong></span>
                    <button
                      type="button"
                      onClick={() => toggleReveal(m.id)}
                      className="text-[11px] font-semibold text-indigo-600 hover:underline"
                    >
                      {isShown ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      copyText(url);
                      onToast(linkMode === 'pair' ? 'Pairing link copied!' : 'Instant profile link copied!', 'emerald');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                  >
                    {linkMode === 'pair' ? 'Copy Pairing Link' : 'Copy Instant Link'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
