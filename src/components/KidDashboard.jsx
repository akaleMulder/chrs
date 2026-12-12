import { fmt } from '../utils/qr';

const STATUS_BADGE = {
  open: 'bg-sky-100 text-sky-800',
  pending_approval: 'bg-amber-100 text-amber-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-800',
};

const STATUS_LABEL = {
  open: 'To Do',
  pending_approval: 'Waiting for Parent',
  approved: 'Paid ✓',
  rejected: 'Needs Redo',
};

export default function KidDashboard({ member, chores, transactions, moneyTips, weeklyInterestRate, onCompleteChore, onTransferGoal }) {
  const myChores = chores.filter((c) => c.assignedTo === member.id);
  const myTx = transactions.filter((t) => t.memberId === member.id).slice(0, 8);
  const pacingPct = Math.min(100, Math.round((member.monthlyEarned / member.monthlyTarget) * 100));
  const tip = moneyTips.find((t) => t.target === 'kid' || t.target === 'all');

  return (
    <div className="min-h-screen bg-[#FFFDF9] pb-16">
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-3xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl bg-white/20 w-14 h-14 rounded-2xl flex items-center justify-center">{member.avatar}</span>
                <div>
                  <p className="text-emerald-100 text-xs font-semibold uppercase tracking-wider">Kid Dashboard · Code {member.kidCode}</p>
                  <h1 className="text-2xl font-extrabold">Hi, {member.name}!</h1>
                </div>
              </div>
              <div className="text-right">
                <p className="text-emerald-100 text-xs">Available Balance</p>
                <p className="text-3xl font-extrabold font-mono-num">{fmt(member.balance)}</p>
              </div>
            </div>
            <div className="bg-white/15 rounded-2xl p-4">
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span>$20/Month Allowance Goal</span>
                <span className="font-mono-num">{fmt(member.monthlyEarned)} / {fmt(member.monthlyTarget)} ({pacingPct}%)</span>
              </div>
              <div className="w-full h-3 bg-black/20 rounded-full overflow-hidden">
                <div className="h-full bg-amber-300 rounded-full transition-all" style={{ width: `${pacingPct}%` }} />
              </div>
            </div>
          </div>

          <div className="bg-[#FEF3C7] border border-amber-200 rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <span className="inline-block px-2.5 py-1 rounded-full bg-amber-200 text-amber-900 text-xs font-bold mb-2">💡 Money Tip</span>
              <h3 className="font-bold text-slate-900 mb-1">{tip ? tip.title : 'Save Early!'}</h3>
              <p className="text-xs text-slate-700 leading-relaxed">
                {tip ? tip.body : 'Move earnings to Savings Goals to earn weekly compound interest.'}
              </p>
            </div>
            <div className="text-[11px] font-semibold text-amber-800 mt-3">Weekly Interest Rate: {weeklyInterestRate}%</div>
          </div>
        </div>

        <section>
          <h2 className="text-lg font-extrabold text-slate-900 mb-3">🐷 Piggy Bank Savings Goals</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {member.goals.map((g) => {
              const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
              return (
                <div key={g.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                      <span className="text-2xl">{g.emoji}</span>
                      {g.title}
                    </div>
                    <span className="text-xs font-bold font-mono-num text-emerald-700">
                      {fmt(g.saved)} / {fmt(g.target)}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-3">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <button
                    onClick={() => onTransferGoal(member.id, g.id)}
                    className="w-full py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition"
                  >
                    + Add from Balance
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-slate-900 mb-3">✅ My Chores</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {myChores.map((c) => (
              <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-semibold text-slate-500">{c.tier} · {c.frequency}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_BADGE[c.status]}`}>
                      {STATUS_LABEL[c.status]}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900">{c.title}</h3>
                  {c.rejectionReason && (
                    <p className="text-xs text-rose-600 mt-1 bg-rose-50 px-2.5 py-1.5 rounded-lg">Parent note: {c.rejectionReason}</p>
                  )}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="font-extrabold font-mono-num text-emerald-600">
                    {c.reward > 0 ? `+${fmt(c.reward)}` : 'Citizen Habit'}
                  </span>
                  {(c.status === 'open' || c.status === 'rejected') && (
                    <button
                      onClick={() => onCompleteChore(c.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                    >
                      {c.photoRequired ? '📸 Photo & Done' : 'Mark Done'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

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
    </div>
  );
}
