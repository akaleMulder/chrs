import { useState } from 'react';
import { LEARNING_GROUPS } from '../data/learningContent';

export default function LearningHub() {
  const [selectedLesson, setSelectedLesson] = useState(null);

  const renderBold = (text) => {
    return text.split(/(\*\*.*?\*\*)/g).map((part, idx) =>
      part.startsWith('**') && part.endsWith('**')
        ? <strong key={idx} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>
        : part
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Learning Hub 🎓</h2>
        <p className="text-sm text-slate-500">Tap any card to master real-world money skills!</p>
      </div>

      {LEARNING_GROUPS.map((group) => (
        <div key={group.title}>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">{group.title}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {group.items.map((mod) => (
              <button
                key={mod.id}
                onClick={() => setSelectedLesson(mod)}
                className={`text-left p-4 rounded-2xl bg-gradient-to-br ${mod.gradient} border border-white shadow-sm hover:shadow-md transition flex items-start gap-3`}
              >
                <span className="text-2xl p-2.5 rounded-xl bg-white/90 shadow-sm shrink-0">{mod.emoji}</span>
                <div>
                  <div className={`font-bold text-sm ${mod.textColor}`}>{mod.title}</div>
                  <div className="text-xs text-slate-600 mt-0.5">{mod.description}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}

      {selectedLesson && (
        <div onClick={() => setSelectedLesson(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[85vh] overflow-y-auto p-6 relative">
            <button onClick={() => setSelectedLesson(null)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold">✕</button>
            <div className="text-center mb-5 mt-2">
              <div className={`text-5xl mb-3 bg-gradient-to-br ${selectedLesson.gradient} p-4 rounded-full inline-block shadow`}>{selectedLesson.emoji}</div>
              <h3 className={`text-2xl font-extrabold ${selectedLesson.textColor}`}>{selectedLesson.title}</h3>
            </div>
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              {selectedLesson.content.split('\n').map((p, i) => p.trim() && <p key={i}>{renderBold(p.trim())}</p>)}
            </div>
            <button onClick={() => setSelectedLesson(null)} className={`w-full mt-6 py-3 text-white rounded-xl font-bold shadow bg-gradient-to-r ${selectedLesson.buttonGradient}`}>
              Got it! 🧠
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
