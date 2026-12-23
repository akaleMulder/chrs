import { getDefaultState } from '../data/choreCatalog';

const STORAGE_KEY = 'family_ledger_v2_react_state';

export function isSupabaseConfigured() {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...getDefaultState(), ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return getDefaultState();
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

const SESSION_KEY = 'family_ledger_active_member_id';

export function loadSessionMemberId() {
  try {
    return localStorage.getItem(SESSION_KEY) || null;
  } catch {
    return null;
  }
}

export function saveSessionMemberId(memberId) {
  try {
    if (memberId) {
      localStorage.setItem(SESSION_KEY, memberId);
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // ignore
  }
}

export function clearSessionMemberId() {
  saveSessionMemberId(null);
}
