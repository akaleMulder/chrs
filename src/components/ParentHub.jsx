import { useEffect, useMemo, useRef, useState } from 'react';
import { CHORE_CATALOG } from '../data/choreCatalog';
import { LEARNING_GROUPS } from '../data/learningContent';
import { fmt } from '../utils/qr';
import Select from './Select';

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

const FREQ_MONTHLY_MULT = {
  Daily: 30,
  Weekly: 4.33,
  Weekend: 4.33,
  'One-Time': 1,
};

const FREQ_EFFORT_WEIGHT = {
  Daily: 1,
  Weekly: 3,
  Weekend: 5,
  'One-Time': 3,
};

function getKidShare(chore, scopedKidId) {
  if (!scopedKidId) return 1;
  if (Array.isArray(chore.rotation) && chore.rotation.length > 1) {
    return chore.rotation.includes(scopedKidId) ? 1 / chore.rotation.length : 0;
  }
  return chore.assignedTo === scopedKidId ? 1 : 0;
}

function calcChoreTotals(chores, scopedKidId = null) {
  let daily = 0;
  let weekly = 0;
  let oneTime = 0;
  let dailyCount = 0;
  let weeklyCount = 0;
  for (const c of chores) {
    const share = getKidShare(c, scopedKidId);
    if (share === 0) continue;
    const cap = c.frequency === 'Weekly' && c.weeklyLimit > 1 ? c.weeklyLimit : 1;
    const r = (Number(c.reward) || 0) * share * cap;
    if (c.frequency === 'Daily') {
      daily += r;
      dailyCount += 1;
    } else if (c.frequency === 'One-Time') {
      oneTime += r;
    } else {
      weekly += r;
      weeklyCount += 1;
    }
  }
  const monthlyEst = daily * 30 + weekly * 4.33 + oneTime;
  return { daily, weekly, oneTime, monthlyEst, dailyCount, weeklyCount };
}

function computeBudgetPlan(chores, targetBudget, { strategy, keepHabitZero, includeOneTime, scopedKidId }) {
  const budget = Math.max(0, Number(targetBudget) || 0);
  const eligible = chores.filter((c) => {
    if (!includeOneTime && c.frequency === 'One-Time') return false;
    if (keepHabitZero && (Number(c.reward) || 0) === 0) return false;
    return getKidShare(c, scopedKidId) > 0;
  });

  if (eligible.length === 0 || budget <= 0) {
    return { updates: {}, projectedMonthly: 0, count: eligible.length, avgByFreq: {} };
  }

  const updates = {};
  if (strategy === 'equal') {
    const monthlyPerChore = budget / eligible.length;
    for (const c of eligible) {
      const mult = (FREQ_MONTHLY_MULT[c.frequency] || 4.33) * (c.frequency === 'Weekly' && c.weeklyLimit > 1 ? c.weeklyLimit : 1);
      const share = getKidShare(c, scopedKidId) || 1;
      const raw = monthlyPerChore / (mult * share);
      updates[c.id] = Math.max(0.05, Math.round(raw * 20) / 20);
    }
  } else {
    let totalWeight = 0;
    const weights = eligible.map((c) => {
      const mult = (FREQ_MONTHLY_MULT[c.frequency] || 4.33) * (c.frequency === 'Weekly' && c.weeklyLimit > 1 ? c.weeklyLimit : 1);
      const ew = FREQ_EFFORT_WEIGHT[c.frequency] || 3;
      const share = getKidShare(c, scopedKidId) || 1;
      const w = ew * mult * share;
      totalWeight += w;
      return { c, ew };
    });
    const unitRate = totalWeight > 0 ? budget / totalWeight : 0;
    for (const { c, ew } of weights) {
      const raw = unitRate * ew;
      updates[c.id] = Math.max(0.05, Math.round(raw * 20) / 20);
    }
  }

  let projectedMonthly = 0;
  const freqBuckets = { Daily: [], Weekly: [], Weekend: [], 'One-Time': [] };
  for (const c of chores) {
    const share = getKidShare(c, scopedKidId);
    if (share === 0) continue;
    const r = c.id in updates ? updates[c.id] : (Number(c.reward) || 0);
    const mult = (FREQ_MONTHLY_MULT[c.frequency] || 4.33) * (c.frequency === 'Weekly' && c.weeklyLimit > 1 ? c.weeklyLimit : 1);
    projectedMonthly += r * mult * share;
    if (c.id in updates && freqBuckets[c.frequency]) {
      freqBuckets[c.frequency].push(r);
    }
  }

  const avgByFreq = {};
  for (const [k, arr] of Object.entries(freqBuckets)) {
    if (arr.length > 0) {
      avgByFreq[k] = arr.reduce((s, v) => s + v, 0) / arr.length;
    }
  }

  return { updates, projectedMonthly, count: eligible.length, avgByFreq };
}

