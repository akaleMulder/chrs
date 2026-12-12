-- Family Ledger v2.1 — Supabase PostgreSQL Migration Schema
CREATE TABLE families (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  parent_pin_hash TEXT NOT NULL,
  weekly_interest_rate NUMERIC(5,4) DEFAULT 0.0200,
  vacation_mode BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID REFERENCES families(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT CHECK (role IN ('parent', 'child', 'super_admin')) NOT NULL,
  age INT,
  age_group TEXT CHECK (age_group IN ('kid', 'teen')) DEFAULT 'kid',
  kid_code VARCHAR(4),
  avatar TEXT,
  theme TEXT DEFAULT 'from-blue-500 to-cyan-400',
  balance_cents INT DEFAULT 0,
  savings_cents INT DEFAULT 0,
  monthly_budget_cents INT DEFAULT 2000,
  credit_score INT DEFAULT 680,
  split_spend INT DEFAULT 50,
  split_save INT DEFAULT 40,
  split_give INT DEFAULT 10
);

CREATE TABLE chores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID REFERENCES families(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES members(id),
  title TEXT NOT NULL,
  tier TEXT NOT NULL,
  frequency TEXT NOT NULL,
  reward_cents INT NOT NULL,
  require_approval BOOLEAN DEFAULT true,
  photo_required BOOLEAN DEFAULT false,
  status TEXT CHECK (status IN ('open', 'pending_approval', 'approved', 'rejected')) DEFAULT 'open',
  proof_data_url TEXT,
  rejection_reason TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID REFERENCES members(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('chore_payout', 'interest', 'savings_transfer', 'loan_disbursement', 'loan_repayment', 'cash_out', 'investment')) NOT NULL,
  amount_cents INT NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE money_tips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  target_age_group TEXT CHECK (target_age_group IN ('kid', 'teen', 'all')) DEFAULT 'all',
  published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);
