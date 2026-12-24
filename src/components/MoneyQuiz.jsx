import { useState, useMemo } from 'react';
import { RotateCcw, CheckCircle2, XCircle, Trophy, ArrowRight, Sparkles } from 'lucide-react';
import { LEARNING_GROUPS } from '../data/learningContent';

export default function MoneyQuiz({ lastQuiz, onCompleteFullQuiz }) {
  const questions = useMemo(() => {
    const all = [];
    LEARNING_GROUPS.forEach((group) => {
      group.items.forEach((item) => {
        if (item.quiz && Array.isArray(item.quiz.options) && item.quiz.options.length > 0) {
          all.push({
            id: item.id,
            groupTitle: group.title,
            title: item.title,
            emoji: item.emoji,
            question: item.quiz.question,
            options: item.quiz.options,
            answerIdx: item.quiz.answerIdx,
            explanation: item.quiz.explanation,
          });
        }
      });
    });
    return all;
  }, []);

  const [step, setStep] = useState(0); // 0..questions.length-1
  const [picked, setPicked] = useState(null);
  const [answers, setAnswers] = useState([]); // { id, pickedIdx, correct }
  const [finished, setFinished] = useState(false);

  const current = questions[step];
  const total = questions.length;
  const pct = Math.round(((step + (picked !== null ? 1 : 0)) / Math.max(1, total)) * 100);

  const handlePick = (idx) => {
    if (picked !== null) return;
    setPicked(idx);
  };

  const handleNext = () => {
    if (picked === null) return;
    const isCorrect = picked === current.answerIdx;
    const nextAnswers = [...answers, { id: current.id, pickedIdx: picked, correct: isCorrect }];
    setAnswers(nextAnswers);
    if (step + 1 < total) {
      setStep(step + 1);
      setPicked(null);
    } else {
      const score = nextAnswers.filter((a) => a.correct).length;
      setFinished(true);
      onCompleteFullQuiz?.(score, total);
    }
  };

  const handleRestart = () => {
    setStep(0);
    setPicked(null);
    setAnswers([]);
    setFinished(false);
  };

  if (finished) {
    const score = answers.filter((a) => a.correct).length;
    const scorePct = Math.round((score / Math.max(1, total)) * 100);
    const rank =
      scorePct >= 90 ? 'Money Master! 🏆' : scorePct >= 70 ? 'Savings Star! ⭐' : 'Rising Earner! 🚀';
    const missed = questions
      .map((q, i) => ({ q, a: answers[i] }))
      .filter(({ a }) => a && !a.correct);

    return (
      <div className="space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center shadow-sm space-y-3">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <Trophy className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">{rank}</h2>
          <p className="text-sm text-slate-600">
            You answered <strong className="font-mono-num text-slate-900">{score} / {total}</strong> questions right (<strong className="font-mono-num text-emerald-700">{scorePct}%</strong>).
          </p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Your parent has been notified!</span>
          </div>
          <div className="pt-2">
            <button
              onClick={handleRestart}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold inline-flex items-center gap-2 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Quiz</span>
            </button>
          </div>
        </div>

        {missed.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">Quick Review ({missed.length} to practice)</h3>
            <div className="space-y-2.5">
              {missed.map(({ q }) => (
                <div key={q.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
                  <div className="font-bold text-slate-900">{q.emoji} {q.question}</div>
                  <div className="text-emerald-700 font-semibold">✓ Best answer: {q.options[q.answerIdx]}</div>
                  <div className="text-slate-600">{q.explanation}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">🧠 15-Question Money Quiz</h2>
          <p className="text-xs text-slate-500">Pick the best answer out of 3 options. Finishing notifies your parent!</p>
        </div>
        {lastQuiz && (
          <div className="px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-800 text-xs font-bold">
            Last Score: <span className="font-mono-num">{lastQuiz.score}/{lastQuiz.total} ({lastQuiz.pct}%)</span>
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-indigo-700 uppercase tracking-wider">{current.groupTitle} · {current.title}</span>
            <span className="font-mono-num text-slate-500">Question {step + 1} of {total}</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600 rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="flex items-start gap-3 pt-1">
          <span className="text-3xl p-2 rounded-xl bg-slate-50 border border-slate-200 shrink-0">{current.emoji}</span>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">{current.question}</h3>
        </div>

        <div className="space-y-2.5">
          {current.options.map((opt, idx) => {
            const isPicked = picked === idx;
            const isCorrect = idx === current.answerIdx;
            let cls = 'bg-slate-50 border-slate-200 hover:border-indigo-400 text-slate-800';
            if (picked !== null) {
              if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-800 font-bold';
              else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-800';
              else cls = 'bg-slate-50 border-slate-200 text-slate-500 opacity-75';
            }
            return (
              <button
                key={idx}
                onClick={() => handlePick(idx)}
                disabled={picked !== null}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition flex items-center justify-between gap-2 ${cls}`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-xs font-extrabold text-slate-700 flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </span>
                {picked !== null && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                {picked !== null && isPicked && !isCorrect && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className={`p-3.5 rounded-xl border text-xs sm:text-sm font-medium ${picked === current.answerIdx ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
            <strong>{picked === current.answerIdx ? 'Spot on! ' : 'Good try! '}</strong>
            {current.explanation}
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            onClick={handleNext}
            disabled={picked === null}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold inline-flex items-center gap-1.5 transition"
          >
            <span>{step + 1 < total ? 'Next Question' : 'Finish Quiz'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