export default function ParentHub({
  state,
  onSelectMember,
  onApproveChore,
  onRejectChore,
  onUpdateChore,
  onDeleteChore,
  onReopenChore,
  onRotateChore,
  onBulkResetChores,
  onBulkUpdateRewards,
  onAcceptSuggestion,
  onRejectSuggestion,
  onApproveGoalRequest,
  onRejectGoalRequest,
  onApproveCashOut,
  onDeclineCashOut,
  onAddChore,
  onLoadPack,
  onPayInterest,
  onUpdateStreakRule,
  onSetInterestRate,
  onCreatePlan,
  onUpdatePlan,
  onDeletePlan,
  onVaultTransfer,
  onInvest,
  onDismissQuizNotice,
  onMatureInvestment,
  onBreakInvestment,
  onToggleVacationMode,
  onUpdateFamilySettings,
  onUpdateKid,
  onDeleteKid,
  onAdjustBalance,
  onAddGoal,
  onDeleteGoal,
  onAddKid,
  onStartNewMonth,
  onImportState,
  syncInfo,
  onSyncPull,
  onSyncPush,
  onSaveSupabaseConfig,
  onClearSupabaseConfig,
  onOpenSetup,
  onOpenShare,
  onPrintFridge,
}) {
  const [tab, setTab] = useState('overview');
  const [sbUrlDraft, setSbUrlDraft] = useState(syncInfo?.source === 'local' ? (syncInfo?.url || '') : '');
  const [sbKeyDraft, setSbKeyDraft] = useState(syncInfo?.source === 'local' ? (syncInfo?.anonKey || '') : '');
  const [showSbForm, setShowSbForm] = useState(false);
  const [revealedCodes, setRevealedCodes] = useState({});
  const [rateDraft, setRateDraft] = useState(String(state.weeklyInterestRate ?? 2));
  const rateInputRef = useRef(null);
  useEffect(() => {
    if (document.activeElement !== rateInputRef.current) {
      setRateDraft(String(state.weeklyInterestRate ?? 0));
    }
  }, [state.weeklyInterestRate]);
  const [learningKidFilter, setLearningKidFilter] = useState('all');

  // New Chore Form
  const [showNewForm, setShowNewForm] = useState(true);
  const [showCatalog, setShowCatalog] = useState(true);
  const [title, setTitle] = useState('');
  const [selectedKidIds, setSelectedKidIds] = useState(() => (state.members[0]?.id ? [state.members[0].id] : []));
  const [assignMode, setAssignMode] = useState('each'); // 'each' | 'alternate'
  const [showBudgetPricer, setShowBudgetPricer] = useState(false);
  const [budgetInput, setBudgetInput] = useState(() =>
    String(state.members.reduce((s, m) => s + (Number(m.monthlyTarget) || 20), 0))
  );
  const [pricingStrategy, setPricingStrategy] = useState('weighted'); // 'weighted' | 'equal'
  const [keepHabitZero, setKeepHabitZero] = useState(true);
  const [includeOneTimeInBudget, setIncludeOneTimeInBudget] = useState(false);
  const [syncKidTargets, setSyncKidTargets] = useState(true);
  const [catalogKidId, setCatalogKidId] = useState(state.members[0]?.id || '');
  const [reward, setReward] = useState('0.75');
  const [frequency, setFrequency] = useState('Weekly');
  const [weeklyLimit, setWeeklyLimit] = useState('1');
  const [photoRequired, setPhotoRequired] = useState(false);
  const [requireApproval, setRequireApproval] = useState(true);

  // Chores Filters
  const [choreFilterKid, setChoreFilterKid] = useState('all');
  const [scopeFilter, setScopeFilter] = useState('all'); // 'all' | 'shared' | 'single'
  const [freqFilter, setFreqFilter] = useState('all'); // 'all' | 'Daily' | 'Weekly' | 'Weekend' | 'One-Time'
  const [choreSearch, setChoreSearch] = useState('');
  const [catalogSearch, setCatalogSearch] = useState('');

  const [planTitle, setPlanTitle] = useState('');
  const [planRate, setPlanRate] = useState('10');
  const [planDays, setPlanDays] = useState('14');
  const [planMin, setPlanMin] = useState('5');
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [editPlanTitle, setEditPlanTitle] = useState('');
  const [editPlanRate, setEditPlanRate] = useState('');
  const [editPlanDays, setEditPlanDays] = useState('');
  const [editPlanMin, setEditPlanMin] = useState('');
  const [parentActKidId, setParentActKidId] = useState('');
  const [parentActType, setParentActType] = useState('cd');
  const [parentActPlanId, setParentActPlanId] = useState('');
  const [parentActSource, setParentActSource] = useState('wallet');
  const [parentActAmt, setParentActAmt] = useState('');
  const [streakTargetDraft, setStreakTargetDraft] = useState(null);
  const [streakAmtDraft, setStreakAmtDraft] = useState(null);
  const [txKidFilter, setTxKidFilter] = useState('all');
  const [txTypeFilter, setTxTypeFilter] = useState('all');
  const [txQuery, setTxQuery] = useState('');

  const [newKidName, setNewKidName] = useState('');
  const [newKidAge, setNewKidAge] = useState('10');
  const [newKidMode, setNewKidMode] = useState('kid');

  const [familyNameInput, setFamilyNameInput] = useState(state.familyName);
  const [pinInput, setPinInput] = useState(state.parentPin);
  const [confirmDeleteKidId, setConfirmDeleteKidId] = useState(null);
  const [confirmNewMonth, setConfirmNewMonth] = useState(false);
  const [targetDrafts, setTargetDrafts] = useState({});
  const [ageDrafts, setAgeDrafts] = useState({});

  useEffect(() => {
    setFamilyNameInput(state.familyName);
    setPinInput(state.parentPin);
  }, [state.familyName, state.parentPin]);

  const [adjustKid, setAdjustKid] = useState(null);
  const [adjustAmt, setAdjustAmt] = useState('2.00');
  const [adjustType, setAdjustType] = useState('bonus');
  const [adjustNote, setAdjustNote] = useState('');

  const [goalKid, setGoalKid] = useState(null);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('25');
  const [goalEmoji, setGoalEmoji] = useState('🎯');

  const [sugComments, setSugComments] = useState({});
  const [sugRewards, setSugRewards] = useState({});
  const [goalComments, setGoalComments] = useState({});

  const [editingChore, setEditingChore] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editKidId, setEditKidId] = useState('');
  const [editReward, setEditReward] = useState('0.75');
  const [editFreq, setEditFreq] = useState('Weekly');
  const [editWeeklyLimit, setEditWeeklyLimit] = useState('1');
  const [editPhoto, setEditPhoto] = useState(false);
  const [editApproval, setEditApproval] = useState(true);
  const [editIsAlternating, setEditIsAlternating] = useState(false);
  const [editRotationIds, setEditRotationIds] = useState([]);

  // Catalog Assign Modal (asks for monetary value & kids before assigning)
  const [catalogModalItem, setCatalogModalItem] = useState(null);
  const [catTitle, setCatTitle] = useState('');
  const [catReward, setCatReward] = useState('0.75');
  const [catFreq, setCatFreq] = useState('Weekly');
  const [catWeeklyLimit, setCatWeeklyLimit] = useState('1');
  const [catKidIds, setCatKidIds] = useState([]);
  const [catMode, setCatMode] = useState('each'); // 'each' | 'alternate'
  const [catPhoto, setCatPhoto] = useState(false);
  const [catApproval, setCatApproval] = useState(true);

  const validSelectedKidIds = useMemo(() => {
    const valid = selectedKidIds.filter((id) => state.members.some((m) => m.id === id));
    return valid.length > 0 ? valid : (state.members[0]?.id ? [state.members[0].id] : []);
  }, [selectedKidIds, state.members]);

  const activeFilterKid = useMemo(
    () => (choreFilterKid === 'all' || state.members.some((m) => m.id === choreFilterKid) ? choreFilterKid : 'all'),
    [choreFilterKid, state.members]
  );

  const catalogKid = state.members.find((m) => m.id === catalogKidId) || state.members[0];
  const pending = state.chores.filter((c) => c.status === 'pending_approval');
  const pendingCash = state.payoutRequests.filter((r) => r.status === 'pending');
  const pendingSuggestions = (state.choreSuggestions || []).filter((s) => s.status === 'pending');
  const pendingGoalReqs = (state.goalRequests || []).filter((r) => r.status === 'pending');
  const activeInvs = state.investments.filter((i) => i.status === 'active');

  const kidScopedChores = useMemo(
    () =>
      activeFilterKid === 'all'
        ? state.chores
        : state.chores.filter((c) => c.assignedTo === activeFilterKid || (Array.isArray(c.rotation) && c.rotation.includes(activeFilterKid))),
    [state.chores, activeFilterKid]
  );

  const totals = useMemo(
    () => calcChoreTotals(kidScopedChores, activeFilterKid === 'all' ? null : activeFilterKid),
    [kidScopedChores, activeFilterKid]
  );

  const budgetPlan = useMemo(
    () =>
      computeBudgetPlan(kidScopedChores, budgetInput, {
        strategy: pricingStrategy,
        keepHabitZero,
        includeOneTime: includeOneTimeInBudget,
        scopedKidId: activeFilterKid === 'all' ? null : activeFilterKid,
      }),
    [kidScopedChores, budgetInput, pricingStrategy, keepHabitZero, includeOneTimeInBudget, activeFilterKid]
  );

  // Group chores by title + frequency + reward (or rotation) so shared chores appear in one compact row
  const groupedChores = useMemo(() => {
    const map = new Map();
    for (const c of state.chores) {
      const isRot = Array.isArray(c.rotation) && c.rotation.length > 1;
      const rotKey = isRot ? `rot:${c.rotation.join(',')}` : 'std';
      const cap = c.frequency === 'Weekly' && c.weeklyLimit > 1 ? c.weeklyLimit : 1;
      const key = `${c.title.trim().toLowerCase()}|${c.frequency || 'Weekly'}|${cap}|${Number(c.reward).toFixed(2)}|${rotKey}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          title: c.title,
          frequency: c.frequency || 'Weekly',
          weeklyLimit: cap,
          reward: Number(c.reward) || 0,
          tier: c.tier,
          photoRequired: c.photoRequired,
          requireApproval: c.requireApproval,
          isAlternating: isRot,
          rotation: isRot ? c.rotation : null,
          items: [],
        });
      }
      map.get(key).items.push(c);
    }

    const q = choreSearch.trim().toLowerCase();
    return Array.from(map.values())
      .map((g) => {
        const uniqueKidIds = new Set(
          g.isAlternating ? g.rotation : g.items.map((x) => x.assignedTo)
        );
        const isShared = !g.isAlternating && uniqueKidIds.size > 1;
        const visibleItems = activeFilterKid === 'all'
          ? g.items
          : g.items.filter((x) => x.assignedTo === activeFilterKid || (Array.isArray(x.rotation) && x.rotation.includes(activeFilterKid)));
        return { ...g, isShared, uniqueKidCount: uniqueKidIds.size, visibleItems };
      })
      .filter((g) => g.visibleItems.length > 0)
      .filter((g) => {
        if (scopeFilter === 'shared') return g.isShared;
        if (scopeFilter === 'single') return !g.isShared && !g.isAlternating;
        if (scopeFilter === 'alternating') return g.isAlternating;
        return true;
      })
      .filter((g) => (freqFilter === 'all' ? true : g.frequency === freqFilter))
      .filter((g) => (!q ? true : g.title.toLowerCase().includes(q)));
  }, [state.chores, activeFilterKid, scopeFilter, freqFilter, choreSearch]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return CHORE_CATALOG;
    return CHORE_CATALOG.filter((item) => item.title.toLowerCase().includes(q) || item.tier.toLowerCase().includes(q));
  }, [catalogSearch]);

  const todayIso = new Date().toISOString().slice(0, 10);
  const isInvestmentMatured = (inv) => {
    if (inv.maturityIso) return inv.maturityIso <= todayIso;
    if (!inv.maturityDate) return false;
    const parsed = new Date(inv.maturityDate);
    if (isNaN(parsed.getTime())) return false;
    return parsed.toISOString().slice(0, 10) <= todayIso;
  };
  const maturedInvs = activeInvs.filter(isInvestmentMatured);
  const totalApprovalsCount =
    pending.length + pendingCash.length + pendingSuggestions.length + pendingGoalReqs.length + maturedInvs.length;

  const totalLearningArticles = LEARNING_GROUPS.reduce((sum, g) => sum + g.items.length, 0);

  const unseenQuizMembers = state.members.filter((m) => m.fullQuiz?.unseenByParent);
  const tabs = [
    { id: 'overview', label: 'Budget & Overview' },
    { id: 'approvals', label: `Approvals (${totalApprovalsCount})` },
    { id: 'chores', label: `Chores & Assign (${state.chores.length})` },
    { id: 'bank', label: 'Bank & Interest' },
    { id: 'learning', label: unseenQuizMembers.length > 0 ? `Learning (${unseenQuizMembers.length})` : 'Learning' },
    { id: 'kids', label: 'Family & Settings' },
  ];



  const totalVaultAndGoals = useMemo(
    () =>
      state.members.reduce(
        (sum, m) => sum + (Number(m.savings) || 0) + (m.goals || []).reduce((gs, g) => gs + (Number(g.saved) || 0), 0),
        0
      ),
    [state.members]
  );

  const toggleKidSelection = (id) => {
    setSelectedKidIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `family-ledger-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && Array.isArray(parsed.members)) {
          onImportState(parsed);
        }
      } catch {
        // ignore invalid json
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const filterKidObj = activeFilterKid !== 'all' ? state.members.find((m) => m.id === activeFilterKid) : null;

  return (
    <main className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Parent Command Hub</h1>
          <p className="text-xs text-slate-500">{state.familyName} · Allowance &amp; Chore System</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onToggleVacationMode}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
              state.vacationMode ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            🌴 {state.vacationMode ? 'Vacation Mode: ON' : 'Vacation Mode: OFF'}
          </button>
          <button onClick={onPrintFridge} className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-bold">
            🖨️ Print Chart
          </button>
          <button onClick={onOpenShare} className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
            Share with Kids
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-5 border-b border-slate-200 pb-3">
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
        <div className="space-y-4">
          {(() => {
            const daysSince = (iso) => {
              if (!iso) return 999;
              const diff = (new Date().setHours(0, 0, 0, 0) - new Date(iso + 'T00:00:00').setHours(0, 0, 0, 0)) / 86400000;
              return Math.floor(diff);
            };
            const eligibleSavings = state.members.reduce((sum, m) => sum + (Number(m.savings) || 0) + (m.goals || []).reduce((gs, g) => gs + (Number(g.saved) || 0), 0), 0);
            const interestDue = eligibleSavings > 0 && daysSince(state.lastInterestPaidAt) >= 7;
            const dailyApproved = state.chores.filter((c) => c.frequency === 'Daily' && c.status === 'approved').length;
            const dailyResetDue = dailyApproved > 0 && daysSince(state.lastDailyResetAt) >= 1;
            const weeklyApproved = state.chores.filter((c) => c.frequency === 'Weekly' && (c.status === 'approved' || (c.weeklyDone || 0) > 0)).length;
            const weeklyResetDue = weeklyApproved > 0 && daysSince(state.lastWeeklyResetAt) >= 7;
            if (!interestDue && !dailyResetDue && !weeklyResetDue) return null;
            return (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-amber-900">
                  ⏰ Ready when you are:
                  {interestDue ? ` Weekly interest (${state.lastInterestPaidAt ? `${daysSince(state.lastInterestPaidAt)}d ago` : 'not paid yet'})` : ''}
                  {dailyResetDue ? ` · ${dailyApproved} daily chore${dailyApproved === 1 ? '' : 's'} to reset` : ''}
                  {weeklyResetDue ? ` · ${weeklyApproved} weekly chore${weeklyApproved === 1 ? '' : 's'} to reset` : ''}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {interestDue && (
                    <button onClick={onPayInterest} className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                      Pay Interest
                    </button>
                  )}
                  {dailyResetDue && (
                    <button onClick={() => onBulkResetChores('Daily')} className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                      Reset Daily
                    </button>
                  )}
                  {weeklyResetDue && (
                    <button onClick={() => onBulkResetChores('Weekly')} className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                      Reset Weekly
                    </button>
                  )}
                </div>
              </div>
            );
          })()}

          {unseenQuizMembers.length > 0 && (
            <div className="space-y-2">
              {unseenQuizMembers.map((m) => (
                <div key={`qn-${m.id}`} className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="text-emerald-800">
                    <strong>🎉 {m.avatar} {m.name} completed the {m.fullQuiz.total}-Question Money Quiz!</strong>{' '}
                    Score: <strong className="font-mono-num">{m.fullQuiz.score}/{m.fullQuiz.total} ({m.fullQuiz.pct}%)</strong> · {m.fullQuiz.completedAt}
                  </div>
                  <button
                    onClick={() => onDismissQuizNotice?.(m.id)}
                    className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                  >
                    Got it
                  </button>
                </div>
              ))}
            </div>
          )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.members.map((m) => {
            const pct = m.monthlyTarget > 0 ? Math.min(100, Math.round((m.monthlyEarned / m.monthlyTarget) * 100)) : 0;
            const kidChores = state.chores.filter((c) => c.assignedTo === m.id);
            const kidScoped = state.chores.filter((c) => c.assignedTo === m.id || (Array.isArray(c.rotation) && c.rotation.includes(m.id)));
            const kidTotals = calcChoreTotals(kidScoped, m.id);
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
                      <p className="text-xs text-slate-500">{m.ageGroup === 'teen' ? 'Teen Dark Fintech' : 'Kid Mode'}</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => { setAdjustKid(m); setAdjustAmt('2.00'); setAdjustType('bonus'); setAdjustNote(''); }}
                      className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold"
                    >
                      +/- Balance
                    </button>
                    <button onClick={() => setTab('kids')} className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold">
                      Edit Profile
                    </button>
                    <button onClick={() => onSelectMember(m.id)} className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold">
                      View As
                    </button>
                  </div>
                </div>
                {(() => {
                  const goalsTotal = (m.goals || []).reduce((gs, g) => gs + (Number(g.saved) || 0), 0);
                  const activeCdTotal = (state.investments || [])
                    .filter((inv) => inv.kidId === m.id && inv.status === 'active')
                    .reduce((s, inv) => s + (Number(inv.principal) || 0), 0);
                  const totalHeld = (Number(m.balance) || 0) + (Number(m.savings) || 0) + goalsTotal + activeCdTotal;
                  return (
                    <>
                      <div className="grid grid-cols-3 gap-2 mb-2 text-sm">
                        <div className="bg-slate-50 rounded-xl p-2.5">
                          <div className="text-[11px] text-slate-500">Wallet</div>
                          <div className="font-mono-num font-bold text-slate-900">{fmt(m.balance)}</div>
                        </div>
                        <div className="bg-emerald-50 rounded-xl p-2.5">
                          <div className="text-[11px] text-emerald-700">The Vault</div>
                          <div className="font-mono-num font-bold text-emerald-700">{fmt(m.savings)}</div>
                        </div>
                        <div className="bg-indigo-50 rounded-xl p-2.5">
                          <div className="text-[11px] text-indigo-700">Goals</div>
                          <div className="font-mono-num font-bold text-indigo-700">{fmt(goalsTotal)}</div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5 mb-3">
                        <span className="font-semibold text-amber-800">
                          Total Held{activeCdTotal > 0 ? ` (incl. ${fmt(activeCdTotal)} in CDs)` : ''}
                        </span>
                        <span className="font-mono-num font-extrabold text-amber-900">{fmt(totalHeld)}</span>
                      </div>
                    </>
                  );
                })()}
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Monthly Budget Pacing</span>
                  <span className="font-mono-num">{fmt(m.monthlyEarned)} / {fmt(m.monthlyTarget)} ({pct}%)</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-3">
                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <div className="bg-slate-50 rounded-xl px-3 py-2 mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                  <span>Chore Run-Rate:</span>
                  <span className="font-mono-num font-semibold text-slate-800">
                    Daily {fmt(kidTotals.daily)} · Weekly {fmt(kidTotals.weekly)} · Est. Mo {fmt(kidTotals.monthlyEst)}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 font-semibold">{openCount} To Do</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">{reviewCount} In Review</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">{paidCount} Paid</span>
                  </div>
                  <button
                    onClick={() => { setChoreFilterKid(m.id); setCatalogKidId(m.id); setSelectedKidIds([m.id]); setTab('chores'); }}
                    className="text-indigo-600 hover:text-indigo-800 font-bold"
                  >
                    Manage Chores →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        {Array.isArray(state.monthlyHistory) && state.monthlyHistory.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
            <h3 className="font-bold text-slate-900 text-sm mb-3">📅 Past Months Recap</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              {state.monthlyHistory.slice(0, 6).map((snap) => (
                <div key={snap.id} className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{snap.monthLabel}</span>
                    <span className="font-mono-num font-extrabold text-emerald-700">{fmt(snap.totalEarned)}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 space-y-0.5">
                    {(snap.byKid || []).map((k) => (
                      <div key={k.id} className="flex justify-between">
                        <span>{k.avatar} {k.name}</span>
                        <span className="font-mono-num">{fmt(k.earned)} / {fmt(k.target)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      )}

      {tab === 'approvals' && (
        <div className="space-y-6">
          {/* Unified Approvals Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              { label: 'Chores', count: pending.length, tone: 'emerald' },
              { label: 'Cash Outs', count: pendingCash.length, tone: 'orange' },
              { label: 'Chore Ideas', count: pendingSuggestions.length, tone: 'indigo' },
              { label: 'Goal Requests', count: pendingGoalReqs.length, tone: 'rose' },
              { label: 'Ready CDs', count: maturedInvs.length, tone: 'amber' },
            ].map((item) => (
              <div
                key={item.label}
                className={`rounded-2xl border p-3 text-center ${
                  item.count > 0 ? 'bg-white border-indigo-200 shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                <div className={`text-xl font-extrabold font-mono-num ${item.count > 0 ? 'text-slate-900' : 'text-slate-400'}`}>
                  {item.count}
                </div>
                <div className="text-[11px] font-semibold uppercase tracking-wide mt-0.5">{item.label}</div>
              </div>
            ))}
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-500 uppercase mb-3">Chore Approvals ({pending.length})</h2>
            {pending.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-500 text-sm">No chores waiting for approval.</div>
            ) : (
              <div className="space-y-2.5">
                {pending.map((c) => {
                  const kid = state.members.find((m) => m.id === c.assignedTo);
                  return (
                    <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
              <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-500 text-sm">No pending cash-out requests.</div>
            ) : (
              <div className="space-y-2.5">
                {pendingCash.map((r) => {
                  const kid = state.members.find((m) => m.id === r.memberId);
                  return (
                    <div key={r.id} className="bg-white border border-orange-200 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4">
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

          <div>
            <h2 className="text-sm font-bold text-slate-500 uppercase mb-3">Kid Chore Suggestions ({pendingSuggestions.length})</h2>
            {pendingSuggestions.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-500 text-sm">No chore suggestions from kids right now.</div>
            ) : (
              <div className="space-y-2.5">
                {pendingSuggestions.map((s) => {
                  const kid = state.members.find((m) => m.id === s.memberId);
                  const rewardVal = sugRewards[s.id] ?? String(s.suggestedReward);
                  const commentVal = sugComments[s.id] ?? '';
                  return (
                    <div key={s.id} className="bg-white border border-indigo-200 rounded-2xl p-4 shadow-sm space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span className="text-2xl">{kid ? kid.avatar : '👤'}</span>
                          <div>
                            <div className="text-xs font-semibold text-indigo-600">{kid ? kid.name : 'Kid'} suggested a {s.frequency} chore</div>
                            <h3 className="font-bold text-slate-900">{s.title}</h3>
                            {s.note && <p className="text-xs text-slate-600 mt-0.5">&ldquo;{s.note}&rdquo;</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-slate-500 font-semibold">Reward ($):</span>
                          <input
                            type="number"
                            step="0.05"
                            value={rewardVal}
                            onChange={(e) => setSugRewards((prev) => ({ ...prev, [s.id]: e.target.value }))}
                            className="w-20 border border-slate-300 rounded-lg px-2 py-1 font-mono-num font-bold text-right"
                          />
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={commentVal}
                          onChange={(e) => setSugComments((prev) => ({ ...prev, [s.id]: e.target.value }))}
                          placeholder="Optional comment for your child (required if declining)..."
                          className="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                        />
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => onRejectSuggestion(s.id, commentVal)}
                            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold"
                          >
                            Decline
                          </button>
                          <button
                            onClick={() => onAcceptSuggestion(s.id, parseFloat(rewardVal) || 0, commentVal)}
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                          >
                            Accept &amp; Add Chore
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-500 uppercase mb-3">Goal Edit &amp; Delete Requests ({pendingGoalReqs.length})</h2>
            {pendingGoalReqs.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-500 text-sm">No goal change requests right now.</div>
            ) : (
              <div className="space-y-2.5">
                {pendingGoalReqs.map((r) => {
                  const kid = state.members.find((m) => m.id === r.memberId);
                  const commentVal = goalComments[r.id] ?? '';
                  return (
                    <div key={r.id} className={`bg-white border rounded-2xl p-4 shadow-sm space-y-3 ${r.action === 'delete' ? 'border-rose-200' : 'border-indigo-200'}`}>
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">{kid ? kid.avatar : '👤'}</span>
                        <div>
                          <div className={`text-xs font-semibold ${r.action === 'delete' ? 'text-rose-600' : 'text-indigo-600'}`}>
                            {kid ? kid.name : 'Kid'} wants to {r.action === 'delete' ? 'delete' : 'edit'} a savings goal
                          </div>
                          <h3 className="font-bold text-slate-900">
                            {r.action === 'delete'
                              ? `${r.currentEmoji || '🎯'} ${r.currentTitle} (Saved: ${fmt(r.savedAmount)})`
                              : `${r.currentTitle} (${fmt(r.currentTarget)}) → ${r.emoji} ${r.title} (${fmt(r.target)})`}
                          </h3>
                          {r.action === 'delete' && r.savedAmount > 0 && (
                            <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                              Approving returns {fmt(r.savedAmount)} back to {kid ? kid.name : 'their'}&apos;s wallet.
                            </p>
                          )}
                          {r.note && <p className="text-xs text-slate-600 mt-0.5">&ldquo;{r.note}&rdquo;</p>}
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={commentVal}
                          onChange={(e) => setGoalComments((prev) => ({ ...prev, [r.id]: e.target.value }))}
                          placeholder="Optional comment for your child (required if declining)..."
                          className="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
                        />
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => onRejectGoalRequest(r.id, commentVal)}
                            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold"
                          >
                            Decline
                          </button>
                          <button
                            onClick={() => onApproveGoalRequest(r.id, commentVal)}
                            className={`px-4 py-2 rounded-xl text-white text-xs font-bold ${
                              r.action === 'delete' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                            }`}
                          >
                            {r.action === 'delete' ? 'Approve Delete' : 'Approve Edit'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-500 uppercase mb-3">Matured Investment CDs ({maturedInvs.length})</h2>
            {maturedInvs.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-500 text-sm">
                No investment CDs ready for payout right now.{activeInvs.length > 0 ? ` (${activeInvs.length} active in Bank & Interest.)` : ''}
              </div>
            ) : (
              <div className="space-y-2.5">
                {maturedInvs.map((inv) => {
                  const kid = state.members.find((m) => m.id === inv.kidId);
                  return (
                    <div key={inv.id} className="bg-white border border-amber-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-semibold text-amber-700">{kid ? `${kid.avatar} ${kid.name}` : 'Kid'} · CD Ready for Payout</div>
                        <h3 className="font-bold text-slate-900">{inv.planTitle}</h3>
                        <div className="text-xs font-mono-num text-slate-700 mt-0.5">
                          Principal {fmt(inv.principal)} + <strong className="text-emerald-700">{fmt(inv.interestAmount)} interest</strong> = <strong>{fmt(inv.principal + inv.interestAmount)}</strong>
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button onClick={() => onBreakInvestment(inv.id)} className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold">Break Early</button>
                        <button onClick={() => onMatureInvestment(inv.id)} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Approve &amp; Pay</button>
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
        <div className="space-y-4">
          {(() => {
            const sr = state.streakRule || { target: 5, mode: 'double', fixedAmount: 1 };
            const enabledCount = state.chores.filter((c) => c.streakBonusEnabled).length;
            return (
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <span>🔥 Family Streak Bonus Rule</span>
                    <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[11px] font-bold">{enabledCount} enabled</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Tap the <strong>🔥</strong> button on any chore below to opt it in. Streaks never wipe on missed days or Vacation Mode.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className="font-semibold text-slate-700">Every</span>
                  <input
                    type="number"
                    min="2"
                    max="30"
                    step="1"
                    value={streakTargetDraft !== null ? streakTargetDraft : String(sr.target ?? 5)}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setStreakTargetDraft(raw);
                      const v = parseInt(raw, 10);
                      if (!isNaN(v) && v >= 2 && v <= 30) onUpdateStreakRule?.({ target: v });
                    }}
                    onBlur={() => {
                      const v = parseInt(streakTargetDraft, 10);
                      if (!isNaN(v)) {
                        const clamped = Math.min(30, Math.max(2, v));
                        onUpdateStreakRule?.({ target: clamped });
                      }
                      setStreakTargetDraft(null);
                    }}
                    className="w-14 border border-orange-200 bg-white rounded-lg px-2 py-1.5 text-xs font-mono-num font-bold text-center"
                  />
                  <span className="font-semibold text-slate-700">approvals →</span>
                  <div className="w-44">
                    <Select
                      value={sr.mode || 'double'}
                      onChange={(e) => onUpdateStreakRule?.({ mode: e.target.value })}
                    >
                      <option value="double">Double Reward (+1×)</option>
                      <option value="fixed">Fixed $ Bonus</option>
                    </Select>
                  </div>
                  {(sr.mode || 'double') === 'fixed' && (
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-slate-700">+$</span>
                      <input
                        type="number"
                        min="0.1"
                        step="0.25"
                        value={streakAmtDraft !== null ? streakAmtDraft : String(sr.fixedAmount ?? 1)}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setStreakAmtDraft(raw);
                          if (raw === '' || raw === '.') return;
                          const v = parseFloat(raw);
                          if (!isNaN(v) && v >= 0) onUpdateStreakRule?.({ fixedAmount: v });
                        }}
                        onBlur={() => {
                          const v = parseFloat(streakAmtDraft);
                          if (!isNaN(v) && v >= 0) onUpdateStreakRule?.({ fixedAmount: v });
                          setStreakAmtDraft(null);
                        }}
                        className="w-20 border border-orange-200 bg-white rounded-lg px-2 py-1.5 text-xs font-mono-num font-bold"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
          {/* Monetary Value Summary Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Daily Chores Value</div>
              <div className="text-xl font-extrabold font-mono-num text-slate-900 mt-0.5">{fmt(totals.daily)}<span className="text-xs font-normal text-slate-400"> / day</span></div>
              <div className="text-[11px] text-slate-500 mt-0.5">{totals.dailyCount} daily chore{totals.dailyCount === 1 ? '' : 's'}</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Weekly &amp; Weekend (1×/wk)</div>
              <div className="text-xl font-extrabold font-mono-num text-slate-900 mt-0.5">{fmt(totals.weekly)}<span className="text-xs font-normal text-slate-400"> / wk</span></div>
              <div className="text-[11px] text-slate-500 mt-0.5">{totals.weeklyCount} weekly/wknd chore{totals.weeklyCount === 1 ? '' : 's'}</div>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 shadow-sm">
              <div className="flex items-center justify-between gap-1">
                <div className="text-[11px] font-semibold text-indigo-700 uppercase">Est. Monthly Value</div>
                <button
                  onClick={() => {
                    const defaultB = filterKidObj
                      ? filterKidObj.monthlyTarget
                      : state.members.reduce((s, m) => s + (Number(m.monthlyTarget) || 20), 0);
                    setBudgetInput(String(defaultB));
                    setShowBudgetPricer((v) => !v);
                  }}
                  className="px-2 py-0.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold transition"
                >
                  ⚖️ Auto-Price
                </button>
              </div>
              <div className="text-xl font-extrabold font-mono-num text-indigo-800 mt-0.5">{fmt(totals.monthlyEst)}<span className="text-xs font-normal text-indigo-500"> / mo</span></div>
              <div className="text-[11px] text-indigo-700 mt-0.5">
                {filterKidObj
                  ? `vs ${fmt(filterKidObj.monthlyTarget)} target`
                  : `vs ${fmt(state.members.reduce((s, m) => s + (Number(m.monthlyTarget) || 20), 0))} combined target`}
              </div>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 shadow-sm">
              <div className="text-[11px] font-semibold text-emerald-700 uppercase">One-Time &amp; Scope</div>
              <div className="text-xl font-extrabold font-mono-num text-emerald-800 mt-0.5">{fmt(totals.oneTime)}</div>
              <div className="text-[11px] text-emerald-700 mt-0.5">
                {groupedChores.length} unique chore{groupedChores.length === 1 ? '' : 's'} shown
              </div>
            </div>
          </div>

          {/* Collapsible Monthly Budget Auto-Pricer */}
          {showBudgetPricer && (
            <div className="bg-gradient-to-br from-indigo-50 to-sky-50 border border-indigo-200 rounded-2xl p-4 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-indigo-950 text-sm">⚖️ Monthly Budget Auto-Pricer</h3>
                  <p className="text-xs text-indigo-700">
                    Automatically calculate chore payouts for <strong>{filterKidObj ? filterKidObj.name : 'All Kids'}</strong> based on chore count and cadence (Daily = 30×/mo, Weekly &amp; Weekend = 4.33×/mo).
                  </p>
                </div>
                <button onClick={() => setShowBudgetPricer(false)} className="text-xs font-bold text-indigo-700 hover:underline">Close</button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="block text-[11px] font-bold text-indigo-900 mb-1">
                    Target Monthly Budget ($)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={budgetInput}
                    onChange={(e) => setBudgetInput(e.target.value)}
                    className="w-full bg-white border border-indigo-200 rounded-xl px-3 py-2 text-sm font-mono-num font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-indigo-900 mb-1">Pricing Strategy</label>
                  <Select value={pricingStrategy} onChange={(e) => setPricingStrategy(e.target.value)} className="bg-white border-indigo-200">
                    <option value="weighted">Smart Cadence Weights (Wknd &gt; Wk &gt; Daily)</option>
                    <option value="equal">Equal Monthly Share per Chore</option>
                  </Select>
                </div>
                <button
                  onClick={() => {
                    const targetNum = Math.max(1, parseFloat(budgetInput) || 20);
                    let targetPatch = null;
                    if (syncKidTargets) {
                      if (filterKidObj) {
                        targetPatch = { [filterKidObj.id]: targetNum };
                      } else if (state.members.length > 0) {
                        const perKid = +(targetNum / state.members.length).toFixed(2);
                        targetPatch = {};
                        state.members.forEach((m) => { targetPatch[m.id] = perKid; });
                      }
                    }
                    onBulkUpdateRewards(budgetPlan.updates, targetPatch);
                  }}
                  disabled={budgetPlan.count === 0}
                  className="py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold transition"
                >
                  Apply to {budgetPlan.count} Chore{budgetPlan.count === 1 ? '' : 's'}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
                <div className="flex flex-wrap gap-4 text-indigo-900">
                  <label className="flex items-center gap-1.5">
                    <input type="checkbox" checked={keepHabitZero} onChange={(e) => setKeepHabitZero(e.target.checked)} className="rounded" /> Keep $0 Habit chores at $0
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input type="checkbox" checked={includeOneTimeInBudget} onChange={(e) => setIncludeOneTimeInBudget(e.target.checked)} className="rounded" /> Include One-Time chores
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input type="checkbox" checked={syncKidTargets} onChange={(e) => setSyncKidTargets(e.target.checked)} className="rounded" /> Sync kid monthly target(s)
                  </label>
                </div>
                <div className="font-mono-num text-indigo-950 font-semibold">
                  Preview: <strong>{fmt(budgetPlan.projectedMonthly)}/mo</strong>
                  {Object.keys(budgetPlan.avgByFreq).length > 0 && (
                    <span className="text-indigo-700 font-normal ml-2">
                      ({Object.entries(budgetPlan.avgByFreq).map(([k, v]) => `${k} ~${fmt(v)}`).join(' · ')})
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Grouped Compact Assigned Chores */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => {
                    setChoreFilterKid('all');
                    setBudgetInput(String(state.members.reduce((s, m) => s + (Number(m.monthlyTarget) || 20), 0)));
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeFilterKid === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  All Kids ({state.chores.length})
                </button>
                {state.members.map((m) => {
                  const count = state.chores.filter((c) => c.assignedTo === m.id || (Array.isArray(c.rotation) && c.rotation.includes(m.id))).length;
                  return (
                    <button
                      key={m.id}
                      onClick={() => {
                        setChoreFilterKid(m.id);
                        setBudgetInput(String(m.monthlyTarget || 20));
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeFilterKid === m.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                    >
                      {m.avatar} {m.name} ({count})
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button onClick={() => onBulkResetChores('Daily')} className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">
                  ↻ Reset Daily
                </button>
                <button onClick={() => onBulkResetChores('Weekly')} className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">
                  ↻ Reset Weekly
                </button>
                <button onClick={() => onBulkResetChores('Weekend')} className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">
                  ↻ Reset Weekend
                </button>
              </div>
            </div>

            {/* Compact Filter Row */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1">
              <input
                type="text"
                value={choreSearch}
                onChange={(e) => setChoreSearch(e.target.value)}
                placeholder="Search assigned chores..."
                className="sm:col-span-2 border border-slate-300 rounded-xl px-3 py-1.5 text-xs"
              />
              <Select value={scopeFilter} onChange={(e) => setScopeFilter(e.target.value)} className="py-1.5 text-xs font-semibold">
                <option value="all">All Assignments</option>
                <option value="shared">Shared (2+ Kids)</option>
                <option value="alternating">Alternating (Turns)</option>
                <option value="single">Single Kid Only</option>
              </Select>
              <Select value={freqFilter} onChange={(e) => setFreqFilter(e.target.value)} className="py-1.5 text-xs font-semibold">
                <option value="all">All Frequencies</option>
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Weekend">Weekend (1×/wknd)</option>
                <option value="One-Time">One-Time</option>
              </Select>
            </div>

            {groupedChores.length === 0 ? (
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500">
                No chores match your current filters. Use <strong>+ Assign New Chore</strong> or the <strong>Catalog</strong> below.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {groupedChores.map((g) => {
                  const normGroupTitle = g.title.trim().toLowerCase();
                  const unassignedKids = g.isAlternating
                    ? []
                    : state.members.filter(
                        (m) =>
                          !state.chores.some(
                            (x) =>
                              x.title.trim().toLowerCase() === normGroupTitle &&
                              (x.assignedTo === m.id || (Array.isArray(x.rotation) && x.rotation.includes(m.id)))
                          )
                      );
                  const rotNames = g.isAlternating
                    ? g.rotation.map((id) => state.members.find((m) => m.id === id)?.name || 'Kid').join(' → ')
                    : '';
                  return (
                    <div key={g.key} className="px-3.5 py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-2 hover:bg-slate-50/70 transition text-xs">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-slate-900">{g.title}</span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold text-[10px]">
                            {g.frequency === 'Weekend'
                              ? 'Weekend (1×)'
                              : g.frequency === 'Weekly' && g.weeklyLimit > 1
                                ? `Weekly (Max ${g.weeklyLimit}×/wk)`
                                : g.frequency}
                          </span>
                          <span className="font-mono-num font-bold text-emerald-700">{g.reward > 0 ? fmt(g.reward) : 'Habit'}</span>
                          <span className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                            g.isAlternating
                              ? 'bg-purple-100 text-purple-800'
                              : g.isShared
                                ? 'bg-indigo-100 text-indigo-800'
                                : 'bg-sky-50 text-sky-700'
                          }`}>
                            {g.isAlternating
                              ? `⇄ Alternates (${rotNames})`
                              : g.isShared
                                ? `Shared (${g.uniqueKidCount} kids)`
                                : `Only ${state.members.find((m) => m.id === g.items[0]?.assignedTo)?.name || '1 kid'}`}
                          </span>
                          {g.photoRequired && <span title="Photo proof required" className="text-[11px]">📸</span>}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {g.visibleItems.map((c) => {
                          const kid = state.members.find((m) => m.id === c.assignedTo);
                          const isRot = Array.isArray(c.rotation) && c.rotation.length > 1;
                          return (
                            <div key={c.id} className="inline-flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-2 py-1 shadow-2xs">
                              {isRot && <span className="text-[10px] font-bold text-purple-700">Turn:</span>}
                              <span>{kid ? kid.avatar : '👤'}</span>
                              <span className="font-semibold text-slate-800">{kid ? kid.name : ''}</span>
                              <button
                                onClick={() => onUpdateChore(c.id, { streakBonusEnabled: !c.streakBonusEnabled })}
                                title={c.streakBonusEnabled ? 'Streak Bonus ON (click to turn off)' : 'Enable Streak Bonus for this chore'}
                                className={`px-1.5 py-0.5 rounded font-bold text-[10px] transition ${
                                  c.streakBonusEnabled
                                    ? 'bg-orange-100 text-orange-700 ring-1 ring-orange-300'
                                    : 'bg-slate-100 text-slate-400 hover:text-orange-600'
                                }`}
                              >
                                🔥{c.streak > 0 ? c.streak : ''}
                              </button>
                              {c.frequency === 'Weekly' && c.weeklyLimit > 1 && (
                                <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono-num font-bold text-[10px]">
                                  {c.weeklyDone || 0}/{c.weeklyLimit}
                                </span>
                              )}
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${STATUS_STYLE[c.status] || 'bg-slate-100'}`}>
                                {STATUS_TEXT[c.status] || c.status}
                              </span>
                              {c.status === 'pending_approval' && (
                                <button onClick={() => onApproveChore(c.id)} className="px-1.5 py-0.5 rounded bg-emerald-600 text-white font-bold text-[10px]" title="Approve & Pay">
                                  ✓
                                </button>
                              )}
                              {(c.status === 'approved' || (c.weeklyDone || 0) > 0) && (
                                <button onClick={() => onReopenChore(c.id)} className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold text-[10px]" title={isRot ? 'Reset & pass turn' : 'Reset chore'}>
                                  ↻
                                </button>
                              )}
                              {isRot && (
                                <button onClick={() => onRotateChore(c.id)} className="px-1.5 py-0.5 rounded bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-[10px]" title="Pass turn to next kid">
                                  ⇄ Next
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  const hasRot = Array.isArray(c.rotation) && c.rotation.length > 1;
                                  setEditingChore(c);
                                  setEditTitle(c.title);
                                  setEditKidId(c.assignedTo);
                                  setEditIsAlternating(hasRot);
                                  setEditRotationIds(hasRot ? c.rotation : [c.assignedTo]);
                                  setEditReward(String(c.reward));
                                  setEditFreq(c.frequency || 'Weekly');
                                  setEditWeeklyLimit(String(c.weeklyLimit > 1 ? c.weeklyLimit : 1));
                                  setEditPhoto(Boolean(c.photoRequired));
                                  setEditApproval(c.requireApproval !== false);
                                }}
                                className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px]"
                                title="Edit chore"
                              >
                                Edit
                              </button>
                              <button onClick={() => onDeleteChore(c.id)} className="text-rose-500 hover:text-rose-700 font-bold px-1" title="Remove">
                                ✕
                              </button>
                            </div>
                          );
                        })}
                        {unassignedKids.map((uk) => (
                          <button
                            key={uk.id}
                            onClick={() => onAddChore({ title: g.title, assignedTo: uk.id, reward: g.reward, photoRequired: g.photoRequired, requireApproval: g.requireApproval ?? true, tier: g.tier, frequency: g.frequency, weeklyLimit: g.weeklyLimit })}
                            className="px-2 py-1 rounded-lg border border-dashed border-slate-300 hover:border-indigo-400 hover:text-indigo-700 text-slate-500 font-semibold text-[11px]"
                            title={`Also assign to ${uk.name}`}
                          >
                            + {uk.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Collapsible Assign New Chore */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button onClick={() => setShowNewForm((v) => !v)} className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <span>{showNewForm ? '▾' : '▸'} Assign New Custom Chore</span>
              </button>
              <div className="flex flex-wrap gap-1.5">
                {state.members.map((m) => (
                  <button key={m.id} onClick={() => onLoadPack(m.id)} className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">
                    + $5/Wk Pack ({m.name})
                  </button>
                ))}
              </div>
            </div>
            {showNewForm && (
              <div className="mt-3 pt-3 border-t border-slate-100 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                  <input value={title} onChange={(e) => setTitle(e.target.value)} type="text" placeholder="Chore title..." className="sm:col-span-2 border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                  <Select value={frequency} onChange={(e) => setFrequency(e.target.value)}>
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Weekend">Weekend (1×/wknd)</option>
                    <option value="One-Time">One-Time</option>
                  </Select>
                  <input value={reward} onChange={(e) => setReward(e.target.value)} type="number" step="0.05" placeholder="Reward ($)" className="border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num" />
                  <button
                    onClick={() => {
                      if (!title.trim() || validSelectedKidIds.length === 0) return;
                      const cap = frequency === 'Weekly' ? parseInt(weeklyLimit, 10) || 1 : 1;
                      const parsedReward = Math.max(0, parseFloat(reward) || 0);
                      if (assignMode === 'alternate' && validSelectedKidIds.length > 1) {
                        onAddChore({ title: title.trim(), rotation: validSelectedKidIds, reward: parsedReward, frequency, weeklyLimit: cap, photoRequired, requireApproval });
                      } else {
                        onAddChore({ title: title.trim(), assignedIds: validSelectedKidIds, reward: parsedReward, frequency, weeklyLimit: cap, photoRequired, requireApproval });
                      }
                      setTitle('');
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                  >
                    {assignMode === 'alternate' && validSelectedKidIds.length > 1
                      ? `⇄ Alternate (${validSelectedKidIds.length})`
                      : `Assign (${validSelectedKidIds.length})`}
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-600">Assign to:</span>
                    {state.members.map((m) => {
                      const active = validSelectedKidIds.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleKidSelection(m.id)}
                          className={`px-2.5 py-1 rounded-lg font-bold border transition ${
                            active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-300'
                          }`}
                        >
                          {m.avatar} {m.name}
                        </button>
                      );
                    })}
                    {validSelectedKidIds.length > 1 && (
                      <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden ml-1">
                        <button
                          type="button"
                          onClick={() => setAssignMode('each')}
                          className={`px-2 py-1 text-[11px] font-bold ${assignMode === 'each' ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'}`}
                        >
                          Each Kid
                        </button>
                        <button
                          type="button"
                          onClick={() => setAssignMode('alternate')}
                          className={`px-2 py-1 text-[11px] font-bold ${assignMode === 'alternate' ? 'bg-purple-600 text-white' : 'bg-white text-slate-600'}`}
                        >
                          ⇄ Alternate Turns
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {frequency === 'Weekly' && (
                      <div className="flex items-center gap-1.5">
                        <label className="font-semibold text-slate-600">Times / week:</label>
                        <input
                          type="number"
                          min="1"
                          max="14"
                          step="1"
                          value={weeklyLimit}
                          onChange={(e) => setWeeklyLimit(e.target.value)}
                          onBlur={() => {
                            const n = parseInt(weeklyLimit, 10);
                            setWeeklyLimit(String(isNaN(n) || n < 1 ? 1 : Math.min(14, n)));
                          }}
                          className="w-16 border border-slate-300 bg-white rounded-lg px-2 py-1 text-xs font-mono-num font-semibold text-center"
                        />
                      </div>
                    )}
                    <label className="flex items-center gap-1.5 text-slate-600">
                      <input type="checkbox" checked={photoRequired} onChange={(e) => setPhotoRequired(e.target.checked)} className="rounded" /> Photo Proof
                    </label>
                    <label className="flex items-center gap-1.5 text-slate-600">
                      <input type="checkbox" checked={requireApproval} onChange={(e) => setRequireApproval(e.target.checked)} className="rounded" /> Parent Approval
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Collapsible 28 Suggested Chores Catalog */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button onClick={() => setShowCatalog((v) => !v)} className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <span>{showCatalog ? '▾' : '▸'} 28 Suggested Chores Catalog</span>
              </button>
              {showCatalog && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Filter catalog..."
                    className="border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs"
                  />
                </div>
              )}
            </div>
            {showCatalog && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-80 overflow-y-auto pr-1 mt-3 pt-3 border-t border-slate-100">
                {filteredCatalog.map((item, idx) => {
                  const normItem = item.title.trim().toLowerCase();
                  const matchingChores = state.chores.filter((c) => c.title.trim().toLowerCase() === normItem);
                  const isAlternating = matchingChores.some((c) => Array.isArray(c.rotation) && c.rotation.length > 1);
                  const assignedKids = state.members.filter((m) =>
                    matchingChores.some((c) => c.assignedTo === m.id || (Array.isArray(c.rotation) && c.rotation.includes(m.id)))
                  );
                  const allAssigned = state.members.length > 0 && assignedKids.length >= state.members.length;
                  return (
                    <div key={idx} className={`border rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs ${assignedKids.length > 0 ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200'}`}>
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 truncate">{item.emoji} {item.title}</div>
                        <div className="text-slate-500 flex flex-wrap items-center gap-1.5">
                          <span>{item.frequency === 'Weekend' ? 'Weekend (1×)' : item.frequency} · Suggested {fmt(item.reward)}</span>
                          {isAlternating ? (
                            <span className="px-1.5 py-0.2 rounded bg-purple-100 text-purple-800 font-semibold text-[10px]">
                              ⇄ Alternates ({assignedKids.map((k) => k.name).join(' → ')})
                            </span>
                          ) : (
                            assignedKids.map((k) => (
                              <span key={k.id} className="px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-800 font-semibold text-[10px]">
                                ✓ {k.name}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          const defaultIds = state.members
                            .filter((m) => !assignedKids.some((ak) => ak.id === m.id))
                            .map((m) => m.id);
                          setCatalogModalItem(item);
                          setCatTitle(item.title);
                          setCatReward(Number(item.reward).toFixed(2));
                          setCatFreq(item.frequency || 'Weekly');
                          setCatWeeklyLimit('1');
                          setCatKidIds(defaultIds.length > 0 ? [defaultIds[0]] : (state.members[0]?.id ? [state.members[0].id] : []));
                          setCatMode('each');
                          setCatPhoto(Boolean(item.photoRequired));
                          setCatApproval(true);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg font-bold shrink-0 transition ${
                          allAssigned
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-700'
                        }`}
                      >
                        {allAssigned ? 'Assigned ✓' : '+ Assign...'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'bank' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className="font-bold text-slate-900">Weekly Vault Interest (Liquid Savings)</h3>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">HYSA</span>
                </div>
                <p className="text-xs text-slate-500 mb-4">
                  Pays interest on money kids keep in <strong>The Vault &amp; Savings Goals</strong> (money stays unlocked and withdrawable anytime).
                </p>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Weekly Interest Rate (%)</label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  max="25"
                  value={rateDraft}
                  onChange={(e) => {
                    const v = e.target.value;
                    setRateDraft(v);
                    if (v === '' || v === '.') return;
                    const parsed = parseFloat(v);
                    if (!isNaN(parsed) && parsed >= 0 && parsed <= 25) {
                      onSetInterestRate(parsed);
                    }
                  }}
                  onBlur={() => {
                    const parsed = parseFloat(rateDraft);
                    if (isNaN(parsed) || parsed < 0) {
                      setRateDraft(String(state.weeklyInterestRate ?? 0));
                    } else {
                      const clamped = Math.min(25, parsed);
                      onSetInterestRate(clamped);
                      setRateDraft(String(clamped));
                    }
                  }}
                  ref={rateInputRef}
                  placeholder="e.g. 2"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num mb-3"
                />
                <div className="bg-slate-50 rounded-xl px-3 py-2 text-xs text-slate-600 flex items-center justify-between mb-4">
                  <span>Current Vault + Goals: <strong className="font-mono-num text-slate-900">{fmt(totalVaultAndGoals)}</strong></span>
                  <span className="font-mono-num font-bold text-emerald-700">
                    Payout: +{fmt(totalVaultAndGoals * ((Number(state.weeklyInterestRate) || 0) / 100))}
                  </span>
                </div>
              </div>
              <button onClick={onPayInterest} className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition">
                Pay Weekly Interest Now
              </button>
            </div>

            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-indigo-950 mb-1">This Week&apos;s Payout Preview</h3>
                <p className="text-xs text-indigo-800 mb-3">
                  Exact interest each child earns right now at <strong>{state.weeklyInterestRate}%/week</strong> on their current Vault + Savings Goals:
                </p>
                <div className="space-y-2">
                  {state.members.map((m) => {
                    const goalTotal = (m.goals || []).reduce((gs, g) => gs + (Number(g.saved) || 0), 0);
                    const eligible = (Number(m.savings) || 0) + goalTotal;
                    const payout = +(eligible * ((Number(state.weeklyInterestRate) || 0) / 100)).toFixed(2);
                    return (
                      <div key={m.id} className="bg-white/90 border border-indigo-100 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">{m.avatar} {m.name}</div>
                          <div className="text-[11px] text-slate-500">Saved: <span className="font-mono-num">{fmt(eligible)}</span></div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono-num font-extrabold text-emerald-700">+{fmt(payout)}</div>
                          <div className="text-[10px] text-slate-400">New: {fmt(eligible + payout)}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <p className="text-[11px] text-indigo-700 mt-3">
                Click <strong>Pay Weekly Interest Now</strong> to credit Vault interest to <strong>The Vault</strong> and Goal interest directly inside each <strong>Goal</strong>.
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <h3 className="font-bold text-slate-900">Investment Plans (CDs — Fixed-Term Lock)</h3>
              <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">Locked for Term</span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Unlike The Vault, CDs lock a kid&apos;s chosen deposit for a set number of days to earn a higher one-time bonus at maturity.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Plan Name</label>
                <input value={planTitle} onChange={(e) => setPlanTitle(e.target.value)} type="text" placeholder="e.g. 14-Day Growth CD" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Return Rate (%)</label>
                <input value={planRate} onChange={(e) => setPlanRate(e.target.value)} type="number" min="1" step="0.5" placeholder="10" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Lock-in (Days)</label>
                <input value={planDays} onChange={(e) => setPlanDays(e.target.value)} type="number" min="1" step="1" placeholder="14" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Min Deposit ($)</label>
                <input value={planMin} onChange={(e) => setPlanMin(e.target.value)} type="number" min="0.5" step="0.5" placeholder="5" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num" />
              </div>
            </div>
            <button onClick={() => { if (!planTitle.trim()) return; onCreatePlan({ title: planTitle.trim(), rate: parseFloat(planRate) || 5, durationDays: parseInt(planDays, 10) || 7, minAmount: parseFloat(planMin) || 1 }); setPlanTitle(''); }} className="mb-4 px-5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl py-2 text-xs">
              Create Plan
            </button>
            <div className="space-y-2 mb-4">
              {state.investmentOptions.map((opt) => (
                editingPlanId === opt.id ? (
                  <div key={opt.id} className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl text-xs space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Plan Name</label>
                        <input
                          value={editPlanTitle}
                          onChange={(e) => setEditPlanTitle(e.target.value)}
                          type="text"
                          className="w-full border border-slate-300 bg-white rounded-lg px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Rate (%)</label>
                        <input
                          value={editPlanRate}
                          onChange={(e) => setEditPlanRate(e.target.value)}
                          type="number"
                          min="0.5"
                          step="0.5"
                          className="w-full border border-slate-300 bg-white rounded-lg px-2.5 py-1.5 text-xs font-mono-num"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Days</label>
                        <input
                          value={editPlanDays}
                          onChange={(e) => setEditPlanDays(e.target.value)}
                          type="number"
                          min="1"
                          step="1"
                          className="w-full border border-slate-300 bg-white rounded-lg px-2.5 py-1.5 text-xs font-mono-num"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Min ($)</label>
                        <input
                          value={editPlanMin}
                          onChange={(e) => setEditPlanMin(e.target.value)}
                          type="number"
                          min="0.5"
                          step="0.5"
                          className="w-full border border-slate-300 bg-white rounded-lg px-2.5 py-1.5 text-xs font-mono-num"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500">Applies to new deposits; active CDs keep their locked terms.</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingPlanId(null)}
                          className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            if (!editPlanTitle.trim()) return;
                            const rate = parseFloat(editPlanRate);
                            const days = parseInt(editPlanDays, 10);
                            const minAmt = parseFloat(editPlanMin);
                            onUpdatePlan(opt.id, {
                              title: editPlanTitle.trim(),
                              rate: Number.isFinite(rate) && rate > 0 ? rate : opt.rate,
                              durationDays: Number.isFinite(days) && days >= 1 ? days : opt.durationDays,
                              minAmount: Number.isFinite(minAmt) && minAmt > 0 ? minAmt : opt.minAmount,
                            });
                            setEditingPlanId(null);
                          }}
                          className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key={opt.id} className="flex justify-between items-center gap-3 p-3 bg-slate-50 rounded-xl text-xs">
                    <span><strong>{opt.title}</strong> · {opt.rate}% in {opt.durationDays} days (Min {fmt(opt.minAmount)})</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        onClick={() => {
                          setEditingPlanId(opt.id);
                          setEditPlanTitle(opt.title);
                          setEditPlanRate(String(opt.rate));
                          setEditPlanDays(String(opt.durationDays));
                          setEditPlanMin(String(opt.minAmount));
                        }}
                        className="text-indigo-600 hover:text-indigo-800 font-bold"
                      >
                        Edit
                      </button>
                      <button onClick={() => onDeletePlan(opt.id)} className="text-rose-600 hover:text-rose-800 font-bold">Delete</button>
                    </div>
                  </div>
                )
              ))}
            </div>
            {state.members.length > 0 && (
              <div className="mb-4 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Deposit to Vault or Open CD for Child</h4>
                  <p className="text-[11px] text-slate-500">Move a child&apos;s existing money directly from here — no need to switch into their profile.</p>
                </div>
                {(() => {
                  const selKid = state.members.find((m) => m.id === parentActKidId) || state.members[0];
                  const selPlan = state.investmentOptions.find((p) => p.id === parentActPlanId) || state.investmentOptions[0];
                  const goalSources = (selKid?.goals || []).filter((g) => (Number(g.saved) || 0) > 0);
                  const effSource = parentActType === 'vault' ? 'wallet' : parentActSource;
                  const srcGoal = effSource.startsWith('goal:') ? (selKid?.goals || []).find((g) => g.id === effSource.slice(5)) : null;
                  const maxAvail = effSource === 'vault'
                    ? (Number(selKid?.savings) || 0)
                    : srcGoal
                      ? (Number(srcGoal.saved) || 0)
                      : (Number(selKid?.balance) || 0);
                  return (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">Child</label>
                          <Select
                            value={selKid?.id || ''}
                            onChange={(e) => { setParentActKidId(e.target.value); setParentActSource('wallet'); }}
                          >
                            {state.members.map((m) => (
                              <option key={m.id} value={m.id}>{m.avatar} {m.name}</option>
                            ))}
                          </Select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">Action</label>
                          <Select
                            value={parentActType}
                            onChange={(e) => { const v = e.target.value; setParentActType(v); if (v === 'vault') setParentActSource('wallet'); }}
                          >
                            <option value="cd">Open Investment CD</option>
                            <option value="vault">Move Wallet → Vault</option>
                          </Select>
                        </div>
                        {parentActType === 'cd' ? (
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Plan</label>
                            <Select
                              value={selPlan?.id || ''}
                              onChange={(e) => setParentActPlanId(e.target.value)}
                            >
                              {state.investmentOptions.map((p) => (
                                <option key={p.id} value={p.id}>{p.title} ({p.rate}% / {p.durationDays}d)</option>
                              ))}
                            </Select>
                          </div>
                        ) : (
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">From</label>
                            <div className="border border-slate-200 bg-white rounded-xl px-3 py-2 text-xs text-slate-600">
                              Spending Wallet ({fmt(selKid?.balance || 0)})
                            </div>
                          </div>
                        )}
                        {parentActType === 'cd' && (
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Fund From</label>
                            <Select
                              value={parentActSource}
                              onChange={(e) => setParentActSource(e.target.value)}
                            >
                              <option value="wallet">Wallet ({fmt(selKid?.balance || 0)})</option>
                              <option value="vault">The Vault ({fmt(selKid?.savings || 0)})</option>
                              {goalSources.map((g) => (
                                <option key={g.id} value={`goal:${g.id}`}>Goal: {g.title} ({fmt(g.saved)})</option>
                              ))}
                            </Select>
                          </div>
                        )}
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Amount ($) <span className="font-normal text-slate-400">Max {fmt(maxAvail)}</span>
                          </label>
                          <input
                            value={parentActAmt}
                            onChange={(e) => setParentActAmt(e.target.value)}
                            type="number"
                            min="0.01"
                            step="0.01"
                            placeholder={parentActType === 'cd' && selPlan ? String(selPlan.minAmount) : '10.00'}
                            className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-xs font-mono-num"
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-500">
                          {parentActType === 'cd' && selPlan
                            ? `Min ${fmt(selPlan.minAmount)} · Returns +${selPlan.rate}% after ${selPlan.durationDays} days to the same source.`
                            : 'Moves cash into The Vault so it earns weekly interest (unlocked anytime).'}
                        </span>
                        <button
                          onClick={() => {
                            const amt = parseFloat(parentActAmt);
                            if (!selKid || isNaN(amt) || amt <= 0) return;
                            if (parentActType === 'vault') {
                              if (onVaultTransfer(selKid.id, 'deposit', amt)) setParentActAmt('');
                            } else if (selPlan) {
                              if (onInvest(selKid.id, selPlan, amt, parentActSource)) setParentActAmt('');
                            }
                          }}
                          className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                        >
                          {parentActType === 'vault' ? 'Deposit to Vault' : 'Open CD'}
                        </button>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

            {activeInvs.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Active Kid Investments ({activeInvs.length})</h4>
                {activeInvs.map((inv) => {
                  const kid = state.members.find((m) => m.id === inv.kidId);
                  return (
                    <div key={inv.id} className="flex flex-wrap justify-between items-center gap-2 p-3 border border-slate-200 rounded-xl text-xs mb-2">
                      <div>
                        <span className="font-bold text-indigo-700 mr-1.5">{kid ? `${kid.avatar} ${kid.name}` : 'Kid'}</span>
                        <strong>{inv.planTitle}</strong> · Principal {fmt(inv.principal)} (+{fmt(inv.interestAmount)} profit) · Matures {inv.maturityDate}
                      </div>
                      <div className="flex gap-1.5">
                        <button onClick={() => onMatureInvestment(inv.id)} className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                          Complete &amp; Pay
                        </button>
                        <button onClick={() => onBreakInvestment(inv.id)} className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">
                          Break Early
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            {(() => {
              const filteredTx = state.transactions.filter((t) => {
                if (txKidFilter !== 'all' && t.memberId !== txKidFilter) return false;
                if (txTypeFilter !== 'all' && t.type !== txTypeFilter) return false;
                if (txQuery.trim() && !(t.note || '').toLowerCase().includes(txQuery.trim().toLowerCase())) return false;
                return true;
              });
              const exportCsv = () => {
                const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
                const rows = [['Date', 'Member', 'Type', 'Amount', 'Note'].map(esc).join(',')];
                filteredTx.forEach((t) => {
                  const kid = state.members.find((m) => m.id === t.memberId);
                  rows.push([t.date, kid ? kid.name : 'Family', t.type, t.amount, t.note].map(esc).join(','));
                });
                const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `chrs-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              };
              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h3 className="font-bold text-slate-900">
                      Family Transaction Ledger ({filteredTx.length}{filteredTx.length !== state.transactions.length ? ` of ${state.transactions.length}` : ''})
                    </h3>
                    {filteredTx.length > 0 && (
                      <button onClick={exportCsv} className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">
                        ⬇ Export CSV
                      </button>
                    )}
                  </div>
                  {state.transactions.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
                      <Select value={txKidFilter} onChange={(e) => setTxKidFilter(e.target.value)} className="text-xs py-1.5">
                        <option value="all">All Kids</option>
                        {state.members.map((m) => (
                          <option key={m.id} value={m.id}>{m.avatar} {m.name}</option>
                        ))}
                      </Select>
                      <Select value={txTypeFilter} onChange={(e) => setTxTypeFilter(e.target.value)} className="text-xs py-1.5">
                        <option value="all">All Types</option>
                        <option value="chore_payout">Chores</option>
                        <option value="streak_bonus">Streak Bonus</option>
                        <option value="interest">Interest</option>
                        <option value="investment">Investments (CDs)</option>
                        <option value="savings_transfer">Transfers</option>
                        <option value="cash_out">Cash Out</option>
                        <option value="adjustment">Adjustments</option>
                        <option value="quiz_completed">Quiz</option>
                      </Select>
                      <input
                        type="text"
                        value={txQuery}
                        onChange={(e) => setTxQuery(e.target.value)}
                        placeholder="Search notes..."
                        className="w-full border border-slate-300 bg-white rounded-xl px-3 py-1.5 text-xs"
                      />
                    </div>
                  )}
                  {filteredTx.length === 0 ? (
                    <p className="text-xs text-slate-500">No matching transactions.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                      {filteredTx.slice(0, 100).map((t) => {
                        const kid = state.members.find((m) => m.id === t.memberId);
                        return (
                          <div key={t.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <span className="font-bold text-indigo-700 mr-1.5">{kid ? kid.name : 'Family'}:</span>
                              <span className="text-slate-800">{t.note}</span>
                              <span className="text-slate-400 ml-2">{t.date}</span>
                            </div>
                            <span className={`font-mono-num font-bold shrink-0 ${t.amount >= 0 ? 'text-emerald-600' : 'text-slate-600'}`}>
                              {t.amount >= 0 ? '+' : ''}{fmt(t.amount)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}

      {tab === 'learning' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">🎓 Learning &amp; Quiz Progress</h2>
              <p className="text-xs text-slate-500">Track which money articles each child has read and passed the Quick Check quiz.</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setLearningKidFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${learningKidFilter === 'all' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}
              >
                All Kids
              </button>
              {state.members.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setLearningKidFilter(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${learningKidFilter === m.id ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}
                >
                  {m.avatar} {m.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {state.members
              .filter((m) => learningKidFilter === 'all' || m.id === learningKidFilter)
              .map((m) => {
                const done = m.completedLessons || [];
                const pct = totalLearningArticles > 0 ? Math.round((done.length / totalLearningArticles) * 100) : 0;
                return (
                  <div key={m.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="font-bold text-slate-900 text-sm">{m.avatar} {m.name}</div>
                      <span className="font-mono-num text-xs font-bold text-indigo-700">{done.length} / {totalLearningArticles} mastered ({pct}%)</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-emerald-500 to-indigo-600 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    {m.fullQuiz && (
                      <div className={`mt-2.5 px-2.5 py-1.5 rounded-xl border text-[11px] flex flex-wrap items-center justify-between gap-2 ${m.fullQuiz.unseenByParent ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                        <span>
                          🧠 15-Q Quiz: <strong className="font-mono-num">{m.fullQuiz.score}/{m.fullQuiz.total} ({m.fullQuiz.pct}%)</strong>
                          {m.fullQuiz.bestScore > m.fullQuiz.score ? ` · Best ${m.fullQuiz.bestScore}/${m.fullQuiz.total}` : ''}
                          {m.fullQuiz.attempts > 1 ? ` · ${m.fullQuiz.attempts} attempts` : ''} · {m.fullQuiz.completedAt}
                        </span>
                        {m.fullQuiz.unseenByParent && (
                          <button
                            onClick={() => onDismissQuizNotice?.(m.id)}
                            className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white font-bold"
                          >
                            Mark Seen
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>

          <div className="space-y-4">
            {LEARNING_GROUPS.map((group) => (
              <div key={group.title} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 font-bold text-xs uppercase tracking-wider text-slate-600">
                  {group.title}
                </div>
                <div className="divide-y divide-slate-100">
                  {group.items.map((item) => {
                    const kidsToShow = state.members.filter((m) => learningKidFilter === 'all' || m.id === learningKidFilter);
                    return (
                      <div key={item.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="text-xl shrink-0">{item.emoji}</span>
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-slate-900">{item.title}</div>
                            {item.quiz && (
                              <div className="text-[11px] text-slate-500 truncate sm:whitespace-normal">
                                Quiz: {item.quiz.question}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5 shrink-0">
                          {kidsToShow.map((m) => {
                            const isDone = (m.completedLessons || []).includes(item.id);
                            const res = m.lessonResults?.[item.id];
                            const completedAt = res?.completedAt;
                            const attempts = res?.attempts || 0;
                            const triesLabel = attempts > 0 ? ` · ${attempts} ${attempts === 1 ? 'try' : 'tries'}` : '';
                            const statusText = isDone
                              ? `✓ Passed${triesLabel}${completedAt ? ` (${completedAt})` : ''}`
                              : attempts > 0
                                ? `In progress${triesLabel}`
                                : 'Not read';
                            return (
                              <span
                                key={m.id}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                  isDone
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : attempts > 0
                                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                      : 'bg-slate-100 text-slate-500 border border-slate-200'
                                }`}
                              >
                                {m.avatar} {m.name}: {statusText}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'kids' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-bold text-slate-900">Family Profile &amp; Security</h3>
                <p className="text-xs text-slate-500">Customize your household name and Parent Hub PIN before sharing with kids.</p>
              </div>
              <button onClick={onOpenSetup} className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">
                ✨ Run Family Setup Wizard
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Family Name</label>
                <input value={familyNameInput} onChange={(e) => setFamilyNameInput(e.target.value)} type="text" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Parent PIN (4 digits)</label>
                <input value={pinInput} onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))} maxLength={4} type="text" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num" />
              </div>
              <button
                onClick={() => onUpdateFamilySettings({ familyName: familyNameInput, parentPin: pinInput })}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl py-2.5 px-4 text-xs"
              >
                Save Family Settings
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-slate-900">Children &amp; Savings Goals</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.members.map((m) => (
                <div key={m.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{m.avatar}</span>
                      <div>
                        <div className="font-bold text-slate-900">{m.name}</div>
                        <div className="text-xs text-slate-500">Wallet {fmt(m.balance)} · Vault {fmt(m.savings)}</div>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => { setAdjustKid(m); setAdjustAmt('2.00'); setAdjustType('bonus'); setAdjustNote(''); }}
                        className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold"
                      >
                        +/- Balance
                      </button>
                      {state.members.length > 1 && (
                        confirmDeleteKidId === m.id ? (
                          <div className="flex gap-1">
                            <button
                              onClick={() => { onDeleteKid(m.id); setConfirmDeleteKidId(null); }}
                              className="px-2 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setConfirmDeleteKidId(null)}
                              className="px-2 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteKidId(m.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold"
                          >
                            Remove
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-slate-500 mb-1">Name</label>
                      <input value={m.name} onChange={(e) => onUpdateKid(m.id, { name: e.target.value })} type="text" className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5" />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Age</label>
                      <input
                        value={ageDrafts[m.id] ?? String(m.age)}
                        onChange={(e) => {
                          const v = e.target.value;
                          setAgeDrafts((prev) => ({ ...prev, [m.id]: v }));
                          const parsed = parseInt(v, 10);
                          if (!isNaN(parsed) && parsed >= 4 && parsed <= 18) {
                            onUpdateKid(m.id, { age: parsed });
                          }
                        }}
                        onBlur={() => {
                          const parsed = parseInt(ageDrafts[m.id], 10);
                          const finalAge = isNaN(parsed) ? m.age : Math.min(18, Math.max(4, parsed));
                          onUpdateKid(m.id, { age: finalAge });
                          setAgeDrafts((prev) => {
                            const next = { ...prev };
                            delete next[m.id];
                            return next;
                          });
                        }}
                        type="number"
                        min="4"
                        max="18"
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-slate-500">Kid Code (4 digits)</label>
                        <button
                          type="button"
                          onClick={() => setRevealedCodes((prev) => ({ ...prev, [m.id]: !prev[m.id] }))}
                          className="text-[10px] font-semibold text-indigo-600 hover:underline"
                        >
                          {revealedCodes[m.id] ? 'Hide' : 'Show'}
                        </button>
                      </div>
                      <input value={m.kidCode} maxLength={4} onChange={(e) => onUpdateKid(m.id, { kidCode: e.target.value.replace(/\D/g, '') })} type={revealedCodes[m.id] ? 'text' : 'password'} inputMode="numeric" className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono-num" />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Monthly Target ($)</label>
                      <input
                        value={targetDrafts[m.id] ?? String(m.monthlyTarget)}
                        onChange={(e) => {
                          const v = e.target.value;
                          setTargetDrafts((prev) => ({ ...prev, [m.id]: v }));
                          const parsed = parseFloat(v);
                          if (!isNaN(parsed) && parsed >= 1) {
                            onUpdateKid(m.id, { monthlyTarget: parsed });
                          }
                        }}
                        onBlur={() => {
                          const parsed = parseFloat(targetDrafts[m.id]);
                          const finalTarget = isNaN(parsed) ? m.monthlyTarget : Math.max(1, parsed);
                          onUpdateKid(m.id, { monthlyTarget: finalTarget });
                          setTargetDrafts((prev) => {
                            const next = { ...prev };
                            delete next[m.id];
                            return next;
                          });
                        }}
                        type="number"
                        min="1"
                        step="1"
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono-num"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-600">Dashboard Mode</span>
                    <Select value={m.ageGroup} onChange={(e) => onUpdateKid(m.id, { ageGroup: e.target.value })} wrapperClassName="w-48" className="py-1.5 text-xs font-semibold">
                      <option value="kid">Kid Mode (Playful)</option>
                      <option value="teen">Teen Mode (Dark Fintech)</option>
                    </Select>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-600">Savings Goals ({m.goals.length})</span>
                      <button
                        onClick={() => { setGoalKid(m); setGoalTitle(''); setGoalTarget('25'); setGoalEmoji('🎯'); }}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
                      >
                        + Add Goal
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {m.goals.map((g) => (
                        <div key={g.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-2.5 py-1.5 text-xs">
                          <span>{g.emoji} <strong>{g.title}</strong> ({fmt(g.saved)} / {fmt(g.target)})</span>
                          <button onClick={() => onDeleteGoal(m.id, g.id)} className="text-rose-600 font-bold">✕</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-3">Add Child Profile</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input value={newKidName} onChange={(e) => setNewKidName(e.target.value)} type="text" placeholder="Child's name" className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              <input value={newKidAge} onChange={(e) => setNewKidAge(e.target.value)} type="number" min="4" max="18" className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              <Select value={newKidMode} onChange={(e) => setNewKidMode(e.target.value)}>
                <option value="kid">Kid Mode</option>
                <option value="teen">Teen Mode</option>
              </Select>
              <button onClick={() => { if (!newKidName.trim()) return; onAddKid({ name: newKidName.trim(), age: parseInt(newKidAge, 10) || 10, ageGroup: newKidMode }); setNewKidName(''); }} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl py-2 text-sm">
                Add Child
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-slate-900 text-sm">☁️ Cloud Sync (Supabase)</h3>
                  {syncInfo?.status === 'synced' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">● Live Sync</span>
                  )}
                  {syncInfo?.status === 'syncing' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800">● Syncing…</span>
                  )}
                  {syncInfo?.status === 'error' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">● Sync Error</span>
                  )}
                  {(!syncInfo || syncInfo.status === 'local') && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">Local Only</span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {syncInfo?.source === 'env' && 'Connected automatically via GitHub Pages / .env credentials.'}
                  {syncInfo?.source === 'local' && 'Connected using credentials saved in this browser.'}
                  {(!syncInfo || syncInfo.source === 'none') && 'Connect a free Supabase project so kids see chores and updates instantly on their phones.'}
                  {syncInfo?.lastSyncedAt && (
                    <span className="block text-[11px] text-slate-400 mt-0.5">
                      Last synced: {new Date(syncInfo.lastSyncedAt).toLocaleString()}
                    </span>
                  )}
                </p>
                {syncInfo?.error && (
                  <p className="text-xs text-rose-600 font-medium mt-1">{syncInfo.error}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {syncInfo?.source !== 'none' && (
                  <>
                    <button onClick={onSyncPull} className="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold">
                      ↻ Pull Latest
                    </button>
                    <button onClick={onSyncPush} className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold">
                      ↑ Push This Device
                    </button>
                  </>
                )}
                {syncInfo?.source !== 'env' && (
                  <button
                    onClick={() => setShowSbForm((s) => !s)}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                  >
                    {showSbForm ? 'Hide Setup' : (syncInfo?.source === 'local' ? 'Edit Keys' : 'Connect Supabase')}
                  </button>
                )}
              </div>
            </div>

            {showSbForm && syncInfo?.source !== 'env' && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <p className="text-xs text-slate-600">
                  Run <code>supabase/schema.sql</code> in your Supabase SQL Editor, then paste your Project URL and Anon Key below (from <strong>Connect</strong> dialog or <strong>Settings → API Keys</strong>).
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Supabase Project URL</label>
                    <input
                      value={sbUrlDraft}
                      onChange={(e) => setSbUrlDraft(e.target.value)}
                      type="url"
                      placeholder="https://abcdefghijkl.supabase.co"
                      className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-xs font-mono-num"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Supabase Publishable Key (or legacy anon)</label>
                    <input
                      value={sbKeyDraft}
                      onChange={(e) => setSbKeyDraft(e.target.value)}
                      type="password"
                      placeholder="sb_publishable_... (or eyJ...)"
                      className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-xs font-mono-num"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      if (!sbUrlDraft.trim() || !sbKeyDraft.trim()) return;
                      onSaveSupabaseConfig({ url: sbUrlDraft.trim(), anonKey: sbKeyDraft.trim() });
                      setShowSbForm(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                  >
                    Save &amp; Connect
                  </button>
                  {syncInfo?.source === 'local' && (
                    <button
                      onClick={() => {
                        onClearSupabaseConfig();
                        setSbUrlDraft('');
                        setSbKeyDraft('');
                        setShowSbForm(false);
                      }}
                      className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold"
                    >
                      Disconnect
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Monthly Cycle &amp; Device Backup</h3>
              <p className="text-xs text-slate-500">Data is saved in this browser. Export a JSON backup to move between devices, or start a fresh month.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {confirmNewMonth ? (
                <div className="flex gap-1.5">
                  <button
                    onClick={() => { onStartNewMonth(); setConfirmNewMonth(false); }}
                    className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
                  >
                    Confirm New Month?
                  </button>
                  <button
                    onClick={() => setConfirmNewMonth(false)}
                    className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button onClick={() => setConfirmNewMonth(true)} className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold">
                  🗓️ Start New Month
                </button>
              )}
              <button onClick={handleExport} className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold">
                Export JSON
              </button>
              <label className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer">
                Import JSON
                <input type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Adjust Balance Modal */}
      {adjustKid && (
        <div onClick={() => setAdjustKid(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
            <h3 className="text-lg font-bold mb-1">Adjust {adjustKid.name}&apos;s Balance</h3>
            <p className="text-xs text-slate-500 mb-4">Current Wallet: {fmt(adjustKid.balance)}</p>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <button onClick={() => setAdjustType('bonus')} className={`py-2 rounded-xl text-xs font-bold border ${adjustType === 'bonus' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-300'}`}>
                + Bonus / Credit
              </button>
              <button onClick={() => setAdjustType('deduct')} className={`py-2 rounded-xl text-xs font-bold border ${adjustType === 'deduct' ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-700 border-slate-300'}`}>
                - Fine / Deduction
              </button>
            </div>
            <input value={adjustAmt} onChange={(e) => setAdjustAmt(e.target.value)} type="number" step="0.25" placeholder="Amount ($)" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num mb-3" />
            <input value={adjustNote} onChange={(e) => setAdjustNote(e.target.value)} type="text" placeholder="Reason (e.g. Helped Grandma / Missed bedtime)" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm mb-4" />
            <button
              onClick={() => {
                const amt = parseFloat(adjustAmt);
                if (isNaN(amt) || amt <= 0) return;
                onAdjustBalance(adjustKid.id, adjustType === 'bonus' ? amt : -amt, adjustNote.trim() || (adjustType === 'bonus' ? 'Parent Bonus' : 'Parent Deduction'));
                setAdjustKid(null);
              }}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm"
            >
              Apply Adjustment
            </button>
          </div>
        </div>
      )}

      {/* Add Goal Modal */}
      {goalKid && (
        <div onClick={() => setGoalKid(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
            <h3 className="text-lg font-bold mb-3">Add Goal for {goalKid.name}</h3>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-3">
              <input value={goalEmoji} onChange={(e) => setGoalEmoji(e.target.value)} type="text" maxLength={2} className="border border-slate-300 rounded-xl px-3 py-2 text-center text-lg" />
              <input value={goalTitle} onChange={(e) => setGoalTitle(e.target.value)} type="text" placeholder="Goal name (e.g. LEGO Set)" className="col-span-3 border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            </div>
            <input value={goalTarget} onChange={(e) => setGoalTarget(e.target.value)} type="number" step="1" placeholder="Target ($)" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num mb-4" />
            <button
              onClick={() => {
                if (!goalTitle.trim()) return;
                onAddGoal(goalKid.id, { title: goalTitle.trim(), target: Math.max(1, parseFloat(goalTarget) || 20), emoji: goalEmoji.trim() || '🎯' });
                setGoalKid(null);
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
            >
              Save Goal
            </button>
          </div>
        </div>
      )}

      {/* Assign Suggested Chore Modal */}
      {catalogModalItem && (
        <div onClick={() => setCatalogModalItem(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-slate-900">{catalogModalItem.emoji} Assign Suggested Chore</h3>
              <button onClick={() => setCatalogModalItem(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Chore Title</label>
                <input value={catTitle} onChange={(e) => setCatTitle(e.target.value)} type="text" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Monetary Value ($)</label>
                  <input
                    value={catReward}
                    onChange={(e) => setCatReward(e.target.value)}
                    type="number"
                    step="0.05"
                    min="0"
                    autoFocus
                    className="w-full border-2 border-indigo-300 focus:border-indigo-600 rounded-xl px-3 py-2 text-sm font-mono-num font-bold"
                  />
                  <span className="text-[10px] text-slate-400">Catalog suggestion: {fmt(catalogModalItem.reward)} (0 = Citizen Habit)</span>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Frequency</label>
                  <Select value={catFreq} onChange={(e) => setCatFreq(e.target.value)}>
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Weekend">Weekend (1×/wknd)</option>
                    <option value="One-Time">One-Time</option>
                  </Select>
                </div>
              </div>

              {catFreq === 'Weekly' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Max Completions per Week</label>
                  <input
                    type="number"
                    min="1"
                    max="14"
                    step="1"
                    value={catWeeklyLimit}
                    onChange={(e) => setCatWeeklyLimit(e.target.value)}
                    onBlur={() => {
                      const n = parseInt(catWeeklyLimit, 10);
                      setCatWeeklyLimit(String(isNaN(n) || n < 1 ? 1 : Math.min(14, n)));
                    }}
                    className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm font-mono-num"
                  />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-600">Assign to</label>
                  {catKidIds.length > 1 && (
                    <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setCatMode('each')}
                        className={`px-2 py-0.5 text-[11px] font-bold ${catMode === 'each' ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'}`}
                      >
                        Each Kid
                      </button>
                      <button
                        type="button"
                        onClick={() => setCatMode('alternate')}
                        className={`px-2 py-0.5 text-[11px] font-bold ${catMode === 'alternate' ? 'bg-purple-600 text-white' : 'bg-white text-slate-600'}`}
                      >
                        ⇄ Alternate Turns
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {state.members.map((m) => {
                    const active = catKidIds.includes(m.id);
                    const normT = catTitle.trim().toLowerCase();
                    const alreadyHas = state.chores.some(
                      (c) => c.title.trim().toLowerCase() === normT && (c.assignedTo === m.id || (Array.isArray(c.rotation) && c.rotation.includes(m.id)))
                    );
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          setCatKidIds((prev) =>
                            prev.includes(m.id) ? (prev.length > 1 ? prev.filter((x) => x !== m.id) : prev) : [...prev, m.id]
                          )
                        }
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
                          active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-300'
                        }`}
                      >
                        {m.avatar} {m.name} {alreadyHas ? '(already has)' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input type="checkbox" checked={catPhoto} onChange={(e) => setCatPhoto(e.target.checked)} className="rounded" /> Require Photo Proof
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input type="checkbox" checked={catApproval} onChange={(e) => setCatApproval(e.target.checked)} className="rounded" /> Require Parent Approval
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button onClick={() => setCatalogModalItem(null)} className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm">
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (!catTitle.trim() || catKidIds.length === 0) return;
                    const parsedR = Math.max(0, parseFloat(catReward) || 0);
                    const cap = catFreq === 'Weekly' ? parseInt(catWeeklyLimit, 10) || 1 : 1;
                    if (catMode === 'alternate' && catKidIds.length > 1) {
                      onAddChore({
                        title: catTitle.trim(),
                        rotation: catKidIds,
                        reward: parsedR,
                        frequency: catFreq,
                        weeklyLimit: cap,
                        photoRequired: catPhoto,
                        requireApproval: catApproval,
                      });
                    } else {
                      onAddChore({
                        title: catTitle.trim(),
                        assignedIds: catKidIds,
                        reward: parsedR,
                        frequency: catFreq,
                        weeklyLimit: cap,
                        photoRequired: catPhoto,
                        requireApproval: catApproval,
                      });
                    }
                    setCatalogModalItem(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
                >
                  Confirm &amp; Assign
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Chore Modal */}
      {editingChore && (
        <div onClick={() => setEditingChore(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Edit Chore</h3>
              <button onClick={() => setEditingChore(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Chore Title</label>
                <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} type="text" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Frequency</label>
                  <Select value={editFreq} onChange={(e) => setEditFreq(e.target.value)}>
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Weekend">Weekend (1×/wknd)</option>
                    <option value="One-Time">One-Time</option>
                  </Select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Reward ($)</label>
                  <input value={editReward} onChange={(e) => setEditReward(e.target.value)} type="number" step="0.05" min="0" className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num" />
                </div>
              </div>
              {editFreq === 'Weekly' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Max Completions per Week</label>
                  <input
                    type="number"
                    min="1"
                    max="14"
                    step="1"
                    value={editWeeklyLimit}
                    onChange={(e) => setEditWeeklyLimit(e.target.value)}
                    onBlur={() => {
                      const n = parseInt(editWeeklyLimit, 10);
                      setEditWeeklyLimit(String(isNaN(n) || n < 1 ? 1 : Math.min(14, n)));
                    }}
                    className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm font-mono-num"
                  />
                </div>
              )}
              {state.members.length > 1 && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-600">Assignment</label>
                    <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setEditIsAlternating(false)}
                        className={`px-2 py-0.5 text-[11px] font-bold ${!editIsAlternating ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'}`}
                      >
                        Single Kid
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditIsAlternating(true);
                          if (editRotationIds.length < 2) setEditRotationIds(state.members.map((m) => m.id));
                        }}
                        className={`px-2 py-0.5 text-[11px] font-bold ${editIsAlternating ? 'bg-purple-600 text-white' : 'bg-white text-slate-600'}`}
                      >
                        ⇄ Alternate Turns
                      </button>
                    </div>
                  </div>
                  {editIsAlternating ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {state.members.map((m) => {
                        const active = editRotationIds.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() =>
                              setEditRotationIds((prev) =>
                                prev.includes(m.id) ? (prev.length > 2 ? prev.filter((x) => x !== m.id) : prev) : [...prev, m.id]
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                              active ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-slate-600 border-slate-300'
                            }`}
                          >
                            {m.avatar} {m.name}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <Select value={editKidId} onChange={(e) => setEditKidId(e.target.value)}>
                      {state.members.map((m) => <option key={m.id} value={m.id}>{m.avatar} {m.name}</option>)}
                    </Select>
                  )}
                </div>
              )}
              {state.members.length <= 1 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Assigned Child</label>
                  <Select value={editKidId} onChange={(e) => setEditKidId(e.target.value)}>
                    {state.members.map((m) => <option key={m.id} value={m.id}>{m.avatar} {m.name}</option>)}
                  </Select>
                </div>
              )}
              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input type="checkbox" checked={editPhoto} onChange={(e) => setEditPhoto(e.target.checked)} className="rounded" /> Require Photo Proof
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input type="checkbox" checked={editApproval} onChange={(e) => setEditApproval(e.target.checked)} className="rounded" /> Require Parent Approval
                </label>
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setEditingChore(null)} className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm">
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (!editTitle.trim()) return;
                    const r = Math.max(0, parseFloat(editReward) || 0);
                    const rot = editIsAlternating && editRotationIds.length > 1 ? editRotationIds : undefined;
                    const cap = editFreq === 'Weekly' ? parseInt(editWeeklyLimit, 10) || 1 : 1;
                    onUpdateChore(editingChore.id, {
                      title: editTitle.trim(),
                      assignedTo: rot ? (rot.includes(editKidId) ? editKidId : rot[0]) : editKidId,
                      rotation: rot,
                      rotationIndex: rot ? Math.max(0, rot.indexOf(editKidId)) : undefined,
                      reward: r,
                      frequency: editFreq,
                      weeklyLimit: cap > 1 ? cap : undefined,
                      weeklyDone: cap > 1 ? Math.min(editingChore.weeklyDone || 0, cap) : undefined,
                      photoRequired: editPhoto,
                      requireApproval: editApproval,
                    });
                    setEditingChore(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
