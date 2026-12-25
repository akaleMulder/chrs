import { useState } from 'react';
import { Palette, Wallet, Sparkles, TrendingUp, GraduationCap, Lightbulb, Vault, ArrowLeftRight, UserPen, Brain } from 'lucide-react';
import { MONEY_TIPS, AVATAR_OPTIONS, THEME_OPTIONS } from '../data/learningContent';
import { fmt } from '../utils/qr';
import LearningHub from './LearningHub';
import MoneyQuiz from './MoneyQuiz';
import Select from './Select';

const STATUS_BADGE = {
  open: 'bg-sky-100 text-sky-800',
  pending_approval: 'bg-amber-100 text-amber-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-800',
};

const STATUS_LABEL = {
  open: 'To Do',
  pending_approval: 'In Review',
  approved: 'Paid ✓',
  rejected: 'Needs Redo',
};

export default function KidDashboard({
  member,
  vacationMode,
  chores,
  choreSuggestions = [],
  goalRequests = [],
  transactions,
  investmentOptions,
  investments,
  payoutRequests,
  weeklyInterestRate,
  streakRule = { target: 5, mode: 'double', fixedAmount: 1 },
  onCompleteChore,
  onSuggestChore,
  onDismissSuggestion,
  onTransferGoal,
  onAddGoal,
  onRequestGoalChange,
  onDismissGoalRequest,
  onClaimGoal,
  onGoalWithdraw,
  onVaultTransfer,
  onInvest,
  onRequestCashOut,
  onCancelCashOut,
  onUpdateProfileStyle,
  onCompleteLesson,
  onQuizAttempt,
  onCompleteFullQuiz,
}) {
  const [tab, setTab] = useState('earn');
  const [tipIdx, setTipIdx] = useState(() => Math.floor(Math.random() * MONEY_TIPS.length));
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profName, setProfName] = useState(member.name);
  const [profAge, setProfAge] = useState(String(member.age));
  const [showCashOutModal, setShowCashOutModal] = useState(false);
  const [showNewGoalModal, setShowNewGoalModal] = useState(false);
  const [goalReqModal, setGoalReqModal] = useState(null); // { goal, action: 'edit' | 'delete' }
  const [goalOutModal, setGoalOutModal] = useState(null); // goal object
  const [goalOutAmt, setGoalOutAmt] = useState('');
  const [goalOutDest, setGoalOutDest] = useState('vault');
  const [grTitle, setGrTitle] = useState('');
  const [grTarget, setGrTarget] = useState('20');
  const [grEmoji, setGrEmoji] = useState('🎯');
  const [grNote, setGrNote] = useState('');
  const [showSuggestModal, setShowSuggestModal] = useState(false);
  const [sugTitle, setSugTitle] = useState('');
  const [sugReward, setSugReward] = useState('0.75');
  const [sugFreq, setSugFreq] = useState('Weekly');
  const [sugNote, setSugNote] = useState('');
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('20');
  const [newGoalEmoji, setNewGoalEmoji] = useState('🎯');
  const [cashAmt, setCashAmt] = useState('');
  const [cashReason, setCashReason] = useState('');
  const [vaultModal, setVaultModal] = useState(null); // 'deposit' | 'withdraw'
  const [vaultAmt, setVaultAmt] = useState('');
  const [investPlan, setInvestPlan] = useState(null);
  const [investAmt, setInvestAmt] = useState('');
  const [investSource, setInvestSource] = useState('wallet');

  const dailyTip = MONEY_TIPS[tipIdx % MONEY_TIPS.length];
  const myChores = chores.filter((c) => c.assignedTo === member.id);
  const mySuggestions = choreSuggestions.filter((s) => s.memberId === member.id);
  const myGoalReqs = goalRequests.filter((r) => r.memberId === member.id);
  const myTx = transactions.filter((t) => t.memberId === member.id).slice(0, 8);
  const myInvestments = investments.filter((i) => i.kidId === member.id && i.status === 'active');
  const goalsTotal = (member.goals || []).reduce((s, g) => s + (Number(g.saved) || 0), 0);
  const activeCdTotal = myInvestments.reduce((s, inv) => s + (Number(inv.principal) || 0), 0);
  const totalMoney = +((Number(member.balance) || 0) + (Number(member.savings) || 0) + goalsTotal + activeCdTotal).toFixed(2);
  const myPendingCash = payoutRequests.filter((r) => r.memberId === member.id && r.status === 'pending');
  const pacingPct = member.monthlyTarget > 0 ? Math.min(100, Math.round((member.monthlyEarned / member.monthlyTarget) * 100)) : 0;
  const themeClasses = member.theme || THEME_OPTIONS[0].classes;

  return (
    <div className="min-h-screen bg-[#FFFDF9] pb-16">
      <div className="max-w-5xl mx-auto px-3 py-4 sm:px-4 sm:py-8 space-y-4 sm:space-y-6">
        {/* Header Card */}
        <div className={`bg-gradient-to-r ${themeClasses} text-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md space-y-3.5`}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                onClick={() => setShowAvatarModal(true)}
                title="Change Avatar"
                className="text-3xl sm:text-4xl bg-white/20 hover:bg-white/30 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shrink-0 transition"
              >
                {member.avatar}
              </button>
              <div className="min-w-0">
                <p className="text-white/80 text-[10px] sm:text-xs font-semibold uppercase tracking-wide truncate">
                  Age {member.age}
                </p>
                <h1 className="text-xl sm:text-2xl font-extrabold leading-tight truncate">Hi, {member.name}!</h1>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-white/85 text-[11px] font-semibold uppercase tracking-wide">Total Money</p>
              <p className="text-2xl sm:text-3xl font-extrabold font-mono-num leading-tight">{fmt(totalMoney)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="bg-white/15 rounded-xl px-3 py-2">
              <p className="text-white/80 text-[11px] font-semibold uppercase tracking-wide">Wallet</p>
              <p className="text-sm sm:text-base font-extrabold font-mono-num">{fmt(member.balance)}</p>
            </div>
            <div className="bg-white/15 rounded-xl px-3 py-2">
              <p className="text-white/80 text-[11px] font-semibold uppercase tracking-wide">The Vault</p>
              <p className="text-sm sm:text-base font-extrabold font-mono-num">{fmt(member.savings)}</p>
            </div>
            <div className="bg-white/15 rounded-xl px-3 py-2">
              <p className="text-white/80 text-[11px] font-semibold uppercase tracking-wide">Goals</p>
              <p className="text-sm sm:text-base font-extrabold font-mono-num">{fmt(goalsTotal)}</p>
            </div>
            <div className="bg-white/15 rounded-xl px-3 py-2">
              <p className="text-white/80 text-[11px] font-semibold uppercase tracking-wide">Deposits (CDs)</p>
              <p className="text-sm sm:text-base font-extrabold font-mono-num">{fmt(activeCdTotal)}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:gap-2">
            <button
              onClick={() => {
                setProfName(member.name);
                setProfAge(String(member.age));
                setShowProfileModal(true);
              }}
              className="px-2.5 sm:px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 active:scale-[0.98] text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 whitespace-nowrap min-h-[38px] transition"
            >
              <UserPen className="w-3.5 h-3.5 shrink-0" />
              <span>Profile</span>
            </button>
            <button
              onClick={() => setShowThemeModal(true)}
              className="px-2.5 sm:px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 active:scale-[0.98] text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 whitespace-nowrap min-h-[38px] transition"
            >
              <Palette className="w-3.5 h-3.5 shrink-0" />
              <span>Theme</span>
            </button>
            <button
              onClick={() => setShowCashOutModal(true)}
              className="px-2.5 sm:px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 active:scale-[0.98] text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 whitespace-nowrap min-h-[38px] transition"
            >
              <Wallet className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">Cash Out</span>
              <span className="hidden sm:inline">Spend / Cash Out</span>
            </button>
          </div>

          <div className="bg-white/15 rounded-2xl p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] sm:text-xs font-semibold mb-1.5">
              <span>${member.monthlyTarget}/Month Goal</span>
              <span className="font-mono-num">{fmt(member.monthlyEarned)} / {fmt(member.monthlyTarget)} ({pacingPct}%)</span>
            </div>
            <div className="w-full h-2.5 sm:h-3 bg-black/20 rounded-full overflow-hidden">
              <div className="h-full bg-amber-300 rounded-full transition-all" style={{ width: `${pacingPct}%` }} />
            </div>
          </div>
        </div>

        {/* Vacation Mode Banner */}
        {vacationMode && (
          <div className="bg-teal-600 text-white rounded-2xl p-4 text-center font-bold text-sm">
            🌴 Vacation Mode is ON — Chores are paused! Relax and enjoy the break.
          </div>
        )}

        {/* Sub-Navigation: Earn / Grow / Learn / Quiz */}
        <div className="grid grid-cols-4 gap-1 bg-white border border-slate-200 p-1.5 rounded-2xl shadow-sm">
          <button onClick={() => setTab('earn')} className={`py-2.5 px-1.5 rounded-xl text-[11px] sm:text-sm font-bold flex items-center justify-center gap-1 whitespace-nowrap min-h-[42px] transition ${tab === 'earn' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Earn</span>
          </button>
          <button onClick={() => setTab('grow')} className={`py-2.5 px-1.5 rounded-xl text-[11px] sm:text-sm font-bold flex items-center justify-center gap-1 whitespace-nowrap min-h-[42px] transition ${tab === 'grow' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
            <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Grow</span>
          </button>
          <button onClick={() => setTab('learn')} className={`py-2.5 px-1.5 rounded-xl text-[11px] sm:text-sm font-bold flex items-center justify-center gap-1 whitespace-nowrap min-h-[42px] transition ${tab === 'learn' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
            <GraduationCap className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Learn</span>
          </button>
          <button onClick={() => setTab('quiz')} className={`py-2.5 px-1.5 rounded-xl text-[11px] sm:text-sm font-bold flex items-center justify-center gap-1 whitespace-nowrap min-h-[42px] transition ${tab === 'quiz' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
            <Brain className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Quiz</span>
          </button>
        </div>

        {/* EARN TAB */}
        {tab === 'earn' && (
          <div className="space-y-6">
            <div className="chrs-tip-banner bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3">
              <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                <div className="bg-amber-200/70 p-2 rounded-xl text-amber-800 shrink-0"><Lightbulb className="w-4 h-4 sm:w-5 sm:h-5" /></div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">Tip of the Day</div>
                  <p className="text-xs sm:text-sm font-medium text-slate-800 mt-0.5 leading-snug">{dailyTip}</p>
                </div>
              </div>
              <button onClick={() => setTipIdx((i) => (i + 1) % MONEY_TIPS.length)} className="self-end sm:self-start shrink-0 px-3 py-1.5 rounded-lg bg-amber-200/70 hover:bg-amber-200 text-amber-900 text-xs font-bold whitespace-nowrap transition">
                Next Tip →
              </button>
            </div>

            {myPendingCash.length > 0 && (
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4">
                <div className="text-xs font-bold text-orange-700 uppercase mb-2">Pending Cash Out Requests</div>
                {myPendingCash.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between text-xs sm:text-sm font-medium text-slate-800 py-1.5 gap-2">
                    <span>{r.reason} (waiting for parent)</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono-num text-orange-700">-{fmt(r.amount)}</span>
                      <button onClick={() => onCancelCashOut(r.id)} className="text-xs text-rose-600 hover:underline font-bold">
                        Cancel
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">🐷 Savings Goals</h2>
                <button
                  onClick={() => { setNewGoalTitle(''); setNewGoalTarget('20'); setNewGoalEmoji('🎯'); setShowNewGoalModal(true); }}
                  className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold whitespace-nowrap shrink-0 transition"
                >
                  + New Goal
                </button>
              </div>
              {member.goals.length === 0 ? (
                <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center text-slate-500 text-sm">
                  No savings goals yet. Tap <strong>+ New Goal</strong> to pick something awesome to save for!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {member.goals.map((g) => {
                    const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
                    const isReady = g.saved >= g.target;
                    return (
                      <div key={g.id} className={`bg-white border rounded-2xl p-5 shadow-sm ${isReady ? 'border-emerald-400 ring-1 ring-emerald-200' : 'border-slate-200'}`}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-bold text-slate-900 flex items-center gap-2"><span className="text-2xl">{g.emoji}</span>{g.title}</div>
                          <span className="text-xs font-bold font-mono-num text-emerald-700">{fmt(g.saved)} / {fmt(g.target)}</span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-3">
                          <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        {isReady ? (
                          <button onClick={() => onClaimGoal(member.id, g.id)} className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition">
                            🎉 Goal Reached! Claim &amp; Celebrate
                          </button>
                        ) : (
                          <button onClick={() => onTransferGoal(member.id, g.id)} className="w-full py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition">
                            + Add from Balance
                          </button>
                        )}
                        <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-slate-100 text-[11px] font-semibold">
                          <div>
                            {g.saved > 0 && onGoalWithdraw && (
                              <button
                                onClick={() => { setGoalOutModal(g); setGoalOutAmt(''); setGoalOutDest('vault'); }}
                                className="text-indigo-600 hover:underline"
                              >
                                Move Out
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                          <button
                            onClick={() => {
                              setGrTitle(g.title);
                              setGrTarget(String(g.target));
                              setGrEmoji(g.emoji || '🎯');
                              setGrNote('');
                              setGoalReqModal({ goal: g, action: 'edit' });
                            }}
                            className="text-slate-500 hover:text-indigo-600 transition"
                          >
                            Request Edit
                          </button>
                          <button
                            onClick={() => {
                              setGrNote('');
                              setGoalReqModal({ goal: g, action: 'delete' });
                            }}
                            className="text-slate-500 hover:text-rose-600 transition"
                          >
                            Request Delete
                          </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {myGoalReqs.length > 0 && (
                <div className="mt-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">🎯 Goal Change Requests</div>
                  <div className="space-y-2">
                    {myGoalReqs.map((r) => (
                      <div key={r.id} className="flex flex-wrap items-start justify-between gap-2 p-2.5 rounded-xl bg-slate-50 text-xs">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900">
                            {r.action === 'delete'
                              ? `Delete "${r.currentTitle}"`
                              : `Edit "${r.currentTitle}" → ${r.emoji} ${r.title} (${fmt(r.target)})`}
                          </div>
                          {r.note && <div className="text-slate-500 mt-0.5">&ldquo;{r.note}&rdquo;</div>}
                          {r.parentComment && (
                            <div className={`mt-1 font-semibold ${r.status === 'approved' ? 'text-emerald-700' : 'text-rose-700'}`}>
                              Parent note: {r.parentComment}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`px-2 py-0.5 rounded-full font-bold ${
                            r.status === 'pending' ? 'bg-amber-100 text-amber-800' : r.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {r.status === 'pending' ? 'Waiting' : r.status === 'approved' ? 'Approved ✓' : 'Declined'}
                          </span>
                          {r.status !== 'pending' && (
                            <button onClick={() => onDismissGoalRequest(r.id)} className="text-slate-400 hover:text-slate-600 font-bold" title="Dismiss">✕</button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {!vacationMode && (
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900">✅ My Chores</h2>
                  <button
                    onClick={() => { setSugTitle(''); setSugReward('0.75'); setSugFreq('Weekly'); setSugNote(''); setShowSuggestModal(true); }}
                    className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold whitespace-nowrap shrink-0 transition"
                  >
                    <span className="sm:hidden">+ Suggest</span>
                    <span className="hidden sm:inline">+ Suggest a Chore</span>
                  </button>
                </div>
                {myChores.length === 0 ? (
                  <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center text-slate-500 text-sm">
                    No chores assigned yet! Ask a parent to add chores in Parent Hub.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {myChores.map((c) => (
                      <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
                            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500">{c.frequency}</span>
                            <div className="flex flex-wrap items-center gap-1">
                              {c.frequency === 'Weekly' && c.weeklyLimit > 1 && (
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800">
                                  {c.weeklyDone || 0}/{c.weeklyLimit} this wk
                                </span>
                              )}
                              {Array.isArray(c.rotation) && c.rotation.length > 1 && (
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800">
                                  ⇄ Your Turn
                                </span>
                              )}
                              {c.streakBonusEnabled ? (() => {
                                const target = Math.max(2, parseInt(streakRule?.target, 10) || 5);
                                const prog = (c.streak || 0) % target;
                                const isNext = prog === target - 1;
                                const bonusAmt = streakRule?.mode === 'fixed' ? (Number(streakRule?.fixedAmount) || 0) : (Number(c.reward) || 0);
                                return (
                                  <span
                                    title={`Earn +${fmt(bonusAmt)} extra every ${target} approvals!`}
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${isNext ? 'bg-amber-200 text-amber-900' : 'bg-orange-100 text-orange-700'}`}
                                  >
                                    {isNext ? `🔥 Next = +${fmt(bonusAmt)}!` : `🔥 ${prog}/${target}`}
                                  </span>
                                );
                              })() : c.streak > 0 ? (
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-700">
                                  🔥 {c.streak}x
                                </span>
                              ) : null}
                              <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_BADGE[c.status]}`}>{STATUS_LABEL[c.status]}</span>
                            </div>
                          </div>
                          <h3 className="font-bold text-slate-900">{c.title}</h3>
                          {c.rejectionReason && <p className="text-xs text-rose-600 mt-1 bg-rose-50 px-2.5 py-1.5 rounded-lg">Parent note: {c.rejectionReason}</p>}
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <span className="font-extrabold font-mono-num text-emerald-600">{c.reward > 0 ? `+${fmt(c.reward)}` : 'Citizen Habit'}</span>
                          {(c.status === 'open' || c.status === 'rejected') && (
                            <button onClick={() => onCompleteChore(c.id)} className="px-4 py-2 min-h-[38px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-bold whitespace-nowrap transition">
                              {c.photoRequired ? '📸 Photo & Done' : 'Mark Done'}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {mySuggestions.length > 0 && (
                  <div className="mt-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">💡 My Chore Suggestions</div>
                    <div className="space-y-2">
                      {mySuggestions.map((s) => (
                        <div key={s.id} className="flex flex-wrap items-start justify-between gap-2 p-3 rounded-xl bg-slate-50 text-xs">
                          <div>
                            <div className="font-bold text-slate-900">{s.title} · <span className="font-mono-num text-emerald-700">{fmt(s.suggestedReward)}</span> ({s.frequency})</div>
                            {s.note && <div className="text-slate-500 mt-0.5">&ldquo;{s.note}&rdquo;</div>}
                            {s.parentComment && (
                              <div className={`mt-1 font-semibold ${s.status === 'accepted' ? 'text-emerald-700' : 'text-rose-700'}`}>
                                Parent comment: {s.parentComment}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`px-2 py-0.5 rounded-full font-bold ${
                              s.status === 'pending' ? 'bg-amber-100 text-amber-800' : s.status === 'accepted' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {s.status === 'pending' ? 'Waiting' : s.status === 'accepted' ? 'Added ✓' : 'Declined'}
                            </span>
                            {s.status !== 'pending' && (
                              <button onClick={() => onDismissSuggestion(s.id)} className="text-slate-400 hover:text-slate-600 font-bold" title="Dismiss">✕</button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h2 className="text-base font-extrabold text-slate-900 mb-3">📒 My Ledger History</h2>
              {myTx.length === 0 ? (
                <p className="text-sm text-slate-500">No transactions yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {myTx.map((t) => (
                    <div key={t.id} className="py-2.5 flex items-center justify-between text-sm">
                      <div>
                        <div className="font-medium text-slate-800">{t.note}</div>
                        <div className="text-xs text-slate-400">{t.date}</div>
                      </div>
                      <span className={`font-mono-num font-bold ${t.amount >= 0 ? 'text-emerald-600' : 'text-slate-600'}`}>
                        {t.amount >= 0 ? '+' : ''}{fmt(t.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* GROW TAB (THE VAULT + INVESTMENTS) */}
        {tab === 'grow' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-indigo-900 to-indigo-700 text-white rounded-3xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 font-bold text-lg">
                  <Vault className="w-5 h-5" /> The Vault
                </div>
                <span className="text-xs bg-emerald-500 text-white px-2.5 py-1 rounded-lg font-bold">+{weeklyInterestRate}% / week</span>
              </div>
              <p className="text-4xl font-black font-mono-num mb-1">{fmt(member.savings)}</p>
              <p className="text-xs text-indigo-200 mb-5">Safe &amp; Growing 🌱</p>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => { setVaultAmt(''); setVaultModal('deposit'); }} className="bg-white text-indigo-900 py-2.5 rounded-xl font-bold text-xs hover:bg-indigo-50 transition">
                  + Add to Vault
                </button>
                <button onClick={() => { setVaultAmt(''); setVaultModal('withdraw'); }} className="bg-indigo-800 text-indigo-100 py-2.5 rounded-xl font-bold text-xs hover:bg-indigo-950 transition flex items-center justify-center gap-1">
                  <ArrowLeftRight className="w-3.5 h-3.5" /> Withdraw
                </button>
              </div>
            </div>

            <div>
              <h2 className="text-base font-extrabold text-slate-900 mb-3">📈 Active Investments</h2>
              {myInvestments.length === 0 ? (
                <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 text-center text-sm text-blue-800">
                  No active investments yet. Pick a plan below to grow your money!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {myInvestments.map((inv) => (
                    <div key={inv.id} className="bg-white border border-indigo-100 rounded-2xl p-4 flex justify-between items-center">
                      <div>
                        <div className="font-bold text-slate-900">{inv.planTitle}</div>
                        <div className="text-xs text-slate-500">Matures: {inv.maturityDate}</div>
                      </div>
                      <div className="text-right font-mono-num">
                        <div className="font-bold text-indigo-600">{fmt(inv.principal + inv.interestAmount)}</div>
                        <div className="text-xs text-emerald-600">+{fmt(inv.interestAmount)} profit</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h2 className="text-base font-extrabold text-slate-900 mb-3">🏦 Investment Plans</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {investmentOptions.map((opt) => (
                  <div key={opt.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900">{opt.title}</div>
                      <div className="text-xs text-slate-500">{opt.rate}% return · {opt.durationDays} days · Min {fmt(opt.minAmount)}</div>
                    </div>
                    <button onClick={() => { setInvestPlan(opt); setInvestAmt(String(opt.minAmount)); }} className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0">
                      Invest
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* LEARN TAB */}
        {tab === 'learn' && (
          <LearningHub
            completedLessons={member.completedLessons || []}
            onCompleteLesson={(lessonId, lessonTitle) => onCompleteLesson(member.id, lessonId, lessonTitle)}
            onQuizAttempt={(lessonId, isCorrect) => onQuizAttempt?.(member.id, lessonId, isCorrect)}
          />
        )}

        {/* QUIZ TAB */}
        {tab === 'quiz' && (
          <MoneyQuiz
            lastQuiz={member.fullQuiz || null}
            onCompleteFullQuiz={(score, total) => onCompleteFullQuiz?.(member.id, score, total)}
          />
        )}
      </div>

      {/* Edit Profile Modal */}
      {showProfileModal && (
        <div onClick={() => setShowProfileModal(false)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-sm w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-extrabold text-slate-900">Edit Profile</h3>
              <button onClick={() => setShowProfileModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 pb-2 border-b border-slate-100">
                <button
                  onClick={() => { setShowProfileModal(false); setShowAvatarModal(true); }}
                  className="text-3xl w-12 h-12 rounded-2xl bg-slate-100 hover:bg-indigo-50 flex items-center justify-center transition"
                  title="Change Avatar"
                >
                  {member.avatar}
                </button>
                <div className="text-xs text-slate-500">
                  <div className="text-[11px] text-slate-500">Ask a parent if you need your sign-in link or code.</div>
                  <button
                    onClick={() => { setShowProfileModal(false); setShowAvatarModal(true); }}
                    className="text-indigo-600 font-bold hover:underline"
                  >
                    Change Avatar →
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Name</label>
                <input
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  type="text"
                  placeholder="Your name"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Age</label>
                <input
                  value={profAge}
                  onChange={(e) => setProfAge(e.target.value)}
                  type="number"
                  min="4"
                  max="18"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num"
                />
              </div>
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2 text-[11px] text-emerald-800">
                This device remembers your profile as your starting screen until someone switches profiles or opens Parent Hub.
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={() => setShowProfileModal(false)} className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm">
                  Cancel
                </button>
                <button
                  onClick={() => {
                    const cleanName = profName.trim();
                    if (!cleanName) return;
                    const parsedAge = parseInt(profAge, 10);
                    const finalAge = isNaN(parsedAge) ? member.age : Math.min(18, Math.max(4, parsedAge));
                    onUpdateProfileStyle(member.id, { name: cleanName, age: finalAge });
                    setShowProfileModal(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm"
                >
                  Save Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Theme Picker Modal */}
      {showThemeModal && (
        <div onClick={() => setShowThemeModal(false)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-sm w-full max-h-[85vh] overflow-y-auto p-5 sm:p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-extrabold">Pick a Theme 🎨</h3>
              <button onClick={() => setShowThemeModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>
            <div className="space-y-2.5">
              {THEME_OPTIONS.map((t) => (
                <button key={t.id} onClick={() => { onUpdateProfileStyle(member.id, { theme: t.classes }); setShowThemeModal(false); }} className={`w-full p-4 rounded-2xl text-white font-bold text-left bg-gradient-to-r ${t.classes} hover:scale-[1.02] transition`}>
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Avatar Picker Modal */}
      {showAvatarModal && (
        <div onClick={() => setShowAvatarModal(false)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-sm w-full max-h-[85vh] overflow-y-auto p-5 sm:p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-extrabold">Pick an Avatar</h3>
              <button onClick={() => setShowAvatarModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5">
              {AVATAR_OPTIONS.map((avi) => (
                <button key={avi} onClick={() => { onUpdateProfileStyle(member.id, { avatar: avi }); setShowAvatarModal(false); }} className={`text-2xl p-2 min-h-[44px] rounded-xl hover:bg-slate-100 flex items-center justify-center ${member.avatar === avi ? 'bg-indigo-100 ring-2 ring-indigo-500' : ''}`}>
                  {avi}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* New Goal Modal */}
      {showNewGoalModal && (
        <div onClick={() => setShowNewGoalModal(false)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-sm w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6">
            <div className="flex items-start justify-between gap-2 mb-2"><h3 className="text-lg font-extrabold">Create a Savings Goal 🎯</h3><button onClick={() => setShowNewGoalModal(false)} className="text-slate-400 hover:text-slate-600 font-bold shrink-0 px-1" aria-label="Close">✕</button></div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-3">
              <input value={newGoalEmoji} onChange={(e) => setNewGoalEmoji(e.target.value)} type="text" maxLength={2} className="border border-slate-300 rounded-xl px-3 py-2 text-center text-lg" />
              <input value={newGoalTitle} onChange={(e) => setNewGoalTitle(e.target.value)} type="text" placeholder="What are you saving for?" className="col-span-3 border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            </div>
            <input value={newGoalTarget} onChange={(e) => setNewGoalTarget(e.target.value)} type="number" step="1" placeholder="Target ($)" className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-mono-num mb-4" />
            <button
              onClick={() => {
                if (!newGoalTitle.trim()) return;
                onAddGoal(member.id, { title: newGoalTitle.trim(), target: Math.max(1, parseFloat(newGoalTarget) || 20), emoji: newGoalEmoji.trim() || '🎯' });
                setShowNewGoalModal(false);
              }}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-sm"
            >
              Add Savings Goal
            </button>
          </div>
        </div>
      )}

      {/* Request Goal Edit / Delete Modal */}
      {goalOutModal && (
        <div onClick={() => setGoalOutModal(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900">Move from {goalOutModal.emoji} {goalOutModal.title}</h3>
              <button onClick={() => setGoalOutModal(null)} className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold">✕</button>
            </div>
            <p className="text-xs text-slate-500">
              Available in this goal: <strong className="font-mono-num text-slate-900">{fmt(goalOutModal.saved)}</strong>
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Send To</label>
              <Select value={goalOutDest} onChange={(e) => setGoalOutDest(e.target.value)}>
                <option value="vault">The Vault (keeps earning interest)</option>
                <option value="wallet">Spending Wallet (ready to spend)</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Amount ($)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                max={goalOutModal.saved}
                value={goalOutAmt}
                onChange={(e) => setGoalOutAmt(e.target.value)}
                placeholder="5.00"
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div className="flex gap-2">
              <button onClick={() => setGoalOutModal(null)} className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">Cancel</button>
              <button
                onClick={() => {
                  const amt = parseFloat(goalOutAmt);
                  if (onGoalWithdraw?.(member.id, goalOutModal.id, amt, goalOutDest)) {
                    setGoalOutModal(null);
                  }
                }}
                className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
              >
                Move Money
              </button>
            </div>
          </div>
        </div>
      )}

      {goalReqModal && (
        <div onClick={() => setGoalReqModal(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-sm w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="text-lg font-extrabold text-slate-900">
                {goalReqModal.action === 'delete' ? 'Request Goal Deletion' : 'Request Goal Edit'}
              </h3>
              <button onClick={() => setGoalReqModal(null)} className="text-slate-400 hover:text-slate-600 font-bold shrink-0 px-1" aria-label="Close">✕</button>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              {goalReqModal.action === 'delete'
                ? `Ask a parent to remove "${goalReqModal.goal.title}". Any saved money (${fmt(goalReqModal.goal.saved)}) goes back to your wallet.`
                : `Propose changes for "${goalReqModal.goal.title}". A parent will review and approve them.`}
            </p>
            {goalReqModal.action === 'edit' && (
              <div className="space-y-2.5 mb-3">
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  <input value={grEmoji} onChange={(e) => setGrEmoji(e.target.value)} type="text" maxLength={2} className="border border-slate-300 rounded-xl px-3 py-2 text-center text-lg" />
                  <input value={grTitle} onChange={(e) => setGrTitle(e.target.value)} type="text" placeholder="New goal name" className="col-span-3 border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                </div>
                <input value={grTarget} onChange={(e) => setGrTarget(e.target.value)} type="number" step="1" min="1" placeholder="New target ($)" className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-mono-num" />
              </div>
            )}
            <input
              value={grNote}
              onChange={(e) => setGrNote(e.target.value)}
              type="text"
              placeholder="Optional reason for parent..."
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm mb-4"
            />
            <button
              onClick={() => {
                if (goalReqModal.action === 'edit' && !grTitle.trim()) return;
                onRequestGoalChange(member.id, goalReqModal.goal.id, {
                  action: goalReqModal.action,
                  title: grTitle.trim(),
                  target: Math.max(1, parseFloat(grTarget) || goalReqModal.goal.target),
                  emoji: grEmoji.trim() || '🎯',
                  note: grNote.trim(),
                });
                setGoalReqModal(null);
              }}
              className={`w-full py-2.5 rounded-xl text-white font-bold text-sm ${
                goalReqModal.action === 'delete' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {goalReqModal.action === 'delete' ? 'Send Delete Request' : 'Send Edit Request'}
            </button>
          </div>
        </div>
      )}

      {/* Cash Out Modal */}
      {showCashOutModal && (
        <div onClick={() => setShowCashOutModal(false)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-sm w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6">
            <div className="flex items-start justify-between gap-2 mb-2"><h3 className="text-lg font-extrabold">Request Cash Out 💸</h3><button onClick={() => setShowCashOutModal(false)} className="text-slate-400 hover:text-slate-600 font-bold shrink-0 px-1" aria-label="Close">✕</button></div>
            <p className="text-xs text-slate-500 mb-4">Available: {fmt(member.balance)}</p>
            <input value={cashReason} onChange={(e) => setCashReason(e.target.value)} type="text" placeholder="I want to buy... (e.g. Ice Cream)" className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm mb-3" />
            <input value={cashAmt} onChange={(e) => setCashAmt(e.target.value)} type="number" step="0.25" placeholder="Amount ($)" className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-mono-num mb-4" />
            <button onClick={() => { onRequestCashOut(member.id, parseFloat(cashAmt), cashReason); setCashAmt(''); setCashReason(''); setShowCashOutModal(false); }} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-sm">
              Send Request to Parent
            </button>
          </div>
        </div>
      )}

      {/* Vault Transfer Modal */}
      {vaultModal && (
        <div onClick={() => setVaultModal(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-sm w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6">
            <div className="flex items-start justify-between gap-2 mb-2"><h3 className="text-lg font-extrabold">{vaultModal === 'deposit' ? 'Add to Vault 🔒' : 'Withdraw from Vault 💸'}</h3><button onClick={() => setVaultModal(null)} className="text-slate-400 hover:text-slate-600 font-bold shrink-0 px-1" aria-label="Close">✕</button></div>
            <p className="text-xs text-slate-500 mb-3">Available: {vaultModal === 'deposit' ? fmt(member.balance) : fmt(member.savings)}</p>
            <div className="flex gap-1.5 mb-3">
              {['0.50', '1.00', '2.00', '5.00'].map((amt) => (
                <button key={amt} onClick={() => setVaultAmt(amt)} className="flex-1 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-100 text-xs font-mono-num font-bold text-slate-700">
                  ${amt}
                </button>
              ))}
            </div>
            <input value={vaultAmt} onChange={(e) => setVaultAmt(e.target.value)} type="number" step="0.25" placeholder="0.00" className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-mono-num mb-4" />
            <button onClick={() => { onVaultTransfer(member.id, vaultModal, parseFloat(vaultAmt)); setVaultModal(null); }} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-sm">
              Confirm
            </button>
          </div>
        </div>
      )}

      {/* Invest Modal */}
      {investPlan && (() => {
        const fundedGoals = (member.goals || []).filter((g) => (Number(g.saved) || 0) > 0);
        const sourceGoal = investSource.startsWith('goal:') ? fundedGoals.find((g) => g.id === investSource.slice(5)) : null;
        const maxAvail = investSource === 'vault'
          ? (Number(member.savings) || 0)
          : sourceGoal
            ? (Number(sourceGoal.saved) || 0)
            : (Number(member.balance) || 0);
        return (
          <div onClick={() => setInvestPlan(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-sm w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6">
              <div className="flex items-start justify-between gap-2 mb-2"><h3 className="text-lg font-extrabold">Invest in {investPlan.title}</h3><button onClick={() => setInvestPlan(null)} className="text-slate-400 hover:text-slate-600 font-bold shrink-0 px-1" aria-label="Close">✕</button></div>
              <p className="text-xs text-slate-500 mb-3">{investPlan.rate}% return in {investPlan.durationDays} days · Min {fmt(investPlan.minAmount)}</p>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Fund from</label>
              <Select value={investSource} onChange={(e) => setInvestSource(e.target.value)} wrapperClassName="mb-3">
                <option value="wallet">Spending Wallet ({fmt(member.balance)})</option>
                <option value="vault">The Vault ({fmt(member.savings)})</option>
                {fundedGoals.map((g) => (
                  <option key={g.id} value={`goal:${g.id}`}>Goal: {g.emoji} {g.title} ({fmt(g.saved)})</option>
                ))}
              </Select>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Amount (Max {fmt(maxAvail)})</label>
              <input value={investAmt} onChange={(e) => setInvestAmt(e.target.value)} type="number" step="0.25" className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-mono-num mb-4" />
              <button
                onClick={() => {
                  onInvest(member.id, investPlan, parseFloat(investAmt), investSource);
                  setInvestPlan(null);
                  setInvestSource('wallet');
                }}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-sm"
              >
                Invest Now 🚀
              </button>
            </div>
          </div>
        );
      })()}

      {/* Suggest a Chore Modal */}
      {showSuggestModal && (
        <div onClick={() => setShowSuggestModal(false)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-sm w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6">
            <div className="flex items-start justify-between gap-2 mb-2"><h3 className="text-lg font-extrabold">Suggest a New Chore 💡</h3><button onClick={() => setShowSuggestModal(false)} className="text-slate-400 hover:text-slate-600 font-bold shrink-0 px-1" aria-label="Close">✕</button></div>
            <p className="text-xs text-slate-500 mb-4">Pitch a chore idea to your parents—they can approve it or reply with a comment.</p>
            <input value={sugTitle} onChange={(e) => setSugTitle(e.target.value)} type="text" placeholder="Chore name (e.g. Organize shoe rack)" className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm mb-3" />
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Suggested Pay ($)</label>
                <input value={sugReward} onChange={(e) => setSugReward(e.target.value)} type="number" step="0.05" min="0" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">How Often</label>
                <Select value={sugFreq} onChange={(e) => setSugFreq(e.target.value)}>
                  <option value="One-Time">One-Time</option>
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Weekend">Weekend (1×/wknd)</option>
                </Select>
              </div>
            </div>
            <input value={sugNote} onChange={(e) => setSugNote(e.target.value)} type="text" placeholder="Optional note (e.g. Hallway is super messy!)" className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm mb-4" />
            <button
              onClick={() => {
                if (!sugTitle.trim()) return;
                onSuggestChore(member.id, { title: sugTitle.trim(), suggestedReward: Math.max(0, parseFloat(sugReward) || 0), frequency: sugFreq, note: sugNote.trim() });
                setShowSuggestModal(false);
              }}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-sm"
            >
              Send Suggestion to Parent
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
