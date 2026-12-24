import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { CHORE_CATALOG, getDefaultState } from './data/choreCatalog';
import {
  loadState,
  saveState,
  loadSessionMemberId,
  saveSessionMemberId,
  clearSessionMemberId,
  getSupabaseConfig,
  saveSupabaseConfig,
  clearSupabaseConfig,
  fetchRemoteState,
  pushRemoteState,
  loadDarkMode,
  saveDarkMode,
} from './services/storage';
import { fmt } from './utils/qr';
import TopBar from './components/TopBar';
import Footer from './components/Footer';
import ProfileSwitcher from './components/ProfileSwitcher';
import KidDashboard from './components/KidDashboard';
import TeenDashboard from './components/TeenDashboard';
import ParentHub from './components/ParentHub';
import SuperAdmin from './components/SuperAdmin';
import ShareModal from './components/ShareModal';
import SetupWizardModal from './components/SetupWizardModal';
import ChrsLogo from './components/ChrsLogo';
import QrCode from './components/QrCode';

const advanceRotation = (c, { resetWeekly = false } = {}) => {
  const weeklyPatch = resetWeekly ? { weeklyDone: 0 } : {};
  if (Array.isArray(c.rotation) && c.rotation.length > 1) {
    const nextIdx = ((c.rotationIndex || 0) + 1) % c.rotation.length;
    return {
      ...c,
      ...weeklyPatch,
      rotationIndex: nextIdx,
      assignedTo: c.rotation[nextIdx],
      status: 'open',
      proofUrl: null,
      rejectionReason: '',
    };
  }
  return { ...c, ...weeklyPatch, status: 'open', proofUrl: null, rejectionReason: '' };
};

