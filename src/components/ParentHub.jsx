import { useState } from 'react';
import { CHORE_CATALOG } from '../data/choreCatalog';
import { fmt } from '../utils/qr';

const STATUS_STYLE = {
  open: 'bg-sky-100 text-sky-800',
  pending_approval: 'bg-amber-100 text-amber-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-800',
};

const STATUS_TEXT = {
  open: 'To Do',
  pending_approval: 'In Review',
  approved: 'Paid ✓',
  rejected: 'Needs Redo',
};

export default function ParentHub({
  state,
  onSelectMember,
  onApproveChore,
  onRejectChore,
  onDeleteChore,
  onReopenChore,
  onApproveCashOut,
  onDeclineCashOut,
  onAddChore,
  onLoadPack,
  onPayInterest,
  onSetInterestRate,
  onCreatePlan,
  onDeletePlan,
  onBreakInvestment,
  onToggleVacationMode,
  onToggleAgeGroup,
  onAddKid,
  onOpenShare,
  onPrintFridge,
}) {
  const [tab, setTab] = useState('overview');
  const [title, setTitle] = useState('');
  const [kidId, setKidId] = useState(state.members[0]?.id || '');
  const [choreFilterKid, setChoreFilterKid] = useState('all');
  const [reward, setReward] = useState('0.75');
  const [photoRequired, setPhotoRequired] = useState(false);
  const [requireApproval, setRequireApproval] = useState(true);

  const [planTitle, setPlanTitle] = useState('');
  const [planRate, setPlanRate] = useState('10');
  const [planDays, setPlanDays] = useState('14');
  const [planMin, setPlanMin] = useState('5');

  const [newKidName, setNewKidName] = useState('');
  const [newKidAge, setNewKidAge] = useState('10');
  const [newKidMode, setNewKidMode] = useState('kid');

  const selectedKid = state.members.find((m) => m.id === kidId) || state.members[0];
  const pending = state.chores.filter((c) => c.status === 'pending_approval');
  const pendingCash = state.payoutRequests.filter((r) => r.status === 'pending');
  const activeInvs = state.investments.filter((i) => i.status === 'active');

  const filteredChores = choreFilterKid === 'all'
    ? state.chores
    : state.chores.filter((c) => c.assignedTo === choreFilterKid);

  const tabs = [
    { id: 'overview', label: 'Budget & Overview' },
    { id: 'approvals', label: `Approvals (${pending.length + pendingCash.length})` },
    { id: 'chores', label: `Chores & Assign (${state.chores.length})` },
    { id: 'bank', label: 'Bank & Interest' },
    { id: 'kids', label: 'Kids & Settings' },
  ];

  const sim12Wk = (20 * Math.pow(1 + state.weeklyInterestRate / 100, 12)).toFixed(2);

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Parent Command Hub</h1>
          <p className="text-xs text-slate-500">{state.familyName} · $20/Kid/Month System</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onToggleVacationMode}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              state.vacationMode ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            🌴 {state.vacationMode ? 'Vacation Mode: ON' : 'Vacation Mode: OFF'}
          </button>
          <button onClick={onPrintFridge} className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-bold">
            🖨️ Print Fridge Chart
          </button>
          <button onClick={onOpenShare} className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
            Share with Kids
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-200 pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              tab === t.id ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.members.map((m) => {
            const pct = Math.min(100, Math.round((m.monthlyEarned / m.monthlyTarget) * 100));
            const kidChores = state.chores.filter((c) => c.assignedTo === m.id);
            const openCount = kidChores.filter((c) => c.status === 'open' || c.status === 'rejected').length;
            const reviewCount = kidChores.filter((c) => c.status === 'pending_approval').length;
            const paidCount = kidChores.filter((c) => c.status === 'approved').length;
            return (
              <div key={m.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{m.avatar}</span>
                    <div>
                      <h3 className="font-bold text-slate-900">{m.name} (Age {m.age})</h3>
                      <p className="text-xs text-slate-500">{m.ageGroup === 'teen' ? 'Teen Dark Fintech' : 'Kid Mode'} · Code {m.kidCode}</p>
                    </div>
                  </div>
                  <button onClick={() => onSelectMember(m.id)} className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold">
                    View As
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                  <div className="bg-slate-50 rounded-xl p-3">
                    <div className="text-xs text-slate-500">Spending Wallet</div>
                    <div className="font-mono-num font-bold text-slate-900">{fmt(m.balance)}</div>
                  </div>
                  <div className="bg-emerald-50 rounded-xl p-3">
                    <div className="text-xs text-emerald-700">The Vault (Savings)</div>
                    <div className="font-mono-num font-bold text-emerald-700">{fmt(m.savings)}</div>
                  </div>
                </div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>$20/Mo Budget Pacing</span>
                  <span className="font-mono-num">{fmt(m.monthlyEarned)} / {fmt(m.monthlyTarget)} ({pct}%)</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 font-semibold">{openCount} To Do</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">{reviewCount} In Review</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">{paidCount} Paid</span>
                  </div>
                  <button
                    onClick={() => { setChoreFilterKid(m.id); setKidId(m.id); setTab('chores'); }}
                    className="text-indigo-600 hover:text-indigo-800 font-bold"
                  >
                    Manage Chores →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'approvals' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-bold text-slate-500 uppercase mb-3">Chore Approvals ({pending.length})</h2>
            {pending.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 text-sm">No chores waiting for approval.</div>
            ) : (
              <div className="space-y-3">
                {pending.map((c) => {
                  const kid = state.members.find((m) => m.id === c.assignedTo);
                  return (
                    <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">{kid ? kid.avatar : '👤'}</span>
                        <div>
                          <div className="text-xs font-semibold text-indigo-600">{kid ? kid.name : ''} · {c.tier}</div>
                          <h3 className="font-bold text-slate-900">{c.title}</h3>
                          <div className="text-xs font-mono-num text-emerald-700 font-bold mt-0.5">Payout: {fmt(c.reward)}</div>
                          {c.proofUrl && <img src={c.proofUrl} alt="Chore proof" className="mt-2 h-24 rounded-lg border border-slate-200 object-cover" />}
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button onClick={() => onRejectChore(c.id)} className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold">Return</button>
                        <button onClick={() => onApproveChore(c.id)} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Approve &amp; Pay</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-500 uppercase mb-3">Cash Out Requests ({pendingCash.length})</h2>
            {pendingCash.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 text-sm">No pending cash-out requests.</div>
            ) : (
              <div className="space-y-3">
                {pendingCash.map((r) => {
                  const kid = state.members.find((m) => m.id === r.memberId);
                  return (
                    <div key={r.id} className="bg-white border border-orange-200 rounded-2xl p-5 shadow-sm flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-semibold text-orange-600">{kid ? kid.name : 'Kid'} wants to spend</div>
                        <div className="font-bold text-slate-900">{r.reason}</div>
                        <div className="text-xs font-mono-num font-bold text-slate-700">{fmt(r.amount)}</div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => onDeclineCashOut(r.id)} className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold">Decline</button>
                        <button onClick={() => onApproveCashOut(r.id)} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Approve Cash Out</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'chores' && (
        <div className="space-y-6">
          {/* Custom Chore Creator */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-bold text-slate-900">Assign New Chore</h3>
                <p className="text-xs text-slate-500">Calibrated to the $20/month ($5/week) allowance blueprint</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {state.members.map((m) => (
                  <button key={m.id} onClick={() => onLoadPack(m.id)} className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">
                    + $5/Wk Pack for {m.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input value={title} onChange={(e) => setTitle(e.target.value)} type="text" placeholder="Chore title..." className="sm:col-span-2 border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              <select value={kidId} onChange={(e) => setKidId(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm">
                {state.members.map((m) => <option key={m.id} value={m.id}>{m.avatar} {m.name}</option>)}
              </select>
              <input value={reward} onChange={(e) => setReward(e.target.value)} type="number" step="0.05" className="border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input type="checkbox" checked={photoRequired} onChange={(e) => setPhotoRequired(e.target.checked)} className="rounded" /> Require Photo Proof
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input type="checkbox" checked={requireApproval} onChange={(e) => setRequireApproval(e.target.checked)} className="rounded" /> Require Parent Approval
                </label>
              </div>
              <button
                onClick={() => {
                  if (!title.trim()) return;
                  onAddChore({ title: title.trim(), assignedTo: selectedKid?.id || kidId, reward: parseFloat(reward) || 0, photoRequired, requireApproval });
                  setTitle('');
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
              >
                Assign to {selectedKid?.name || 'Kid'}
              </button>
            </div>
          </div>

          {/* Assigned Chores by Kid */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-bold text-slate-900">Assigned Chores ({filteredChores.length})</h3>
                <p className="text-xs text-slate-500">Track who has each chore, re-open completed chores, or remove chores.</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setChoreFilterKid('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${choreFilterKid === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  All Kids ({state.chores.length})
                </button>
                {state.members.map((m) => {
                  const count = state.chores.filter((c) => c.assignedTo === m.id).length;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setChoreFilterKid(m.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${choreFilterKid === m.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                    >
                      {m.avatar} {m.name} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredChores.length === 0 ? (
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500">
                No chores assigned {choreFilterKid === 'all' ? 'yet' : 'to this child yet'}. Use the form above or click Assign in the catalog below.
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {filteredChores.map((c) => {
                  const kid = state.members.find((m) => m.id === c.assignedTo);
                  return (
                    <div key={c.id} className="border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xl shrink-0">{kid ? kid.avatar : '👤'}</span>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">{c.title}</div>
                          <div className="text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span className="font-semibold text-indigo-700">{kid ? kid.name : 'Unassigned'}</span>
                            <span>·</span>
                            <span>{c.frequency}</span>
                            <span>·</span>
                            <span className="font-mono-num font-bold text-emerald-700">{c.reward > 0 ? fmt(c.reward) : 'Habit'}</span>
                            {c.photoRequired && <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">📸 Photo</span>}
                            {c.requireApproval === false && <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">⚡ Auto-Pay</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`px-2 py-0.5 rounded-full font-semibold ${STATUS_STYLE[c.status] || 'bg-slate-100 text-slate-700'}`}>
                          {STATUS_TEXT[c.status] || c.status}
                        </span>
                        {c.status === 'pending_approval' && (
                          <button onClick={() => onApproveChore(c.id)} className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                            Approve
                          </button>
                        )}
                        {c.status === 'approved' && (
                          <button onClick={() => onReopenChore(c.id)} className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold">
                            Re-open
                          </button>
                        )}
                        <button onClick={() => onDeleteChore(c.id)} className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold" title="Remove chore">
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 28 Suggested Chores Catalog */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <h3 className="font-bold text-slate-900">28 Suggested $20/Mo Chores Catalog</h3>
                <p className="text-xs text-slate-500">Badges show who already has each chore assigned.</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-slate-600">Assigning to:</span>
                <select value={kidId} onChange={(e) => setKidId(e.target.value)} className="border border-slate-300 rounded-xl px-2.5 py-1.5 font-semibold text-slate-800">
                  {state.members.map((m) => <option key={m.id} value={m.id}>{m.avatar} {m.name}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-96 overflow-y-auto pr-1">
              {CHORE_CATALOG.map((item, idx) => {
                const assignedKids = state.members.filter((m) =>
                  state.chores.some((c) => c.title === item.title && c.assignedTo === m.id)
                );
                const targetId = selectedKid?.id || kidId;
                const alreadyForSelected = assignedKids.some((m) => m.id === targetId);
                return (
                  <div key={idx} className={`border rounded-xl p-3 flex items-center justify-between gap-2 text-xs ${alreadyForSelected ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200'}`}>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900">{item.emoji} {item.title}</div>
                      <div className="text-slate-500">{item.tier} · {fmt(item.reward)}</div>
                      {assignedKids.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {assignedKids.map((k) => (
                            <span key={k.id} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800 font-semibold text-[10px]">
                              ✓ {k.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => onAddChore({ title: item.title, assignedTo: targetId, reward: item.reward, photoRequired: item.photoRequired, requireApproval, tier: item.tier, frequency: item.frequency })}
                      className={`px-2.5 py-1.5 rounded-lg font-semibold shrink-0 transition ${
                        alreadyForSelected
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-800'
                      }`}
                    >
                      {alreadyForSelected ? `+ ${selectedKid?.name}` : `Assign to ${selectedKid?.name || 'Kid'}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'bank' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-2">Weekly Vault Interest Engine</h3>
              <p className="text-xs text-slate-500 mb-4">Reward kids for keeping money in The Vault and Savings Goals.</p>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Weekly Interest Rate (%)</label>
              <input type="number" step="0.5" min="0" max="10" value={state.weeklyInterestRate} onChange={(e) => onSetInterestRate(parseFloat(e.target.value) || 0)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num mb-4" />
              <button onClick={onPayInterest} className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition">Pay Weekly Interest Now</button>
            </div>
            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6">
              <h3 className="font-bold text-indigo-950 mb-2">12-Week Compound Simulator</h3>
              <p className="text-xs text-indigo-800 mb-4">If a child saves <strong>$20.00</strong> at <strong>{state.weeklyInterestRate}%/week</strong>:</p>
              <div className="text-3xl font-extrabold font-mono-num text-indigo-700 mb-1">${sim12Wk}</div>
              <p className="text-xs text-indigo-700">Projected balance after 12 weeks (+${(sim12Wk - 20).toFixed(2)} free interest earned)</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-3">Investment Plans (CDs)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-4">
              <input value={planTitle} onChange={(e) => setPlanTitle(e.target.value)} type="text" placeholder="Plan name (e.g. 14-Day CD)" className="sm:col-span-2 border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              <input value={planRate} onChange={(e) => setPlanRate(e.target.value)} type="number" placeholder="% Return" className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              <input value={planDays} onChange={(e) => setPlanDays(e.target.value)} type="number" placeholder="Days" className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              <input value={planMin} onChange={(e) => setPlanMin(e.target.value)} type="number" step="0.5" placeholder="Min $" className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            </div>
            <button onClick={() => { if (!planTitle.trim()) return; onCreatePlan({ title: planTitle.trim(), rate: parseFloat(planRate) || 5, durationDays: parseInt(planDays, 10) || 7, minAmount: parseFloat(planMin) || 1 }); setPlanTitle(''); }} className="mb-4 px-5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl py-2 text-xs">
              Create Plan
            </button>
            <div className="space-y-2 mb-4">
              {state.investmentOptions.map((opt) => (
                <div key={opt.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl text-xs">
                  <span><strong>{opt.title}</strong> · {opt.rate}% in {opt.durationDays} days (Min {fmt(opt.minAmount)})</span>
                  <button onClick={() => onDeletePlan(opt.id)} className="text-rose-600 font-bold">Delete</button>
                </div>
              ))}
            </div>
            {activeInvs.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Active Kid Investments</h4>
                {activeInvs.map((inv) => (
                  <div key={inv.id} className="flex justify-between items-center p-3 border border-slate-200 rounded-xl text-xs mb-2">
                    <span><strong>{inv.planTitle}</strong> · Principal {fmt(inv.principal)} (+{fmt(inv.interestAmount)})</span>
                    <button onClick={() => onBreakInvestment(inv.id)} className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold">Break Early</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'kids' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.members.map((m) => (
              <div key={m.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{m.avatar}</span>
                  <div>
                    <div className="font-bold text-slate-900">{m.name} (Age {m.age})</div>
                    <div className="text-xs text-slate-500">Kid Code: <span className="font-mono-num">{m.kidCode}</span></div>
                  </div>
                </div>
                <select value={m.ageGroup} onChange={(e) => onToggleAgeGroup(m.id, e.target.value)} className="border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-semibold">
                  <option value="kid">Kid Mode (Playful)</option>
                  <option value="teen">Teen Mode (Dark Fintech)</option>
                </select>
              </div>
            ))}
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-3">Add Child Profile</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input value={newKidName} onChange={(e) => setNewKidName(e.target.value)} type="text" placeholder="Child's name" className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              <input value={newKidAge} onChange={(e) => setNewKidAge(e.target.value)} type="number" min="5" max="18" className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              <select value={newKidMode} onChange={(e) => setNewKidMode(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm">
                <option value="kid">Kid Mode</option>
                <option value="teen">Teen Mode</option>
              </select>
              <button onClick={() => { if (!newKidName.trim()) return; onAddKid({ name: newKidName.trim(), age: parseInt(newKidAge, 10) || 10, ageGroup: newKidMode }); setNewKidName(''); }} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl py-2 text-sm">
                Add Child
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
