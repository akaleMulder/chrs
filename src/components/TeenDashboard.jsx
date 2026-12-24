import { useState } from 'react';
import { fmt } from '../utils/qr';

export default function TeenDashboard({ member, vacationMode, chores, transactions, investments = [], moneyTips, weeklyInterestRate, onCompleteChore, onUpdateSplit, onRequestLoan, onRepayLoan, onUpdateProfileStyle }) {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profName, setProfName] = useState(member.name);
  const [profAge, setProfAge] = useState(String(member.age));
  const myChores = chores.filter((c) => c.assignedTo === member.id);
  const myTx = transactions.filter((t) => t.memberId === member.id).slice(0, 8);
  const pacingPct = member.monthlyTarget > 0 ? Math.min(100, Math.round((member.monthlyEarned / member.monthlyTarget) * 100)) : 0;
  const goalsTotal = (member.goals || []).reduce((s, g) => s + (Number(g.saved) || 0), 0);
  const activeCdTotal = investments.filter((i) => i.kidId === member.id && i.status === 'active').reduce((s, inv) => s + (Number(inv.principal) || 0), 0);
  const totalMoney = +((Number(member.balance) || 0) + (Number(member.savings) || 0) + goalsTotal + activeCdTotal).toFixed(2);
  const tip = moneyTips.find((t) => t.target === 'teen' || t.target === 'all');
  const loanTotal = member.loans.reduce((s, l) => s + l.remaining, 0);

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 pb-16">
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 bg-[#111827] border border-[#1F2937] rounded-3xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <span className="text-3xl w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center">{member.avatar}</span>
                <div>
                  <p className="text-xs font-mono-num text-[#00E676] uppercase tracking-wider">Teen Fintech · Age {member.age}</p>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold">{member.name}&apos;s Account</h1>
                    {onUpdateProfileStyle && (
                      <button
                        onClick={() => { setProfName(member.name); setProfAge(String(member.age)); setShowProfileModal(true); }}
                        className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-300 transition"
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Total Money</p>
                <p className="text-3xl font-bold font-mono-num text-[#00E676]">{fmt(totalMoney)}</p>
                <p className="text-[11px] text-slate-400 font-mono-num">Cash {fmt(member.balance)} · Vault {fmt(member.savings)} · Goals {fmt(goalsTotal)} · CDs {fmt(activeCdTotal)}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-[#090D16] border border-slate-800 rounded-2xl p-3">
                <div className="text-[11px] text-slate-400">Spend ({member.splits.spend}%)</div>
                <div className="font-mono-num font-bold text-white mt-1">{fmt((member.balance * member.splits.spend) / 100)}</div>
              </div>
              <div className="bg-[#090D16] border border-slate-800 rounded-2xl p-3">
                <div className="text-[11px] text-slate-400">Save ({member.splits.save}%)</div>
                <div className="font-mono-num font-bold text-[#06B6D4] mt-1">{fmt((member.balance * member.splits.save) / 100)}</div>
              </div>
              <div className="bg-[#090D16] border border-slate-800 rounded-2xl p-3">
                <div className="text-[11px] text-slate-400">Give/Invest ({member.splits.give}%)</div>
                <div className="font-mono-num font-bold text-[#00E676] mt-1">{fmt((member.balance * member.splits.give) / 100)}</div>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Monthly Gig Target ($20/mo)</span>
                <span className="font-mono-num">{fmt(member.monthlyEarned)} / {fmt(member.monthlyTarget)}</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#00E676] to-[#06B6D4]" style={{ width: `${pacingPct}%` }} />
              </div>
            </div>
          </div>

          <div className="bg-[#111827] border border-[#1F2937] rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 font-semibold uppercase">Family Credit Score</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-[#00E676] text-xs font-mono-num font-bold">{member.creditScore}</span>
              </div>
              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden mb-4">
                <div className="h-full bg-[#00E676]" style={{ width: `${Math.round(((member.creditScore - 300) / 550) * 100)}%` }} />
              </div>
              <p className="text-xs text-slate-400 mb-3">
                0% Parent Micro-Loan Balance: <span className="text-white font-mono-num font-bold">{fmt(loanTotal)}</span>
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => onRequestLoan(member.id)} className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition">Request Loan</button>
              {loanTotal > 0 && <button onClick={() => onRepayLoan(member.id)} className="flex-1 py-2 rounded-xl bg-[#00E676] text-slate-950 text-xs font-bold transition">Repay $2.00</button>}
            </div>
          </div>
        </div>

        {vacationMode && (
          <div className="bg-teal-900/60 border border-teal-700 text-teal-100 rounded-2xl p-4 text-center font-bold text-sm">
            🌴 Vacation Mode is ON — Gigs are paused!
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5">
            <h2 className="text-sm font-bold text-slate-200 mb-3">Auto-Split Allocation</h2>
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1"><span>Spend</span><span className="font-mono-num">{member.splits.spend}%</span></div>
                <input type="range" min="10" max="80" value={member.splits.spend} onChange={(e) => onUpdateSplit(member.id, 'spend', Number(e.target.value))} className="w-full accent-[#00E676]" />
              </div>
              <div>
                <div className="flex justify-between mb-1"><span>Save (Earns {weeklyInterestRate}%/wk)</span><span className="font-mono-num">{member.splits.save}%</span></div>
                <input type="range" min="10" max="80" value={member.splits.save} onChange={(e) => onUpdateSplit(member.id, 'save', Number(e.target.value))} className="w-full accent-[#06B6D4]" />
              </div>
            </div>
          </div>
          <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5">
            <span className="text-[11px] font-mono-num text-[#06B6D4] uppercase">Fintech Tip</span>
            <h3 className="font-bold text-white mt-1 mb-1">{tip ? tip.title : 'Pay Yourself First'}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{tip ? tip.body : 'Automate savings before spending.'}</p>
          </div>
        </div>

        {!vacationMode && (
          <section>
            <h2 className="text-base font-bold text-slate-200 mb-3">High-Trust Weekly Gigs</h2>
            {myChores.length === 0 ? (
              <div className="bg-[#111827] border border-dashed border-slate-700 rounded-2xl p-6 text-center text-xs text-slate-400">
                No gigs assigned yet. Ask a parent to assign gigs in Parent Hub.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {myChores.map((c) => (
                  <div key={c.id} className="bg-[#111827] border border-[#1F2937] rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-1.5">
                        <span>{c.tier} · {c.status.replace('_', ' ')}</span>
                        {c.frequency === 'Weekly' && c.weeklyLimit > 1 && (
                          <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-semibold text-[10px]">
                            {c.weeklyDone || 0}/{c.weeklyLimit} this wk
                          </span>
                        )}
                        {Array.isArray(c.rotation) && c.rotation.length > 1 && (
                          <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-semibold text-[10px]">⇄ Your Turn</span>
                        )}
                      </div>
                      <div className="font-semibold text-white text-sm">{c.title}</div>
                      {c.rejectionReason && <p className="text-xs text-rose-400 mt-1">Parent note: {c.rejectionReason}</p>}
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono-num font-bold text-[#00E676]">{fmt(c.reward)}</span>
                      {(c.status === 'open' || c.status === 'rejected') && (
                        <button onClick={() => onCompleteChore(c.id)} className="px-3 py-1.5 rounded-xl bg-[#00E676] text-slate-950 text-xs font-bold">Submit</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5">
          <h2 className="text-sm font-bold text-slate-200 mb-3">Transaction Ledger</h2>
          {myTx.length === 0 ? (
            <p className="text-xs text-slate-500">No transactions yet.</p>
          ) : (
            <div className="divide-y divide-slate-800">
              {myTx.map((t) => (
                <div key={t.id} className="py-2.5 flex justify-between text-xs">
                  <div>
                    <div className="text-slate-200">{t.note}</div>
                    <div className="text-slate-500">{t.date}</div>
                  </div>
                  <span className={`font-mono-num font-bold ${t.amount >= 0 ? 'text-[#00E676]' : 'text-slate-400'}`}>{t.amount >= 0 ? '+' : ''}{fmt(t.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    
      {showProfileModal && (
        <div onClick={() => setShowProfileModal(false)} className="no-print fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-[#111827] border border-[#1F2937] text-slate-100 rounded-3xl shadow-2xl max-w-sm w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Edit Profile</h3>
              <button onClick={() => setShowProfileModal(false)} className="text-slate-400 hover:text-white font-bold">✕</button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Name</label>
                <input value={profName} onChange={(e) => setProfName(e.target.value)} type="text" className="w-full bg-[#090D16] border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Age</label>
                <input value={profAge} onChange={(e) => setProfAge(e.target.value)} type="number" min="4" max="18" className="w-full bg-[#090D16] border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono-num text-white" />
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowProfileModal(false)} className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold">Cancel</button>
                <button
                  onClick={() => {
                    const cleanName = profName.trim();
                    if (!cleanName) return;
                    const parsedAge = parseInt(profAge, 10);
                    const finalAge = isNaN(parsedAge) ? member.age : Math.min(18, Math.max(4, parsedAge));
                    onUpdateProfileStyle(member.id, { name: cleanName, age: finalAge });
                    setShowProfileModal(false);
                  }}
                  className="flex-1 py-2 rounded-xl bg-[#00E676] text-slate-950 text-xs font-bold"
                >
                  Save Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