export default function App() {
  const [state, setState] = useState(loadState);
  const [initialPairId] = useState(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash || '' : '';
    if (hash.startsWith('#pair=')) {
      return hash.replace('#pair=', '').trim();
    }
    return null;
  });
  const [initialSessionId] = useState(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash || '' : '';
    if (hash.startsWith('#pair=')) return null;
    if (hash.startsWith('#profile=')) {
      return hash.replace('#profile=', '').trim();
    }
    return loadSessionMemberId();
  });
  const hasValidInitialMember = Boolean(
    initialSessionId && state.members.some((m) => m.id === initialSessionId)
  );
  const [activeView, setActiveView] = useState(hasValidInitialMember ? 'member' : 'parent');
  const [activeMemberId, setActiveMemberId] = useState(hasValidInitialMember ? initialSessionId : null);
  const [parentUnlocked, setParentUnlocked] = useState(!hasValidInitialMember && !initialPairId);
  const [undoData, setUndoData] = useState(null);

  const [modal, setModal] = useState(null);
  const [modalCtx, setModalCtx] = useState(null);
  const [inputVal, setInputVal] = useState('');
  const [proofUrl, setProofUrl] = useState(null);
  const [pairError, setPairError] = useState('');
  const [darkMode, setDarkMode] = useState(loadDarkMode);
  const [toasts, setToasts] = useState([]);
  const [syncTick, setSyncTick] = useState(0);
  const [syncStatus, setSyncStatus] = useState(() => (getSupabaseConfig().source !== 'none' ? 'syncing' : 'local'));
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [syncError, setSyncError] = useState('');
  const isApplyingRemoteRef = useRef(false);
  const initialPullDoneRef = useRef(false);
  const pushTimerRef = useRef(null);
  const lastRemoteUpdatedAtRef = useRef(null);
  const stateRef = useRef(state);

  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { saveState(state); }, [state]);

  const pullFromCloud = useCallback(async ({ silent = false, force = false } = {}) => {
    const cfg = getSupabaseConfig();
    if (cfg.source === 'none') {
      setSyncStatus('local');
      setSyncError('');
      return;
    }
    try {
      if (!silent) setSyncStatus('syncing');
      const remote = await fetchRemoteState();
      if (!remote) {
        // First connection — seed cloud with this device's current state
        const res = await pushRemoteState(stateRef.current);
        lastRemoteUpdatedAtRef.current = res?.updatedAt || new Date().toISOString();
        setLastSyncedAt(lastRemoteUpdatedAtRef.current);
        setSyncStatus('synced');
        setSyncError('');
        initialPullDoneRef.current = true;
        return;
      }
      const isNewer = force || !lastRemoteUpdatedAtRef.current || remote.updatedAt !== lastRemoteUpdatedAtRef.current;
      if (isNewer && remote.data && typeof remote.data === 'object') {
        const merged = { ...getDefaultState(), ...remote.data };
        lastRemoteUpdatedAtRef.current = remote.updatedAt;
        isApplyingRemoteRef.current = true;
        setState(merged);
        setTimeout(() => { isApplyingRemoteRef.current = false; }, 100);

        // If a kid opened a #profile= link (or has a remembered session) on a fresh phone,
        // switch directly into their profile once Supabase delivers the real member list.
        const hash = typeof window !== 'undefined' ? window.location.hash || '' : '';
        if (hash.startsWith('#pair=')) {
          const pairId = hash.replace('#pair=', '').trim();
          const pairMember = Array.isArray(merged.members) ? merged.members.find((m) => m.id === pairId) : null;
          if (pairMember) {
            setParentUnlocked(false);
            setActiveView('switcher');
            setModalCtx(pairMember);
            setInputVal('');
            setPairError('');
            setModal('pair');
          }
        } else {
          const targetId = hash.startsWith('#profile=')
            ? hash.replace('#profile=', '').trim()
            : loadSessionMemberId();
          if (targetId && Array.isArray(merged.members) && merged.members.some((m) => m.id === targetId)) {
            saveSessionMemberId(targetId);
            setActiveMemberId(targetId);
            setActiveView('member');
            setParentUnlocked(false);
          }
        }
      }
      setLastSyncedAt(remote.updatedAt);
      setSyncStatus('synced');
      setSyncError('');
      initialPullDoneRef.current = true;
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err?.message || 'Unable to sync with Supabase');
      // Do NOT mark initialPullDoneRef true on failure — prevents a stale/empty
      // device from overwriting live cloud data on the next local edit.
    }
  }, []);

  const pushToCloud = useCallback(async (nextState) => {
    const cfg = getSupabaseConfig();
    if (cfg.source === 'none') return;
    try {
      setSyncStatus('syncing');
      const res = await pushRemoteState(nextState);
      if (res?.updatedAt) {
        lastRemoteUpdatedAtRef.current = res.updatedAt;
        setLastSyncedAt(res.updatedAt);
      } else {
        setLastSyncedAt(new Date().toISOString());
      }
      setSyncStatus('synced');
      setSyncError('');
      initialPullDoneRef.current = true;
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err?.message || 'Unable to push to Supabase');
    }
  }, []);

  // Initial pull + polling on visibility/focus
  useEffect(() => {
    const cfg = getSupabaseConfig();
    if (cfg.source === 'none') {
      setSyncStatus('local');
      setSyncError('');
      return;
    }
    initialPullDoneRef.current = false;
    pullFromCloud({ silent: false, force: false });

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        pullFromCloud({ silent: true, force: false });
      }
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        pullFromCloud({ silent: true, force: false });
      }
    }, 15000);

    return () => {
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      window.clearInterval(intervalId);
    };
  }, [pullFromCloud, syncTick]);

  // Debounced auto-push on local state changes
  useEffect(() => {
    const cfg = getSupabaseConfig();
    if (cfg.source === 'none') return;
    if (!initialPullDoneRef.current) return;
    if (isApplyingRemoteRef.current) return;

    if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
    pushTimerRef.current = window.setTimeout(() => {
      pushToCloud(stateRef.current);
    }, 700);

    return () => {
      if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
    };
  }, [state, pushToCloud]);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash || '';
      if (hash.startsWith('#pair=')) {
        const pairId = hash.replace('#pair=', '').trim();
        const pairMember = state.members.find((m) => m.id === pairId);
        if (pairMember) {
          setParentUnlocked(false);
          setActiveView('switcher');
          setModalCtx(pairMember);
          setInputVal('');
          setPairError('');
          setModal('pair');
        }
        return;
      }
      if (hash.startsWith('#profile=')) {
        const id = hash.replace('#profile=', '').trim();
        if (state.members.some((m) => m.id === id)) {
          saveSessionMemberId(id);
          setActiveMemberId(id);
          setActiveView('member');
        }
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
    // Only sync on mount / browser hashchange, never when editing state.members
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toast = (msg, tone = 'indigo') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, msg, tone }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  };

  const fire = () => confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });

  const selectMember = (id) => {
    saveSessionMemberId(id);
    setActiveMemberId(id);
    setActiveView('member');
    window.location.hash = `profile=${id}`;
  };

  const handleNav = (target) => {
    if (target === 'parent' && !parentUnlocked) {
      setInputVal('');
      setModal('pin');
      return;
    }
    if (target !== 'member') {
      clearSessionMemberId();
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }
    setActiveView(target);
  };

  const handleApproveChore = (choreId) => {
    const chore = state.chores.find((c) => c.id === choreId);
    if (!chore) return;
    const txId = `t-${Date.now()}`;
    const limit = chore.frequency === 'Weekly' && chore.weeklyLimit > 1 ? chore.weeklyLimit : 1;
    const nextDone = (chore.weeklyDone || 0) + 1;
    const hitCap = nextDone >= limit;
    const isRot = Array.isArray(chore.rotation) && chore.rotation.length > 1;
    const prevWeeklyDone = chore.weeklyDone || 0;
    const prevAssignedTo = chore.assignedTo;
    const prevRotationIndex = chore.rotationIndex || 0;

    setState((prev) => {
      const kid = prev.members.find((m) => m.id === chore.assignedTo);
      return {
        ...prev,
        chores: prev.chores.map((c) => {
          if (c.id !== choreId) return c;
          if (!hitCap) {
            const rotated = isRot ? advanceRotation(c) : { ...c, status: 'open', proofUrl: null, rejectionReason: '' };
            return { ...rotated, weeklyDone: nextDone, streak: (c.streak || 0) + 1 };
          }
          return { ...c, weeklyDone: limit > 1 ? nextDone : c.weeklyDone, status: 'approved', streak: (c.streak || 0) + 1 };
        }),
        members: prev.members.map((m) =>
          m.id === chore.assignedTo
            ? { ...m, balance: +(m.balance + chore.reward).toFixed(2), monthlyEarned: +(m.monthlyEarned + chore.reward).toFixed(2), creditScore: m.ageGroup === 'teen' ? Math.min(850, m.creditScore + 5) : m.creditScore }
            : m
        ),
        transactions: chore.reward > 0 && kid ? [{ id: txId, memberId: kid.id, type: 'chore_payout', amount: chore.reward, note: `Approved: ${chore.title}${limit > 1 ? ` (${nextDone}/${limit})` : ''}`, date: 'Just now' }, ...prev.transactions] : prev.transactions,
      };
    });
    setUndoData({ choreId, memberId: chore.assignedTo, amount: chore.reward, txId, prevWeeklyDone, prevAssignedTo, prevRotationIndex });
    setTimeout(() => setUndoData(null), 5000);
    fire();
    toast(
      limit > 1
        ? `Approved (${nextDone}/${limit} this week) & paid ${fmt(chore.reward)}!`
        : `Approved & paid ${fmt(chore.reward)}!`,
      'emerald'
    );
  };

  const handleUndoApprove = () => {
    if (!undoData) return;
    setState((prev) => ({
      ...prev,
      chores: prev.chores.map((c) =>
        c.id === undoData.choreId
          ? {
              ...c,
              status: 'pending_approval',
              weeklyDone: undoData.prevWeeklyDone ?? c.weeklyDone,
              assignedTo: undoData.prevAssignedTo ?? c.assignedTo,
              rotationIndex: undoData.prevRotationIndex ?? c.rotationIndex,
              streak: Math.max(0, (c.streak || 1) - 1),
            }
          : c
      ),
      members: prev.members.map((m) =>
        m.id === undoData.memberId
          ? {
              ...m,
              balance: +(m.balance - undoData.amount).toFixed(2),
              monthlyEarned: +(m.monthlyEarned - undoData.amount).toFixed(2),
              creditScore: m.ageGroup === 'teen' ? Math.max(300, m.creditScore - 5) : m.creditScore,
            }
          : m
      ),
      transactions: prev.transactions.filter((t) => t.id !== undoData.txId),
    }));
    setUndoData(null);
    toast('Approval undone.', 'indigo');
  };

  const finalizeChore = (choreId, proof = null) => {
    const chore = state.chores.find((c) => c.id === choreId);
    if (!chore) return;
    if (chore.requireApproval === false) {
      handleApproveChore(choreId);
      return;
    }
    setState((prev) => ({
      ...prev,
      chores: prev.chores.map((c) => (c.id === choreId ? { ...c, status: 'pending_approval', proofUrl: proof, rejectionReason: '' } : c)),
      notifications: [{ id: `n-${Date.now()}`, text: `Chore "${chore.title}" submitted for approval.`, time: 'Just now', read: false }, ...prev.notifications],
    }));
    fire();
    toast('Nice job! Sent to Parent Hub for approval.', 'emerald');
  };

  const handleCompleteChore = (choreId) => {
    const chore = state.chores.find((c) => c.id === choreId);
    if (!chore) return;
    if (chore.photoRequired) {
      setProofUrl(null);
      setModalCtx(chore);
      setModal('photo');
    } else {
      finalizeChore(choreId, null);
    }
  };

  const submitKidCode = () => {
    const m = state.members.find((x) => x.kidCode === inputVal.trim());
    if (m) {
      setModal(null);
      selectMember(m.id);
    } else {
      toast('No kid profile matches that code.', 'rose');
    }
  };

  const submitReject = () => {
    if (!inputVal.trim()) {
      toast('Please enter a short note for your child.', 'amber');
      return;
    }
    setState((prev) => ({
      ...prev,
      chores: prev.chores.map((c) => (c.id === modalCtx.id ? { ...c, status: 'rejected', rejectionReason: inputVal.trim() } : c)),
    }));
    setModal(null);
    toast('Chore returned with feedback.', 'amber');
  };

  const handleApplySetupWizard = ({ familyName, parentPin, monthlyTarget, kids }) => {
    const themes = [
      'from-emerald-500 to-teal-600',
      'from-purple-500 to-pink-600',
      'from-blue-500 to-cyan-500',
      'from-orange-500 to-rose-500',
    ];
    const avatars = ['🌟', '🎨', '⚽', '🚀', '🦄', '🎧'];
    const newMembers = kids.map((k, idx) => ({
      id: `kid-${k.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'child'}-${Date.now().toString(36).slice(-3)}-${idx}`,
      name: k.name,
      age: k.age,
      ageGroup: k.ageGroup,
      avatar: k.ageGroup === 'teen' ? '🎧' : avatars[idx % avatars.length],
      theme: themes[idx % themes.length],
      kidCode: String(Math.floor(1000 + Math.random() * 9000)),
      balance: 0,
      savings: 0,
      monthlyEarned: 0,
      monthlyTarget,
      creditScore: 680,
      splits: { spend: 50, save: 40, give: 10 },
      goals: [{ id: `g-${Date.now()}-${idx}`, title: 'First Savings Goal', target: monthlyTarget, saved: 0, emoji: '🎯' }],
      loans: [],
      completedLessons: [],
    }));

    const base = getDefaultState();
    setState({
      ...base,
      familyName,
      parentPin,
      members: newMembers,
    });
    setParentUnlocked(true);
    setModal(null);
    setActiveView('parent');
    toast(`Welcome, ${familyName}! Your clean $0.00 ledger is ready.`, 'emerald');
  };

  const handleAddGoal = (memberId, goal) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId ? { ...m, goals: [...m.goals, { id: `g-${Date.now()}`, saved: 0, ...goal }] } : m
      ),
    }));
    toast(`Added goal "${goal.title}"!`, 'emerald');
  };

  const activeMember = state.members.find((m) => m.id === activeMemberId) || state.members[0];
  const isTeenDark = activeView === 'member' && activeMember?.ageGroup === 'teen';
  const isDark = darkMode || isTeenDark;
  useEffect(() => {
    saveDarkMode(darkMode);
    document.body.classList.toggle('chrs-dark', darkMode);
    return () => document.body.classList.remove('chrs-dark');
  }, [darkMode]);
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${darkMode ? 'chrs-dark' : ''} ${isDark ? 'bg-[#090D16] text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <TopBar
        activeView={activeView}
        isDark={isDark}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        unreadCount={unreadCount}
        onNav={handleNav}
        onOpenShare={() => setModal('share')}
        onOpenNotifs={() => {
          setState((prev) => ({ ...prev, notifications: prev.notifications.map((n) => ({ ...n, read: true })) }));
          setModal('notifs');
        }}
      />

      <div className="no-print flex-1">
        {activeView === 'switcher' && (
          <ProfileSwitcher
            familyName={state.familyName}
            parentPin={state.parentPin}
            members={state.members}
            onSelectMember={selectMember}
            onOpenParent={() => handleNav('parent')}
            onOpenKidCode={() => { setInputVal(''); setModal('kidcode'); }}
            onOpenSetup={() => setModal('setup')}
          />
        )}

        {activeView === 'member' && activeMember && (
          activeMember.ageGroup === 'teen' ? (
            <TeenDashboard
              member={activeMember}
              vacationMode={state.vacationMode}
              chores={state.chores}
              transactions={state.transactions}
              moneyTips={state.moneyTips}
              weeklyInterestRate={state.weeklyInterestRate}
              onCompleteChore={handleCompleteChore}
              onUpdateSplit={(memberId, key, val) => {
                setState((prev) => ({
                  ...prev,
                  members: prev.members.map((m) => {
                    if (m.id !== memberId) return m;
                    const next = { ...m.splits, [key]: val };
                    if (key === 'spend') {
                      next.save = Math.min(next.save, 100 - val);
                    } else if (key === 'save') {
                      next.spend = Math.min(next.spend, 100 - val);
                    }
                    next.give = Math.max(0, 100 - next.spend - next.save);
                    return { ...m, splits: next };
                  }),
                }));
              }}
              onRequestLoan={(memberId) => {
                setState((prev) => ({
                  ...prev,
                  members: prev.members.map((m) => (m.id === memberId ? { ...m, balance: +(m.balance + 5).toFixed(2), loans: [...m.loans, { id: `l-${Date.now()}`, remaining: 5 }] } : m)),
                  transactions: [{ id: `t-${Date.now()}`, memberId, type: 'loan_disbursement', amount: 5, note: '0% Parent Micro-Loan', date: 'Just now' }, ...prev.transactions],
                }));
                toast('$5.00 0% Micro-Loan credited!', 'emerald');
              }}
              onUpdateProfileStyle={(memberId, patch) => {
                setState((prev) => ({
                  ...prev,
                  members: prev.members.map((m) => (m.id === memberId ? { ...m, ...patch } : m)),
                }));
                toast('Profile updated!', 'emerald');
              }}
              onRepayLoan={(memberId) => {
                const m = state.members.find((x) => x.id === memberId);
                if (!m || m.balance < 2) { toast('Need at least $2.00 balance to repay.', 'amber'); return; }
                setState((prev) => ({
                  ...prev,
                  members: prev.members.map((x) => {
                    if (x.id !== memberId) return x;
                    let paid = false;
                    const loans = x.loans.map((l) => { if (!paid && l.remaining > 0) { paid = true; return { ...l, remaining: +(l.remaining - Math.min(2, l.remaining)).toFixed(2) }; } return l; });
                    return { ...x, balance: +(x.balance - 2).toFixed(2), creditScore: Math.min(850, x.creditScore + 10), loans };
                  }),
                  transactions: [{ id: `t-${Date.now()}`, memberId, type: 'loan_repayment', amount: -2, note: 'Micro-Loan Repayment (+10 Credit Score)', date: 'Just now' }, ...prev.transactions],
                }));
                toast('Repaid $2.00! Credit Score +10.', 'emerald');
              }}
            />
          ) : (
            <KidDashboard
              member={activeMember}
              vacationMode={state.vacationMode}
              chores={state.chores}
              choreSuggestions={state.choreSuggestions || []}
              goalRequests={state.goalRequests || []}
              transactions={state.transactions}
              investmentOptions={state.investmentOptions}
              investments={state.investments}
              payoutRequests={state.payoutRequests}
              weeklyInterestRate={state.weeklyInterestRate}
              onCompleteChore={handleCompleteChore}
              onSuggestChore={(memberId, { title, suggestedReward, frequency, note }) => {
                const kid = state.members.find((m) => m.id === memberId);
                setState((prev) => ({
                  ...prev,
                  choreSuggestions: [{ id: `cs-${Date.now()}`, memberId, title, suggestedReward, frequency, note, status: 'pending', parentComment: '' }, ...(prev.choreSuggestions || [])],
                  notifications: [{ id: `n-${Date.now()}`, text: `${kid ? kid.name : 'A child'} suggested a chore: "${title}" (${fmt(suggestedReward)})`, time: 'Just now', read: false }, ...prev.notifications],
                }));
                toast('Chore suggestion sent to Parent Hub!', 'emerald');
              }}
              onDismissSuggestion={(sugId) => {
                setState((prev) => ({
                  ...prev,
                  choreSuggestions: (prev.choreSuggestions || []).filter((s) => s.id !== sugId),
                }));
              }}
              onTransferGoal={(memberId, goalId) => { setModalCtx({ memberId, goalId }); setInputVal('1.00'); setModal('transfer'); }}
              onAddGoal={handleAddGoal}
              onRequestGoalChange={(memberId, goalId, { action, title, target, emoji, note }) => {
                const kid = state.members.find((m) => m.id === memberId);
                const goal = kid?.goals.find((g) => g.id === goalId);
                if (!goal) return;
                setState((prev) => ({
                  ...prev,
                  goalRequests: [
                    {
                      id: `gr-${Date.now()}`,
                      memberId,
                      goalId,
                      action,
                      currentTitle: goal.title,
                      currentTarget: goal.target,
                      currentEmoji: goal.emoji,
                      savedAmount: goal.saved || 0,
                      title: action === 'edit' ? title : goal.title,
                      target: action === 'edit' ? target : goal.target,
                      emoji: action === 'edit' ? emoji : goal.emoji,
                      note: note || '',
                      status: 'pending',
                      parentComment: '',
                    },
                    ...(prev.goalRequests || []),
                  ],
                  notifications: [
                    {
                      id: `n-${Date.now()}`,
                      text: `${kid ? kid.name : 'A child'} requested to ${action} goal "${goal.title}"`,
                      time: 'Just now',
                      read: false,
                    },
                    ...prev.notifications,
                  ],
                }));
                toast(`Goal ${action} request sent to Parent Hub!`, 'emerald');
              }}
              onDismissGoalRequest={(reqId) => {
                setState((prev) => ({
                  ...prev,
                  goalRequests: (prev.goalRequests || []).filter((r) => r.id !== reqId),
                }));
              }}
              onClaimGoal={(memberId, goalId) => {
                const m = state.members.find((x) => x.id === memberId);
                const g = m?.goals.find((x) => x.id === goalId);
                if (!g) return;
                setState((prev) => ({
                  ...prev,
                  members: prev.members.map((x) =>
                    x.id === memberId ? { ...x, goals: x.goals.filter((item) => item.id !== goalId) } : x
                  ),
                  transactions: [{ id: `t-${Date.now()}`, memberId, type: 'goal_claimed', amount: 0, note: `🎉 Goal Reached: ${g.title} (${fmt(g.saved)})`, date: 'Just now' }, ...prev.transactions],
                }));
                fire();
                toast(`Congrats! "${g.title}" claimed!`, 'emerald');
              }}
              onVaultTransfer={(memberId, type, amt) => {
                const m = state.members.find((x) => x.id === memberId);
                if (!m || isNaN(amt) || amt <= 0) { toast('Enter a valid amount.', 'rose'); return; }
                if (type === 'deposit' && amt > m.balance) { toast('Not enough in Spending Wallet.', 'rose'); return; }
                if (type === 'withdraw' && amt > m.savings) { toast('Not enough in The Vault.', 'rose'); return; }
                setState((prev) => ({
                  ...prev,
                  members: prev.members.map((x) =>
                    x.id === memberId ? { ...x, balance: +(x.balance + (type === 'deposit' ? -amt : amt)).toFixed(2), savings: +(x.savings + (type === 'deposit' ? amt : -amt)).toFixed(2) } : x
                  ),
                  transactions: [{ id: `t-${Date.now()}`, memberId, type: 'savings_transfer', amount: type === 'deposit' ? -amt : amt, note: type === 'deposit' ? 'Moved to The Vault 🔒' : 'Withdrew from The Vault 💸', date: 'Just now' }, ...prev.transactions],
                }));
                fire();
                toast(type === 'deposit' ? `Saved ${fmt(amt)} in The Vault!` : `Moved ${fmt(amt)} to Wallet!`, 'emerald');
              }}
              onInvest={(memberId, plan, amt) => {
                const m = state.members.find((x) => x.id === memberId);
                if (!m || isNaN(amt) || amt < plan.minAmount || amt > m.balance) { toast(`Enter between ${fmt(plan.minAmount)} and ${fmt(m?.balance || 0)}.`, 'rose'); return; }
                const mat = new Date();
                mat.setDate(mat.getDate() + plan.durationDays);
                const profit = +(amt * (plan.rate / 100)).toFixed(2);
                setState((prev) => ({
                  ...prev,
                  members: prev.members.map((x) => (x.id === memberId ? { ...x, balance: +(x.balance - amt).toFixed(2) } : x)),
                  investments: [{ id: `inv-${Date.now()}`, kidId: memberId, planTitle: plan.title, principal: amt, interestAmount: profit, maturityDate: mat.toLocaleDateString(), maturityIso: mat.toISOString().slice(0, 10), status: 'active' }, ...prev.investments],
                  transactions: [{ id: `t-${Date.now()}`, memberId, type: 'investment', amount: -amt, note: `Invested in ${plan.title}`, date: 'Just now' }, ...prev.transactions],
                }));
                fire();
                toast(`Invested ${fmt(amt)} in ${plan.title}!`, 'emerald');
              }}
              onRequestCashOut={(memberId, amt, reason) => {
                const m = state.members.find((x) => x.id === memberId);
                if (!m || !reason.trim() || isNaN(amt) || amt <= 0 || amt > m.balance) { toast('Check amount and reason.', 'rose'); return; }
                setState((prev) => ({
                  ...prev,
                  payoutRequests: [{ id: `pr-${Date.now()}`, memberId, amount: amt, reason: reason.trim(), status: 'pending' }, ...prev.payoutRequests],
                  notifications: [{ id: `n-${Date.now()}`, text: `${m.name} requested ${fmt(amt)} cash out: ${reason.trim()}`, time: 'Just now', read: false }, ...prev.notifications],
                }));
                toast('Cash out request sent to Parent Hub!', 'emerald');
              }}
              onCancelCashOut={(reqId) => {
                setState((prev) => ({ ...prev, payoutRequests: prev.payoutRequests.filter((r) => r.id !== reqId) }));
                toast('Cash out request cancelled.', 'amber');
              }}
              onUpdateProfileStyle={(memberId, patch) => {
                setState((prev) => ({
                  ...prev,
                  members: prev.members.map((m) => (m.id === memberId ? { ...m, ...patch } : m)),
                }));
                toast('Profile updated!', 'emerald');
              }}
              onCompleteLesson={(memberId, lessonId, lessonTitle) => {
                const m = state.members.find((x) => x.id === memberId);
                const existing = m?.completedLessons || [];
                const alreadyDone = existing.includes(lessonId);
                const today = new Date().toLocaleDateString();
                setState((prev) => ({
                  ...prev,
                  members: prev.members.map((x) => {
                    if (x.id !== memberId) return x;
                    const prevRes = x.lessonResults?.[lessonId] || {};
                    if (prevRes.passed || alreadyDone) return x;
                    const nextAttempts = (prevRes.attempts || 0) + 1;
                    return {
                      ...x,
                      completedLessons: [...(x.completedLessons || []), lessonId],
                      lessonResults: {
                        ...(x.lessonResults || {}),
                        [lessonId]: {
                          passed: true,
                          completedAt: prevRes.completedAt || today,
                          attempts: nextAttempts,
                        },
                      },
                    };
                  }),
                }));
                if (!alreadyDone) {
                  fire();
                  toast(`Mastered "${lessonTitle}"!`, 'emerald');
                }
              }}
              onQuizAttempt={(memberId, lessonId, isCorrect) => {
                if (isCorrect) return; // handled by onCompleteLesson
                setState((prev) => ({
                  ...prev,
                  members: prev.members.map((x) => {
                    if (x.id !== memberId) return x;
                    const prevRes = x.lessonResults?.[lessonId] || {};
                    if (prevRes.passed || (x.completedLessons || []).includes(lessonId)) return x;
                    return {
                      ...x,
                      lessonResults: {
                        ...(x.lessonResults || {}),
                        [lessonId]: {
                          ...prevRes,
                          passed: Boolean(prevRes.passed),
                          attempts: (prevRes.attempts || 0) + 1,
                        },
                      },
                    };
                  }),
                }));
              }}
            />
          )
        )}

        {activeView === 'parent' && (
          <ParentHub
            state={state}
            onSelectMember={selectMember}
            onApproveChore={handleApproveChore}
            onRejectChore={(choreId) => { setModalCtx(state.chores.find((c) => c.id === choreId)); setInputVal(''); setModal('reject'); }}
            onUpdateChore={(choreId, patch) => {
              setState((prev) => ({
                ...prev,
                chores: prev.chores.map((c) => {
                  if (c.id !== choreId) return c;
                  const r = patch.reward ?? c.reward;
                  const tier = r >= 1.25 ? 'Tier 3 · Weekend Bounty' : r > 0 ? 'Tier 2 · Weekly Core' : 'Tier 0 · Citizen Habit';
                  return { ...c, ...patch, tier };
                }),
              }));
              toast('Chore updated!', 'emerald');
            }}
            onDeleteChore={(choreId) => {
              setState((prev) => ({ ...prev, chores: prev.chores.filter((c) => c.id !== choreId) }));
              toast('Chore removed.', 'amber');
            }}
            onReopenChore={(choreId) => {
              const target = state.chores.find((c) => c.id === choreId);
              const rotated = target?.rotation?.length > 1;
              setState((prev) => ({ ...prev, chores: prev.chores.map((c) => (c.id === choreId ? advanceRotation(c, { resetWeekly: true }) : c)) }));
              toast(rotated ? 'Chore re-opened & rotated to next kid!' : 'Chore re-opened for next cycle!', 'indigo');
            }}
            onRotateChore={(choreId) => {
              const target = state.chores.find((c) => c.id === choreId);
              if (!target || !Array.isArray(target.rotation) || target.rotation.length < 2) return;
              const nextIdx = ((target.rotationIndex || 0) + 1) % target.rotation.length;
              const nextKid = state.members.find((m) => m.id === target.rotation[nextIdx]);
              setState((prev) => ({
                ...prev,
                chores: prev.chores.map((c) => (c.id === choreId ? advanceRotation(c) : c)),
              }));
              toast(`Turn passed to ${nextKid ? nextKid.name : 'next kid'}!`, 'indigo');
            }}
            onBulkResetChores={(freq) => {
              let count = 0;
              setState((prev) => ({
                ...prev,
                chores: prev.chores.map((c) => {
                  if (c.frequency === freq && (c.status === 'approved' || (c.weeklyDone || 0) > 0)) {
                    count += 1;
                    return advanceRotation(c, { resetWeekly: true });
                  }
                  return c;
                }),
              }));
              toast(count > 0 ? `Reset ${count} ${freq.toLowerCase()} chore(s)!` : `No completed ${freq.toLowerCase()} chores to reset.`, count > 0 ? 'indigo' : 'amber');
            }}
            onBulkUpdateRewards={(updatesMap, memberTargetUpdates) => {
              const ids = Object.keys(updatesMap);
              if (ids.length === 0) return;
              setState((prev) => ({
                ...prev,
                chores: prev.chores.map((c) => {
                  if (!(c.id in updatesMap)) return c;
                  const r = updatesMap[c.id];
                  const tier = r >= 1.25 ? 'Tier 3 · Weekend Bounty' : r > 0 ? 'Tier 2 · Weekly Core' : 'Tier 0 · Citizen Habit';
                  return { ...c, reward: r, tier };
                }),
                members: memberTargetUpdates
                  ? prev.members.map((m) => (m.id in memberTargetUpdates ? { ...m, monthlyTarget: memberTargetUpdates[m.id] } : m))
                  : prev.members,
              }));
              toast(`Updated ${ids.length} chore value(s) to fit monthly budget!`, 'emerald');
            }}
            onAcceptSuggestion={(sugId, finalReward, comment) => {
              const sug = (state.choreSuggestions || []).find((s) => s.id === sugId);
              if (!sug) return;
              const tier = finalReward >= 1.25 ? 'Tier 3 · Weekend Bounty' : finalReward > 0 ? 'Tier 2 · Weekly Core' : 'Tier 0 · Citizen Habit';
              setState((prev) => ({
                ...prev,
                choreSuggestions: (prev.choreSuggestions || []).map((s) =>
                  s.id === sugId ? { ...s, status: 'accepted', suggestedReward: finalReward, parentComment: comment.trim() || 'Great idea! Added to your chores.' } : s
                ),
                chores: [{ id: `c-${Date.now()}`, assignedTo: sug.memberId, title: sug.title, tier, frequency: sug.frequency, reward: finalReward, photoRequired: false, requireApproval: true, status: 'open', streak: 0, proofUrl: null, rejectionReason: '' }, ...prev.chores],
              }));
              fire();
              toast(`Accepted "${sug.title}" and added to chores!`, 'emerald');
            }}
            onRejectSuggestion={(sugId, comment) => {
              if (!comment.trim()) {
                toast('Please add a short comment explaining why.', 'amber');
                return;
              }
              setState((prev) => ({
                ...prev,
                choreSuggestions: (prev.choreSuggestions || []).map((s) =>
                  s.id === sugId ? { ...s, status: 'rejected', parentComment: comment.trim() } : s
                ),
              }));
              toast('Suggestion declined with comment.', 'amber');
            }}
            onApproveGoalRequest={(reqId, comment) => {
              const req = (state.goalRequests || []).find((r) => r.id === reqId);
              if (!req) return;
              setState((prev) => {
                const kid = prev.members.find((m) => m.id === req.memberId);
                const goal = kid?.goals.find((g) => g.id === req.goalId);
                const refund = req.action === 'delete' && goal ? Number(goal.saved) || 0 : 0;
                const members = prev.members.map((m) => {
                  if (m.id !== req.memberId) return m;
                  if (req.action === 'delete') {
                    return {
                      ...m,
                      balance: +(m.balance + refund).toFixed(2),
                      goals: m.goals.filter((g) => g.id !== req.goalId),
                    };
                  }
                  return {
                    ...m,
                    goals: m.goals.map((g) =>
                      g.id === req.goalId
                        ? { ...g, title: req.title, target: Math.max(1, Number(req.target) || g.target), emoji: req.emoji || g.emoji }
                        : g
                    ),
                  };
                });
                const newTx =
                  refund > 0
                    ? [{ id: `t-${Date.now()}`, memberId: req.memberId, type: 'goal_refund', amount: refund, note: `Deleted goal "${req.currentTitle}" (refunded to wallet)`, date: 'Just now' }, ...prev.transactions]
                    : prev.transactions;
                return {
                  ...prev,
                  members,
                  transactions: newTx,
                  goalRequests: (prev.goalRequests || []).map((r) =>
                    r.id === reqId
                      ? { ...r, status: 'approved', parentComment: comment.trim() || (req.action === 'delete' ? 'Goal removed.' : 'Goal updated!') }
                      : r
                  ),
                };
              });
              toast(req.action === 'delete' ? 'Goal deleted (any saved money returned to wallet).' : 'Goal updated!', 'emerald');
            }}
            onRejectGoalRequest={(reqId, comment) => {
              if (!comment.trim()) {
                toast('Please add a short comment explaining why.', 'amber');
                return;
              }
              setState((prev) => ({
                ...prev,
                goalRequests: (prev.goalRequests || []).map((r) =>
                  r.id === reqId ? { ...r, status: 'rejected', parentComment: comment.trim() } : r
                ),
              }));
              toast('Goal request declined with comment.', 'amber');
            }}
            onApproveCashOut={(reqId) => {
              const req = state.payoutRequests.find((r) => r.id === reqId);
              if (!req) return;
              setState((prev) => ({
                ...prev,
                payoutRequests: prev.payoutRequests.map((r) => (r.id === reqId ? { ...r, status: 'approved' } : r)),
                members: prev.members.map((m) => (m.id === req.memberId ? { ...m, balance: Math.max(0, +(m.balance - req.amount).toFixed(2)) } : m)),
                transactions: [{ id: `t-${Date.now()}`, memberId: req.memberId, type: 'cash_out', amount: -req.amount, note: `Cash Out: ${req.reason}`, date: 'Just now' }, ...prev.transactions],
              }));
              toast('Cash out approved!', 'emerald');
            }}
            onDeclineCashOut={(reqId) => {
              setState((prev) => ({ ...prev, payoutRequests: prev.payoutRequests.map((r) => (r.id === reqId ? { ...r, status: 'declined' } : r)) }));
              toast('Cash out declined.', 'amber');
            }}
            onAddChore={({ title, assignedTo, assignedIds, rotation, reward, photoRequired, requireApproval, tier, frequency, weeklyLimit }) => {
              const normTitle = title.trim().toLowerCase();
              const resolvedTier = tier || (reward >= 1.25 ? 'Tier 3 · Weekend Bounty' : reward > 0 ? 'Tier 2 · Weekly Core' : 'Tier 0 · Citizen Habit');
              const freq = frequency || 'Weekly';
              const capObj = freq === 'Weekly' && weeklyLimit > 1 ? { weeklyLimit, weeklyDone: 0 } : {};
              const hasKidChore = (c, kidId) =>
                c.title.trim().toLowerCase() === normTitle &&
                (c.assignedTo === kidId || (Array.isArray(c.rotation) && c.rotation.includes(kidId)));

              const isRot = Array.isArray(rotation) && rotation.length > 1;
              if (isRot) {
                const alreadyRot = state.chores.some(
                  (c) => c.title.trim().toLowerCase() === normTitle && Array.isArray(c.rotation) && c.rotation.length > 1
                );
                if (alreadyRot) {
                  toast(`"${title}" is already set up as an alternating chore.`, 'amber');
                  return;
                }
                const firstKid = state.members.find((m) => m.id === rotation[0]);
                setState((prev) => ({
                  ...prev,
                  chores: [
                    {
                      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                      assignedTo: rotation[0],
                      rotation,
                      rotationIndex: 0,
                      title: title.trim(),
                      tier: resolvedTier,
                      frequency: freq,
                      ...capObj,
                      reward,
                      photoRequired,
                      requireApproval: requireApproval ?? true,
                      status: 'open',
                      streak: 0,
                      proofUrl: null,
                      rejectionReason: '',
                    },
                    // Remove any non-alternating duplicate of the same title for kids in this rotation
                    ...prev.chores.filter(
                      (c) => !(c.title.trim().toLowerCase() === normTitle && !Array.isArray(c.rotation) && rotation.includes(c.assignedTo))
                    ),
                  ],
                }));
                toast(`Added alternating "${title.trim()}" (starts with ${firstKid ? firstKid.name : 'first kid'})!`, 'emerald');
                return;
              }

              const targetIds = Array.isArray(assignedIds) && assignedIds.length > 0 ? assignedIds : [assignedTo];
              const freshIds = targetIds.filter((id) => !state.chores.some((c) => hasKidChore(c, id)));
              if (freshIds.length === 0) {
                toast(`"${title.trim()}" is already assigned to the selected kid(s).`, 'amber');
                return;
              }
              const newChores = freshIds.map((id, idx) => ({
                id: `c-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
                assignedTo: id,
                title: title.trim(),
                tier: resolvedTier,
                frequency: freq,
                ...capObj,
                reward,
                photoRequired,
                requireApproval: requireApproval ?? true,
                status: 'open',
                streak: 0,
                proofUrl: null,
                rejectionReason: '',
              }));
              const names = freshIds.map((id) => state.members.find((m) => m.id === id)?.name || 'child').join(' & ');
              setState((prev) => ({
                ...prev,
                chores: [...newChores, ...prev.chores],
              }));
              toast(`Assigned "${title.trim()}" to ${names}!`, 'emerald');
            }}
            onLoadPack={(memberId) => {
              const kid = state.members.find((m) => m.id === memberId);
              const starter = [
                CHORE_CATALOG.find((c) => c.title.includes('Make Bed')),
                CHORE_CATALOG.find((c) => c.title.includes('Dishwasher')),
                CHORE_CATALOG.find((c) => c.title.includes('Trash')),
                CHORE_CATALOG.find((c) => c.title.includes('Laundry')),
                CHORE_CATALOG.find((c) => c.title.includes('Vacuum')),
              ].filter(Boolean);
              const toAdd = starter.filter(
                (item) =>
                  !state.chores.some(
                    (c) =>
                      c.title.trim().toLowerCase() === item.title.trim().toLowerCase() &&
                      (c.assignedTo === memberId || (Array.isArray(c.rotation) && c.rotation.includes(memberId)))
                  )
              );
              if (toAdd.length === 0) {
                toast(`${kid ? kid.name : 'Child'} already has all 5 starter chores!`, 'amber');
                return;
              }
              setState((prev) => ({
                ...prev,
                chores: [
                  ...toAdd.map((item, idx) => ({
                    id: `c-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
                    assignedTo: memberId,
                    title: item.title,
                    tier: item.tier,
                    frequency: item.frequency,
                    reward: item.reward,
                    photoRequired: item.photoRequired,
                    requireApproval: true,
                    status: 'open',
                    streak: 0,
                    proofUrl: null,
                    rejectionReason: '',
                  })),
                  ...prev.chores,
                ],
              }));
              toast(`Loaded ${toAdd.length} starter chore(s) for ${kid ? kid.name : 'child'}!`, 'emerald');
            }}
            onSetInterestRate={(val) => setState((prev) => ({ ...prev, weeklyInterestRate: val }))}
            onPayInterest={() => {
              const rate = state.weeklyInterestRate / 100;
              let totalPaid = 0;
              const newTx = [];
              const members = state.members.map((m) => {
                const vaultEarn = +(m.savings * rate).toFixed(2);
                let goalEarn = 0;
                const goals = m.goals.map((g) => {
                  const earn = +(g.saved * rate).toFixed(2);
                  goalEarn += earn;
                  return { ...g, saved: +(g.saved + earn).toFixed(2) };
                });
                const kidTotal = +(vaultEarn + goalEarn).toFixed(2);
                if (kidTotal > 0) {
                  totalPaid += kidTotal;
                  newTx.push({ id: `t-${Date.now()}-${m.id}`, memberId: m.id, type: 'interest', amount: kidTotal, note: `Weekly ${state.weeklyInterestRate}% Compound Interest`, date: 'Just now' });
                }
                return { ...m, savings: +(m.savings + vaultEarn).toFixed(2), goals };
              });
              if (totalPaid <= 0) {
                toast('No funds in Vault or Savings Goals to pay interest on yet.', 'amber');
                return;
              }
              setState((prev) => ({ ...prev, members, transactions: [...newTx, ...prev.transactions] }));
              fire();
              toast(`Paid ${fmt(totalPaid)} in weekly interest!`, 'emerald');
            }}
            onCreatePlan={(plan) => {
              setState((prev) => ({ ...prev, investmentOptions: [...prev.investmentOptions, { id: `plan-${Date.now()}`, ...plan }] }));
              toast('Investment plan created!', 'emerald');
            }}
            onDeletePlan={(id) => {
              setState((prev) => ({ ...prev, investmentOptions: prev.investmentOptions.filter((p) => p.id !== id) }));
            }}
            onMatureInvestment={(invId) => {
              const inv = state.investments.find((i) => i.id === invId);
              if (!inv) return;
              const payout = +(inv.principal + inv.interestAmount).toFixed(2);
              setState((prev) => ({
                ...prev,
                investments: prev.investments.map((i) => (i.id === invId ? { ...i, status: 'matured' } : i)),
                members: prev.members.map((m) => (m.id === inv.kidId ? { ...m, balance: +(m.balance + payout).toFixed(2) } : m)),
                transactions: [{ id: `t-${Date.now()}`, memberId: inv.kidId, type: 'investment', amount: payout, note: `Matured CD: ${inv.planTitle} (+${fmt(inv.interestAmount)} profit)`, date: 'Just now' }, ...prev.transactions],
              }));
              fire();
              toast(`CD matured! Paid ${fmt(payout)} (incl. ${fmt(inv.interestAmount)} profit).`, 'emerald');
            }}
            onBreakInvestment={(invId) => {
              const inv = state.investments.find((i) => i.id === invId);
              if (!inv) return;
              setState((prev) => ({
                ...prev,
                investments: prev.investments.map((i) => (i.id === invId ? { ...i, status: 'broken' } : i)),
                members: prev.members.map((m) => (m.id === inv.kidId ? { ...m, balance: +(m.balance + inv.principal).toFixed(2) } : m)),
                transactions: [{ id: `t-${Date.now()}`, memberId: inv.kidId, type: 'investment', amount: inv.principal, note: `Early Withdrawal: ${inv.planTitle}`, date: 'Just now' }, ...prev.transactions],
              }));
              toast('Investment broken (principal returned).', 'amber');
            }}
            onToggleVacationMode={() => setState((prev) => ({ ...prev, vacationMode: !prev.vacationMode }))}
            onUpdateFamilySettings={({ familyName, parentPin }) => {
              if (!/^\d{4}$/.test(parentPin)) {
                toast('Parent PIN must be 4 digits.', 'rose');
                return;
              }
              setState((prev) => ({ ...prev, familyName: familyName.trim() || prev.familyName, parentPin }));
              toast('Family settings saved!', 'emerald');
            }}
            onUpdateKid={(memberId, patch) => {
              setState((prev) => ({
                ...prev,
                members: prev.members.map((m) => (m.id === memberId ? { ...m, ...patch } : m)),
              }));
            }}
            onDeleteKid={(memberId) => {
              if (state.members.length <= 1) {
                toast('Keep at least one child profile.', 'amber');
                return;
              }
              if (loadSessionMemberId() === memberId) {
                clearSessionMemberId();
              }
              setState((prev) => ({
                ...prev,
                members: prev.members.filter((m) => m.id !== memberId),
                chores: prev.chores
                  .map((c) => {
                    if (Array.isArray(c.rotation) && c.rotation.includes(memberId)) {
                      const nextRot = c.rotation.filter((id) => id !== memberId);
                      if (nextRot.length === 0) return null;
                      if (nextRot.length === 1) {
                        const { rotation: _r, rotationIndex: _ri, ...rest } = c;
                        return { ...rest, assignedTo: nextRot[0] };
                      }
                      const nextIdx = (c.rotationIndex || 0) % nextRot.length;
                      return { ...c, rotation: nextRot, rotationIndex: nextIdx, assignedTo: c.assignedTo === memberId ? nextRot[nextIdx] : c.assignedTo };
                    }
                    return c.assignedTo === memberId ? null : c;
                  })
                  .filter(Boolean),
                payoutRequests: prev.payoutRequests.filter((r) => r.memberId !== memberId),
                investments: prev.investments.filter((i) => i.kidId !== memberId),
              }));
              toast('Child profile removed.', 'amber');
            }}
            onAdjustBalance={(memberId, delta, note) => {
              setState((prev) => ({
                ...prev,
                members: prev.members.map((m) =>
                  m.id === memberId ? { ...m, balance: Math.max(0, +(m.balance + delta).toFixed(2)) } : m
                ),
                transactions: [{ id: `t-${Date.now()}`, memberId, type: 'adjustment', amount: delta, note, date: 'Just now' }, ...prev.transactions],
              }));
              toast(`Balance adjusted (${delta >= 0 ? '+' : ''}${fmt(delta)})!`, delta >= 0 ? 'emerald' : 'amber');
            }}
            onAddGoal={handleAddGoal}
            onDeleteGoal={(memberId, goalId) => {
              setState((prev) => ({
                ...prev,
                members: prev.members.map((m) =>
                  m.id === memberId ? { ...m, goals: m.goals.filter((g) => g.id !== goalId) } : m
                ),
              }));
              toast('Goal removed.', 'amber');
            }}
            onAddKid={({ name, age, ageGroup }) => {
              setState((prev) => ({
                ...prev,
                members: [...prev.members, { id: `kid-${name.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now().toString(36).slice(-3)}`, name, age, ageGroup, avatar: ageGroup === 'teen' ? '🎧' : '🌟', theme: 'from-blue-500 to-cyan-500', kidCode: String(Math.floor(1000 + Math.random() * 9000)), balance: 0, savings: 0, monthlyEarned: 0, monthlyTarget: 20, creditScore: 680, splits: { spend: 50, save: 40, give: 10 }, goals: [{ id: `g-${Date.now()}`, title: 'First Savings Goal', target: 20, saved: 0, emoji: '🎯' }], loans: [], completedLessons: [] }],
              }));
              toast(`Added ${name}!`, 'emerald');
            }}
            onStartNewMonth={() => {
              setState((prev) => ({
                ...prev,
                members: prev.members.map((m) => ({ ...m, monthlyEarned: 0 })),
                chores: prev.chores.map((c) => (c.status === 'approved' || (c.weeklyDone || 0) > 0 ? advanceRotation(c, { resetWeekly: true }) : c)),
              }));
              toast('Started a fresh month! Monthly progress reset & chores re-opened.', 'indigo');
            }}
            onImportState={(imported) => {
              setState({ ...getDefaultState(), ...imported });
              toast('Family backup restored!', 'emerald');
            }}
            syncInfo={{
              ...getSupabaseConfig(),
              status: syncStatus,
              lastSyncedAt,
              error: syncError,
            }}
            onSyncPull={() => { pullFromCloud({ silent: false, force: true }); toast('Checking cloud for latest updates…', 'indigo'); }}
            onSyncPush={() => { pushToCloud(stateRef.current); toast('Pushing this device to Supabase…', 'emerald'); }}
            onSaveSupabaseConfig={(cfg) => {
              saveSupabaseConfig(cfg);
              lastRemoteUpdatedAtRef.current = null;
              setSyncTick((t) => t + 1);
              toast('Supabase credentials saved! Connecting…', 'emerald');
            }}
            onClearSupabaseConfig={() => {
              clearSupabaseConfig();
              lastRemoteUpdatedAtRef.current = null;
              setSyncStatus('local');
              setLastSyncedAt(null);
              setSyncError('');
              setSyncTick((t) => t + 1);
              toast('Disconnected from cloud sync.', 'amber');
            }}
            onOpenSetup={() => setModal('setup')}
            onOpenShare={() => setModal('share')}
            onPrintFridge={() => window.print()}
          />
        )}

        {activeView === 'admin' && (
          <SuperAdmin
            state={state}
            onPublishTip={(tip) => { setState((prev) => ({ ...prev, moneyTips: [{ id: `tip-${Date.now()}`, ...tip }, ...prev.moneyTips] })); toast('Money Tip published!', 'emerald'); }}
            onResetDemo={() => { setState(getDefaultState()); toast('Reset to clean $0.00 slate!', 'indigo'); }}
            onToast={toast}
          />
        )}
      </div>

      <Footer isDark={isDark} isKidMode={activeView === 'member'} onOpenParent={() => handleNav('parent')} />

      {/* Undo Toast */}
      {undoData && (
        <div className="no-print fixed bottom-16 left-4 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-4 text-sm">
          <span>Chore approved</span>
          <button onClick={handleUndoApprove} className="text-emerald-400 font-bold uppercase text-xs hover:underline">Undo</button>
        </div>
      )}

      {/* Print Sheet — Compact 1-Page Fridge Chore HQ & Money Map */}
      <div className="print-only max-w-4xl mx-auto text-slate-900">
        {(() => {
          const kidStats = state.members.map((m) => {
            const myChores = state.chores.filter(
              (c) => c.assignedTo === m.id || (Array.isArray(c.rotation) && c.rotation.includes(m.id))
            );
            const weeklyEst = myChores.reduce((sum, c) => {
              const mult = c.frequency === 'Daily' ? 7 : c.frequency === 'Weekly' ? (c.weeklyLimit > 1 ? c.weeklyLimit : 1) : 1;
              const share = Array.isArray(c.rotation) && c.rotation.length > 1 ? 1 / c.rotation.length : 1;
              return sum + (Number(c.reward) || 0) * mult * share;
            }, 0);
            const monthlyEst = myChores.reduce((sum, c) => {
              const mult = c.frequency === 'Daily' ? 30 : c.frequency === 'Weekly' ? 4.33 * (c.weeklyLimit > 1 ? c.weeklyLimit : 1) : c.frequency === 'Weekend' ? 4.33 : 1;
              const share = Array.isArray(c.rotation) && c.rotation.length > 1 ? 1 / c.rotation.length : 1;
              return sum + (Number(c.reward) || 0) * mult * share;
            }, 0);
            const goalSaved = (m.goals || []).reduce((gs, g) => gs + (Number(g.saved) || 0), 0);
            const vaultTotal = (Number(m.savings) || 0) + goalSaved;
            return { m, myChores, weeklyEst, monthlyEst, vaultTotal };
          });
          const totalWeekly = kidStats.reduce((s, k) => s + k.weeklyEst, 0);
          const totalMonthly = kidStats.reduce((s, k) => s + k.monthlyEst, 0);
          const totalVault = kidStats.reduce((s, k) => s + k.vaultTotal, 0);
          const rate = Number(state.weeklyInterestRate) || 0;
          const baseUrl = typeof window !== 'undefined' ? window.location.href.split('#')[0] : '';

          return (
            <>
              {/* Compact Header */}
              <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <ChrsLogo size={32} />
                  <div>
                    <h1 className="text-lg font-extrabold tracking-tight leading-tight">
                      {state.familyName} — Chore HQ &amp; Cash Command
                    </h1>
                    <p className="text-[10px] font-semibold text-slate-500">
                      Do the chores. Stack the coins. Future-you says thanks.
                    </p>
                  </div>
                </div>
                <div className="text-right text-[10px] text-slate-600 leading-snug">
                  <div className="font-bold text-slate-800">Week of: ___________________</div>
                  <div className="text-[9px] text-slate-400">Printed {new Date().toLocaleDateString()}</div>
                </div>
              </div>

              {/* Numbers & Estimates Strip */}
              <div className="grid grid-cols-4 gap-2 mb-3 text-center">
                <div className="border border-slate-300 rounded-lg py-1.5 px-2 bg-slate-50">
                  <div className="text-[8px] uppercase tracking-wider font-bold text-slate-500">Active Chores</div>
                  <div className="text-sm font-extrabold font-mono-num text-slate-900">{state.chores.length}</div>
                </div>
                <div className="border border-slate-300 rounded-lg py-1.5 px-2 bg-slate-50">
                  <div className="text-[8px] uppercase tracking-wider font-bold text-slate-500">Est. Weekly</div>
                  <div className="text-sm font-extrabold font-mono-num text-slate-900">{fmt(totalWeekly)}</div>
                </div>
                <div className="border border-slate-300 rounded-lg py-1.5 px-2 bg-slate-50">
                  <div className="text-[8px] uppercase tracking-wider font-bold text-slate-500">Est. Monthly</div>
                  <div className="text-sm font-extrabold font-mono-num text-slate-900">{fmt(totalMonthly)}</div>
                </div>
                <div className="border border-slate-300 rounded-lg py-1.5 px-2 bg-slate-50">
                  <div className="text-[8px] uppercase tracking-wider font-bold text-slate-500">Vault · Rate</div>
                  <div className="text-sm font-extrabold font-mono-num text-slate-900">{fmt(totalVault)} · {rate}%/wk</div>
                </div>
              </div>

              {/* Per-Kid Compact Cards */}
              <div className="space-y-3">
                {kidStats.map(({ m, myChores, weeklyEst, monthlyEst, vaultTotal }) => (
                  <div key={m.id} className="print-card border border-slate-400 rounded-xl overflow-hidden">
                    <div className="bg-slate-100 border-b border-slate-300 px-3 py-1.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xl leading-none">{m.avatar}</span>
                        <div>
                          <div className="flex items-baseline gap-2">
                            <h2 className="text-sm font-extrabold leading-tight">{m.name}</h2>
                            <span className="text-[9px] text-slate-500 font-semibold">{myChores.length} chores</span>
                          </div>
                          <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[9px] font-mono-num text-slate-700 mt-0.5">
                            <span>Wallet: <strong>{fmt(m.balance)}</strong></span>
                            <span>Vault: <strong>{fmt(vaultTotal)}</strong></span>
                            <span>Est. Wk: <strong>{fmt(weeklyEst)}</strong></span>
                            <span>Est. Mo: <strong>~{fmt(monthlyEst)}</strong></span>
                            <span>Goal/Mo: <strong>{fmt(m.monthlyTarget)}</strong></span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="text-right text-[8px] leading-tight text-slate-500">
                          <div className="font-bold text-slate-700">Scan to Open</div>
                          <div>Use your PIN</div>
                        </div>
                        <QrCode value={`${baseUrl}#pair=${m.id}`} size={44} alt={`${m.name} pairing QR code`} />
                      </div>
                    </div>

                    {myChores.length === 0 ? (
                      <p className="text-[10px] text-slate-500 px-3 py-2 italic">No chores assigned yet.</p>
                    ) : (
                      <table className="w-full text-[10px] border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-300 text-slate-600 uppercase text-[8px] tracking-wider">
                            <th className="py-1 pl-3 pr-2 text-left font-bold">Chore</th>
                            <th className="py-1 px-1.5 text-right font-bold w-14">Pay</th>
                            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                              <th key={i} className="py-1 px-0.5 text-center font-bold w-6">{d}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {myChores.map((c, idx) => {
                            const freqLabel = c.frequency === 'Weekly' && c.weeklyLimit > 1
                              ? `${c.weeklyLimit}×/wk`
                              : c.frequency === 'Weekend'
                                ? 'Wknd'
                                : c.frequency;
                            const isAlt = Array.isArray(c.rotation) && c.rotation.length > 1;
                            return (
                              <tr key={c.id} className={`border-b border-slate-200 ${idx % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'}`}>
                                <td className="py-1.5 pl-3 pr-2 leading-tight">
                                  <span className="font-semibold text-slate-900">{c.title}</span>
                                  <span className="ml-1.5 inline-block px-1 py-0 rounded bg-slate-100 border border-slate-200 text-[7px] font-bold uppercase text-slate-600">{freqLabel}</span>
                                  {isAlt && (
                                    <span className="ml-1 inline-block px-1 py-0 rounded bg-purple-50 border border-purple-200 text-[7px] font-bold text-purple-700">⇄ Turn</span>
                                  )}
                                </td>
                                <td className="py-1.5 px-1.5 text-right font-mono-num font-bold text-slate-800">{fmt(c.reward)}</td>
                                {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                                  <td key={d} className="py-1.5 px-0.5 text-center">
                                    <span className="inline-block w-3.5 h-3.5 rounded-[3px] border border-slate-500 align-middle" />
                                  </td>
                                ))}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}

                    <div className="bg-slate-50 px-3 py-1 flex items-center justify-between text-[9px] text-slate-600 border-t border-slate-200">
                      <span>Bonus / Notes: ____________________________________</span>
                      <span className="font-bold text-slate-800">Total Earned: $_________</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Bite-Sized Money Lessons Footer */}
              <div className="print-card mt-3 border border-slate-300 rounded-xl bg-slate-50 px-3 py-2">
                <div className="text-[8px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
                  💡 Mini Money Lessons for the Week
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-[9px] leading-snug text-slate-700">
                  <div>
                    <strong className="text-slate-900">1. Pay Yourself First</strong>
                    <div>Before spending chore cash, tuck a slice into The Vault for your future goals.</div>
                  </div>
                  <div>
                    <strong className="text-slate-900">2. Money Makes Money</strong>
                    <div>Every dollar in The Vault earns <strong>{rate}%/wk</strong>—patience literally pays you extra.</div>
                  </div>
                  <div>
                    <strong className="text-slate-900">3. Needs vs. Wants</strong>
                    <div>Wait 24 hours before buying a &ldquo;want&rdquo; so you know it&apos;s really worth your hard work.</div>
                  </div>
                </div>
              </div>
            </>
          );
        })()}
      </div>

      {modal === 'share' && <ShareModal members={state.members} onClose={() => setModal(null)} onToast={toast} />}

      {modal === 'setup' && (
        <SetupWizardModal
          initialFamilyName={state.familyName}
          initialTarget={state.members[0]?.monthlyTarget || 20}
          onClose={() => setModal(null)}
          onComplete={handleApplySetupWizard}
        />
      )}

      {modal === 'pin' && (
        <div onClick={() => setModal(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
            <div className="flex items-start justify-between gap-2 mb-2"><h3 className="text-lg font-bold">Parent Hub Access</h3><button onClick={() => setModal(null)} aria-label="Close" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 font-bold flex items-center justify-center shrink-0">✕</button></div>
            <p className="text-sm text-slate-600 mb-4">
              {state.parentPin === '1234' ? <>Enter your 4-digit Parent PIN (default: <code>1234</code>).</> : 'Enter your 4-digit Parent PIN.'}
            </p>
            <input autoFocus type="password" inputMode="numeric" maxLength={4} value={inputVal} onChange={(e) => setInputVal(e.target.value.replace(/\D/g, ''))} onKeyDown={(e) => { if (e.key === 'Enter') { if (String(inputVal).trim() === String(state.parentPin ?? '1234').trim()) { clearSessionMemberId(); if (window.location.hash) { window.history.replaceState(null, '', window.location.pathname + window.location.search); } setParentUnlocked(true); setActiveView('parent'); setModal(null); } else { toast('Incorrect PIN.', 'rose'); } } }} className="w-full text-center text-2xl tracking-[0.5em] font-mono-num border border-slate-300 rounded-xl py-3 mb-4" />
            <button onClick={() => { if (String(inputVal).trim() === String(state.parentPin ?? '1234').trim()) { clearSessionMemberId(); if (window.location.hash) { window.history.replaceState(null, '', window.location.pathname + window.location.search); } setParentUnlocked(true); setActiveView('parent'); setModal(null); } else { toast('Incorrect PIN.', 'rose'); } }} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl">Unlock Parent Hub</button>
          </div>
        </div>
      )}

      {modal === 'pair' && modalCtx && (
        <div onClick={() => setModal(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 text-center">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ChrsLogo size={26} />
                <span className="font-extrabold text-sm tracking-wider text-slate-800">CHRS</span>
              </div>
              <button onClick={() => setModal(null)} aria-label="Close" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 font-bold flex items-center justify-center shrink-0">✕</button>
            </div>
            <div className="text-5xl mb-2">{modalCtx.avatar}</div>
            <h3 className="text-xl font-extrabold text-slate-900 mb-1">Welcome, {modalCtx.name}!</h3>
            <p className="text-xs text-slate-500 mb-4">Enter your 4-digit PIN to pair this device and open your dashboard.</p>
            <input
              autoFocus
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={inputVal}
              onChange={(e) => {
                setInputVal(e.target.value.replace(/\D/g, ''));
                setPairError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (String(inputVal).trim() === String(modalCtx.kidCode).trim()) {
                    saveSessionMemberId(modalCtx.id);
                    setActiveMemberId(modalCtx.id);
                    setActiveView('member');
                    setParentUnlocked(false);
                    if (window.location.hash) {
                      window.history.replaceState(null, '', window.location.pathname + window.location.search);
                    }
                    setModal(null);
                    toast(`Paired for ${modalCtx.name}!`, 'emerald');
                  } else {
                    setPairError('Oops! That PIN did not match. Try again or ask a parent.');
                  }
                }
              }}
              placeholder="••••"
              className="w-full text-center text-2xl tracking-[0.5em] font-mono-num border border-slate-300 rounded-xl py-3 mb-2"
            />
            {pairError && <p className="text-xs font-semibold text-rose-600 mb-3">{pairError}</p>}
            <button
              onClick={() => {
                if (String(inputVal).trim() === String(modalCtx.kidCode).trim()) {
                  saveSessionMemberId(modalCtx.id);
                  setActiveMemberId(modalCtx.id);
                  setActiveView('member');
                  setParentUnlocked(false);
                  if (window.location.hash) {
                    window.history.replaceState(null, '', window.location.pathname + window.location.search);
                  }
                  setModal(null);
                  toast(`Paired for ${modalCtx.name}!`, 'emerald');
                } else {
                  setPairError('Oops! That PIN did not match. Try again or ask a parent.');
                }
              }}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm mt-1"
            >
              Unlock My Dashboard
            </button>
          </div>
        </div>
      )}

      {modal === 'kidcode' && (
        <div onClick={() => setModal(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
            <div className="flex items-start justify-between gap-2 mb-2"><h3 className="text-lg font-bold">Enter 4-Digit Kid Code</h3><button onClick={() => setModal(null)} aria-label="Close" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 font-bold flex items-center justify-center shrink-0">✕</button></div>
            <p className="text-sm text-slate-600 mb-4">
              Ask a parent for your 4-digit code to open your dashboard.
            </p>
            <input autoFocus type="text" maxLength={4} value={inputVal} onChange={(e) => setInputVal(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') submitKidCode(); }} className="w-full text-center text-2xl tracking-[0.4em] font-mono-num border border-slate-300 rounded-xl py-3 mb-4" />
            <button onClick={submitKidCode} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl">Open My Dashboard</button>
          </div>
        </div>
      )}

      {modal === 'photo' && modalCtx && (
        <div onClick={() => setModal(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-start justify-between gap-2 mb-2"><h3 className="text-lg font-bold">📸 Photo Proof Required</h3><button onClick={() => setModal(null)} aria-label="Close" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 font-bold flex items-center justify-center shrink-0">✕</button></div>
            <p className="text-sm text-slate-600 mb-4">Upload a photo showing <strong>{modalCtx.title}</strong> is complete.</p>
            <label className="block border-2 border-dashed border-slate-300 rounded-xl p-6 text-center cursor-pointer hover:border-emerald-500 mb-4">
              <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const reader = new FileReader(); reader.onload = () => setProofUrl(reader.result); reader.readAsDataURL(f); }} />
              {proofUrl ? <img src={proofUrl} alt="Preview" className="max-h-40 mx-auto rounded-lg" /> : <span className="text-sm text-slate-500">Tap to choose a photo</span>}
            </label>
            <div className="flex gap-2">
              <button onClick={() => setProofUrl('data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160"><rect width="320" height="160" fill="#ecfdf5"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#065f46" font-weight="bold">✓ Photo Proof Attached</text></svg>'))} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-2.5 rounded-xl text-sm">Use Sample Snapshot</button>
              <button disabled={!proofUrl} onClick={() => { finalizeChore(modalCtx.id, proofUrl); setModal(null); }} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm disabled:opacity-40">Submit Chore</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'reject' && modalCtx && (
        <div onClick={() => setModal(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-start justify-between gap-2 mb-2"><h3 className="text-lg font-bold">Return Chore for Redo</h3><button onClick={() => setModal(null)} aria-label="Close" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 font-bold flex items-center justify-center shrink-0">✕</button></div>
            <p className="text-sm text-slate-600 mb-3">What needs a quick fix on <strong>{modalCtx.title}</strong>?</p>
            <input autoFocus value={inputVal} onChange={(e) => setInputVal(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') submitReject(); }} type="text" placeholder="e.g., Please pick up socks too" className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm mb-4" />
            <button onClick={submitReject} className="w-full bg-rose-600 hover:bg-rose-700 text-white font-semibold py-2.5 rounded-xl text-sm">Return Chore</button>
          </div>
        </div>
      )}

      {modal === 'transfer' && modalCtx && (
        <div onClick={() => setModal(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
            <div className="flex items-start justify-between gap-2 mb-2"><h3 className="text-lg font-bold">Move to Savings Goal</h3><button onClick={() => setModal(null)} aria-label="Close" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 font-bold flex items-center justify-center shrink-0">✕</button></div>
            <div className="flex gap-1.5 mb-3">
              {['0.50', '1.00', '2.00', '5.00'].map((amt) => (
                <button key={amt} onClick={() => setInputVal(amt)} className="flex-1 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-100 text-xs font-mono-num font-bold text-slate-700">
                  ${amt}
                </button>
              ))}
            </div>
            <input value={inputVal} onChange={(e) => setInputVal(e.target.value)} type="number" step="0.25" className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-mono-num mb-4" />
            <button onClick={() => { const amt = parseFloat(inputVal); const m = state.members.find((x) => x.id === modalCtx.memberId); if (!m || isNaN(amt) || amt <= 0 || amt > m.balance) { toast('Enter an amount within your balance.', 'rose'); return; } setState((prev) => ({ ...prev, members: prev.members.map((x) => x.id === modalCtx.memberId ? { ...x, balance: +(x.balance - amt).toFixed(2), goals: x.goals.map((g) => (g.id === modalCtx.goalId ? { ...g, saved: +(g.saved + amt).toFixed(2) } : g)) } : x), transactions: [{ id: `t-${Date.now()}`, memberId: modalCtx.memberId, type: 'savings_transfer', amount: -amt, note: 'Saved toward goal', date: 'Just now' }, ...prev.transactions] })); fire(); setModal(null); toast(`Moved ${fmt(amt)} to Savings Goal!`, 'emerald'); }} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm">Confirm Transfer</button>
          </div>
        </div>
      )}

      {modal === 'notifs' && (
        <div onClick={() => setModal(null)} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between gap-2 mb-4"><h3 className="text-lg font-bold">🔔 Notifications</h3><button onClick={() => setModal(null)} aria-label="Close" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 font-bold flex items-center justify-center shrink-0">✕</button></div>
            <div className="divide-y divide-slate-100">{state.notifications.length === 0 ? <p className="text-sm text-slate-500 py-4">No notifications yet.</p> : state.notifications.map((n) => (<div key={n.id} className="py-2.5 text-sm"><div className="text-slate-800">{n.text}</div><div className="text-xs text-slate-400">{n.time}</div></div>))}</div>
          </div>
        </div>
      )}

      <div className="no-print fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((t) => <div key={t.id} className="bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium">{t.msg}</div>)}
      </div>
    </div>
  );
}
