import { getDefaultState } from '../data/choreCatalog';

const STORAGE_KEY = 'family_ledger_v2_react_state';
const SESSION_KEY = 'family_ledger_active_member_id';
const SUPABASE_CONFIG_KEY = 'family_ledger_supabase_config';
const STATE_ROW_ID = 'main';

export function getSupabaseConfig() {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (envUrl && envKey) {
    return { url: envUrl, anonKey: envKey, source: 'env' };
  }
  try {
    const raw = localStorage.getItem(SUPABASE_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const url = (parsed?.url || '').trim().replace(/\/+$/, '');
      const anonKey = (parsed?.anonKey || '').trim();
      if (url && anonKey) {
        return { url, anonKey, source: 'local' };
      }
    }
  } catch {
    // ignore
  }
  return { url: '', anonKey: '', source: 'none' };
}

export function isSupabaseConfigured() {
  const cfg = getSupabaseConfig();
  return Boolean(cfg.url && cfg.anonKey);
}

export function saveSupabaseConfig({ url, anonKey }) {
  try {
    const cleanUrl = (url || '').trim().replace(/\/+$/, '');
    const cleanKey = (anonKey || '').trim();
    if (cleanUrl && cleanKey) {
      localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify({ url: cleanUrl, anonKey: cleanKey }));
    } else {
      localStorage.removeItem(SUPABASE_CONFIG_KEY);
    }
  } catch {
    // ignore
  }
}

export function clearSupabaseConfig() {
  try {
    localStorage.removeItem(SUPABASE_CONFIG_KEY);
  } catch {
    // ignore
  }
}

function getHeaders(apiKey) {
  const headers = {
    apikey: apiKey,
    'Content-Type': 'application/json',
  };
  // Legacy anon keys are JWTs (start with 'eyJ'); new sb_publishable_ keys are NOT JWTs
  // and should only be sent in the apikey header.
  if (apiKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  return headers;
}

export async function fetchRemoteUpdatedAt() {
  const cfg = getSupabaseConfig();
  if (!cfg.url || !cfg.anonKey) return null;

  const endpoint = `${cfg.url}/rest/v1/family_ledger_state?id=eq.${STATE_ROW_ID}&select=updated_at`;
  const res = await fetch(endpoint, {
    method: 'GET',
    headers: getHeaders(cfg.anonKey),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase check failed (${res.status})${errText ? `: ${errText.slice(0, 120)}` : ''}`);
  }

  const rows = await res.json();
  if (!Array.isArray(rows) || rows.length === 0) return null;
  return rows[0].updated_at || null;
}

export async function fetchRemoteState() {
  const cfg = getSupabaseConfig();
  if (!cfg.url || !cfg.anonKey) return null;

  const endpoint = `${cfg.url}/rest/v1/family_ledger_state?id=eq.${STATE_ROW_ID}&select=data,updated_at`;
  const res = await fetch(endpoint, {
    method: 'GET',
    headers: getHeaders(cfg.anonKey),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase pull failed (${res.status})${errText ? `: ${errText.slice(0, 120)}` : ''}`);
  }

  const rows = await res.json();
  if (!Array.isArray(rows) || rows.length === 0) {
    return null;
  }
  return {
    data: rows[0].data,
    updatedAt: rows[0].updated_at || new Date().toISOString(),
  };
}

export async function pushRemoteState(state) {
  const cfg = getSupabaseConfig();
  if (!cfg.url || !cfg.anonKey) return null;

  const endpoint = `${cfg.url}/rest/v1/family_ledger_state?on_conflict=id`;
  const now = new Date().toISOString();
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      ...getHeaders(cfg.anonKey),
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify({
      id: STATE_ROW_ID,
      data: state,
      updated_at: now,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase push failed (${res.status})${errText ? `: ${errText.slice(0, 120)}` : ''}`);
  }

  const rows = await res.json().catch(() => []);
  return {
    updatedAt: (Array.isArray(rows) && rows[0]?.updated_at) || now,
  };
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

const DARK_MODE_KEY = 'chrs_dark_mode';

export function loadDarkMode() {
  try {
    return localStorage.getItem(DARK_MODE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveDarkMode(val) {
  try {
    localStorage.setItem(DARK_MODE_KEY, val ? 'true' : 'false');
  } catch {
    // ignore
  }
}
