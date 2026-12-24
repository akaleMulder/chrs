import { useState } from 'react';
import { LEARNING_GROUPS } from '../data/learningContent';

export default function LearningHub({ completedLessons = [], onCompleteLesson, onQuizAttempt }) {
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [showVideo, setShowVideo] = useState(false);
  const [pickedOpt, setPickedOpt] = useState(null);

  const totalLessons = LEARNING_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
  const masteredCount = completedLessons.length;
  const pct = Math.round((masteredCount / totalLessons) * 100);

  const renderBold = (text) => {
    return text.split(/(\*\*.*?\*\*)/g).map((part, idx) =>
      part.startsWith('**') && part.endsWith('**')
        ? <strong key={idx} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>
        : part
    );
  };

  const openLesson = (mod) => {
    setSelectedLesson(mod);
    setShowVideo(false);
    setPickedOpt(null);
  };

  const handleAnswer = (idx) => {
    setPickedOpt(idx);
    if (!selectedLesson?.quiz) return;
    const isCorrect = idx === selectedLesson.quiz.answerIdx;
    if (isCorrect) {
      onCompleteLesson?.(selectedLesson.id, selectedLesson.title);
    } else {
      onQuizAttempt?.(selectedLesson.id, false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Learning Hub 🎓</h2>
          <p className="text-sm text-slate-500">Read the story, watch a short clip, and pass the 1-question quiz!</p>
        </div>
        <div className="w-full sm:w-auto sm:min-w-[180px]">
          <div className="flex justify-between text-xs font-bold text-indigo-700 mb-1">
            <span>Lessons Mastered</span>
            <span className="font-mono-num">{masteredCount} / {totalLessons} ({pct}%)</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600 rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {LEARNING_GROUPS.map((group) => (
        <div key={group.title}>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">{group.title}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {group.items.map((mod) => {
              const isDone = completedLessons.includes(mod.id);
              return (
                <button
                  key={mod.id}
                  onClick={() => openLesson(mod)}
                  className={`text-left p-4 rounded-2xl bg-gradient-to-br ${mod.gradient} border ${isDone ? 'border-emerald-400 ring-1 ring-emerald-300' : 'border-white'} shadow-sm hover:shadow-md transition flex items-start gap-3 relative`}
                >
                  <span className="text-2xl p-2.5 rounded-xl bg-white/90 shadow-sm shrink-0">{mod.emoji}</span>
                  <div className="min-w-0">
                    <div className={`font-bold text-sm ${mod.textColor} flex items-center gap-1.5`}>
                      <span>{mod.title}</span>
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">{mod.description}</div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {mod.videoId && (
                        <span className="px-1.5 py-0.5 rounded bg-white/80 text-[10px] font-bold text-slate-700">
                          🎬 {mod.videoDuration}
                        </span>
                      )}
                      {isDone && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-[10px] font-bold text-white">
                          ✓ Mastered
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {selectedLesson && (
        <div onClick={() => setSelectedLesson(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 relative">
            <button onClick={() => setSelectedLesson(null)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold">✕</button>
            <div className="text-center mb-4 mt-2">
              <div className={`text-5xl mb-3 bg-gradient-to-br ${selectedLesson.gradient} p-4 rounded-full inline-block shadow`}>{selectedLesson.emoji}</div>
              <h3 className={`text-2xl font-extrabold ${selectedLesson.textColor}`}>{selectedLesson.title}</h3>
              {completedLessons.includes(selectedLesson.id) && (
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">✓ Mastered</span>
              )}
            </div>

            {selectedLesson.videoId && (
              <div className="mb-4">
                {!showVideo ? (
                  <button
                    onClick={() => setShowVideo(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
                  >
                    <span>🎬 Watch Short Video: {selectedLesson.videoTitle} ({selectedLesson.videoDuration})</span>
                  </button>
                ) : (
                  <div className="space-y-1.5">
                    <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-200">
                      <iframe
                        className="w-full h-full"
                        src={`https://www.youtube-nocookie.com/embed/${selectedLesson.videoId}?rel=0`}
                        title={selectedLesson.videoTitle}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                    <div className="text-right">
                      <a
                        href={`https://www.youtube.com/watch?v=${selectedLesson.videoId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-semibold text-indigo-600 hover:underline"
                      >
                        Video not loading? Open on YouTube ↗
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-3 text-sm text-slate-700 leading-relaxed mb-5">
              {selectedLesson.content.split('\n').map((p, i) => p.trim() && <p key={i}>{renderBold(p.trim())}</p>)}
            </div>

            {selectedLesson.challenge && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 mb-5 text-xs text-amber-950">
                <div className="font-bold uppercase tracking-wider text-amber-800 mb-1">⚡ Try This Today</div>
                <div>{selectedLesson.challenge}</div>
              </div>
            )}

            {selectedLesson.quiz && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-5">
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1.5">🧠 Quick Check</div>
                <p className="text-sm font-bold text-slate-900 mb-3">{selectedLesson.quiz.question}</p>
                <div className="space-y-2">
                  {selectedLesson.quiz.options.map((opt, idx) => {
                    const isPicked = pickedOpt === idx;
                    const isCorrect = idx === selectedLesson.quiz.answerIdx;
                    let cls = 'bg-white border-slate-200 hover:border-indigo-400 text-slate-800';
                    if (pickedOpt !== null) {
                      if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
                      else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-800';
                    }
                    return (
                      <button
                        key={idx}
                        onClick={() => handleAnswer(idx)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {pickedOpt !== null && (
                  <p className={`mt-3 text-xs font-semibold ${pickedOpt === selectedLesson.quiz.answerIdx ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {pickedOpt === selectedLesson.quiz.answerIdx ? '✓ Spot on! ' : 'Not quite — '}
                    {selectedLesson.quiz.explanation}
                  </p>
                )}
              </div>
            )}

            <button onClick={() => setSelectedLesson(null)} className={`w-full py-3 text-white rounded-xl font-bold shadow bg-gradient-to-r ${selectedLesson.buttonGradient}`}>
              Done Reading
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
