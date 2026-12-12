import { copyText, generateQrMatrix } from '../utils/qr';

function QrSvg({ text, size = 96 }) {
  const grid = generateQrMatrix(text);
  const cell = size / grid.length;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rounded-lg bg-white p-2 border border-slate-200 shadow-sm shrink-0">
      {grid.map((row, r) =>
        row.map((on, c) =>
          on ? <rect key={`${r}-${c}`} x={c * cell} y={r * cell} width={cell} height={cell} fill="#0f172a" /> : null
        )
      )}
    </svg>
  );
}

export default function ShareModal({ members, onClose, onToast }) {
  const baseUrl = window.location.href.split('#')[0];

  return (
    <div onClick={onClose} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div onClick={(e) => e.stopPropagation()} className="bg-white text-slate-900 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">📲 Share with Kids</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
        </div>
        <p className="text-xs text-slate-600 mb-4">Scan a QR pass, copy a direct profile link, or use their 4-digit Kid Code on any phone or tablet.</p>
        <div className="space-y-4">
          {members.map((m) => {
            const url = `${baseUrl}#profile=${m.id}`;
            return (
              <div key={m.id} className="border border-slate-200 rounded-2xl p-4 flex items-center gap-4">
                <QrSvg text={url} />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-900">{m.avatar} {m.name}</div>
                  <div className="text-xs text-slate-500 mb-2">Kid Code: <strong className="font-mono-num text-slate-800">{m.kidCode}</strong></div>
                  <button
                    onClick={() => {
                      copyText(url);
                      onToast('Profile link copied!', 'emerald');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                  >
                    Copy Direct Link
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
