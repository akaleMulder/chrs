export const CHORE_CATALOG = [
  // Tier 0: Family Citizen Habits ($0.00)
  { title: 'Brush Teeth & Wash Face', reward: 0.00, tier: 'Tier 0 · Citizen Habit', frequency: 'Daily', ageGroup: 'kid', photoRequired: false, emoji: '🪥' },
  { title: 'Put Dirty Laundry in Hamper', reward: 0.00, tier: 'Tier 0 · Citizen Habit', frequency: 'Daily', ageGroup: 'kid', photoRequired: false, emoji: '🧺' },
  { title: 'Clear Own Plate After Meals', reward: 0.00, tier: 'Tier 0 · Citizen Habit', frequency: 'Daily', ageGroup: 'all', photoRequired: false, emoji: '🍽️' },
  { title: 'Complete Daily Homework / Reading', reward: 0.00, tier: 'Tier 0 · Citizen Habit', frequency: 'Daily', ageGroup: 'all', photoRequired: false, emoji: '📚' },

  // Tier 1: Daily Micro-Streaks ($0.25 - $0.35)
  { title: 'Make Bed & Fluff Pillows', reward: 0.30, tier: 'Tier 1 · Daily Streak', frequency: 'Daily', ageGroup: 'kid', photoRequired: false, emoji: '🛏️' },
  { title: '5-Minute Desk & Backpack Reset', reward: 0.30, tier: 'Tier 1 · Daily Streak', frequency: 'Daily', ageGroup: 'kid', photoRequired: false, emoji: '🎒' },
  { title: "Pack Tomorrow's Lunch & Water Bottle", reward: 0.30, tier: 'Tier 1 · Daily Streak', frequency: 'Daily', ageGroup: 'all', photoRequired: false, emoji: '🥪' },
  { title: 'Morning Pet Water & Food Refill', reward: 0.25, tier: 'Tier 1 · Daily Streak', frequency: 'Daily', ageGroup: 'kid', photoRequired: false, emoji: '🐾' },
  { title: 'Evening Toy & Living Room Floor Sweep', reward: 0.30, tier: 'Tier 1 · Daily Streak', frequency: 'Daily', ageGroup: 'kid', photoRequired: false, emoji: '🧹' },

  // Tier 2: Weekly Core Chores ($0.75)
  { title: 'Unload Clean Dishwasher & Put Away Silverware', reward: 0.75, tier: 'Tier 2 · Weekly Core', frequency: 'Weekly', ageGroup: 'all', photoRequired: false, emoji: '🫧' },
  { title: 'Gather & Take Out Bedroom/Bathroom Trash', reward: 0.75, tier: 'Tier 2 · Weekly Core', frequency: 'Weekly', ageGroup: 'all', photoRequired: false, emoji: '🗑️' },
  { title: 'Sort, Fold & Put Away Own Clean Laundry', reward: 0.75, tier: 'Tier 2 · Weekly Core', frequency: 'Weekly', ageGroup: 'all', photoRequired: true, emoji: '👕' },
  { title: 'Break Down Cardboard & Take Out Recycling', reward: 0.75, tier: 'Tier 2 · Weekly Core', frequency: 'Weekly', ageGroup: 'all', photoRequired: false, emoji: '♻️' },
  { title: 'Wipe Down Bathroom Sink, Mirror & Counter', reward: 0.75, tier: 'Tier 2 · Weekly Core', frequency: 'Weekly', ageGroup: 'all', photoRequired: true, emoji: '🪞' },
  { title: 'Dust Living Room Shelves & Baseboards', reward: 0.75, tier: 'Tier 2 · Weekly Core', frequency: 'Weekly', ageGroup: 'kid', photoRequired: false, emoji: '✨' },
  { title: 'Water Indoor Plants & Patio Pots', reward: 0.75, tier: 'Tier 2 · Weekly Core', frequency: 'Weekly', ageGroup: 'kid', photoRequired: false, emoji: '🪴' },
  { title: 'Change & Remake Bed Sheets', reward: 0.75, tier: 'Tier 2 · Weekly Core', frequency: 'Weekly', ageGroup: 'all', photoRequired: false, emoji: '🛌' },

  // Tier 3: Weekend Deep-Clean & Yard Bounties ($1.25)
  { title: 'Vacuum All Bedrooms & Hallway Rugs', reward: 1.25, tier: 'Tier 3 · Weekend Bounty', frequency: 'Weekend', ageGroup: 'all', photoRequired: true, emoji: '🌀' },
  { title: 'Mop Kitchen & Dining Room Floors', reward: 1.25, tier: 'Tier 3 · Weekend Bounty', frequency: 'Weekend', ageGroup: 'all', photoRequired: true, emoji: '🧼' },
  { title: 'Wash & Vacuum Family Car Interior / Mats', reward: 1.25, tier: 'Tier 3 · Weekend Bounty', frequency: 'Weekend', ageGroup: 'all', photoRequired: true, emoji: '🚗' },
  { title: 'Rake Leaves / Pull Patio & Garden Weeds', reward: 1.25, tier: 'Tier 3 · Weekend Bounty', frequency: 'Weekend', ageGroup: 'all', photoRequired: false, emoji: '🌿' },
  { title: 'Organize & Wipe Refrigerator / Pantry Shelf', reward: 1.25, tier: 'Tier 3 · Weekend Bounty', frequency: 'Weekend', ageGroup: 'all', photoRequired: true, emoji: '🧊' },
  { title: 'Bath & Brush Family Pet', reward: 1.25, tier: 'Tier 3 · Weekend Bounty', frequency: 'Weekend', ageGroup: 'all', photoRequired: false, emoji: '🐶' },

  // Teen High-Trust Gigs ($1.25 - $2.50)
  { title: 'Cook or Prep Family Weeknight Dinner', reward: 2.00, tier: 'Teen Gig · High-Trust', frequency: 'Weekly', ageGroup: 'teen', photoRequired: true, emoji: '🍳' },
  { title: 'Mow Front & Back Lawn + Edge Walkway', reward: 2.50, tier: 'Teen Gig · High-Trust', frequency: 'Weekly', ageGroup: 'teen', photoRequired: true, emoji: '🌱' },
  { title: 'Help Younger Sibling with Homework (1 hr)', reward: 1.50, tier: 'Teen Gig · High-Trust', frequency: 'Weekly', ageGroup: 'teen', photoRequired: false, emoji: '🎓' },
  { title: 'Deep Clean Full Bathroom (Tub, Toilet, Floor)', reward: 1.50, tier: 'Teen Gig · High-Trust', frequency: 'Weekly', ageGroup: 'teen', photoRequired: true, emoji: '🚿' },
  { title: 'Grocery Unload, Inventory & Meal Plan Check', reward: 1.25, tier: 'Teen Gig · High-Trust', frequency: 'Weekly', ageGroup: 'teen', photoRequired: false, emoji: '🛒' },
];

export function getDefaultState() {
  return {
    familyName: 'The Mulder Family',
    parentPin: '1234',
    weeklyInterestRate: 2.0,
    members: [
      {
        id: 'kid-mark',
        name: 'Mark',
        age: 11,
        ageGroup: 'kid',
        avatar: '⚽',
        kidCode: '4021',
        balance: 12.45,
        monthlyEarned: 11.25,
        monthlyTarget: 20.00,
        creditScore: 715,
        splits: { spend: 50, save: 40, give: 10 },
        goals: [
          { id: 'g-1', title: 'AS Roma Jersey', target: 45.00, saved: 24.50, emoji: '⚽' },
          { id: 'g-2', title: 'Roblox Robux Pack', target: 15.00, saved: 9.00, emoji: '🎮' },
        ],
        loans: [],
      },
      {
        id: 'kid-agata',
        name: 'Agata',
        age: 9,
        ageGroup: 'kid',
        avatar: '🎨',
        kidCode: '8819',
        balance: 8.60,
        monthlyEarned: 9.50,
        monthlyTarget: 20.00,
        creditScore: 700,
        splits: { spend: 45, save: 45, give: 10 },
        goals: [
          { id: 'g-3', title: 'Watercolor Art Kit', target: 28.00, saved: 16.00, emoji: '🎨' },
          { id: 'g-4', title: 'Chapter Book Set', target: 20.00, saved: 11.50, emoji: '📖' },
        ],
        loans: [],
      },
    ],
    chores: [
      { id: 'c-1', assignedTo: 'kid-mark', title: 'Make Bed & Fluff Pillows', tier: 'Tier 1 · Daily Streak', frequency: 'Daily', reward: 0.30, photoRequired: false, status: 'open', proofUrl: null, rejectionReason: '' },
      { id: 'c-2', assignedTo: 'kid-mark', title: 'Unload Clean Dishwasher & Put Away Silverware', tier: 'Tier 2 · Weekly Core', frequency: 'Weekly', reward: 0.75, photoRequired: false, status: 'pending_approval', proofUrl: null, rejectionReason: '' },
      { id: 'c-3', assignedTo: 'kid-mark', title: 'Sort, Fold & Put Away Own Clean Laundry', tier: 'Tier 2 · Weekly Core', frequency: 'Weekly', reward: 0.75, photoRequired: true, status: 'open', proofUrl: null, rejectionReason: '' },
      { id: 'c-4', assignedTo: 'kid-mark', title: 'Vacuum All Bedrooms & Hallway Rugs', tier: 'Tier 3 · Weekend Bounty', frequency: 'Weekend', reward: 1.25, photoRequired: true, status: 'open', proofUrl: null, rejectionReason: '' },
      { id: 'c-5', assignedTo: 'kid-mark', title: 'Brush Teeth & Wash Face', tier: 'Tier 0 · Citizen Habit', frequency: 'Daily', reward: 0.00, photoRequired: false, status: 'approved', proofUrl: null, rejectionReason: '' },
      { id: 'c-6', assignedTo: 'kid-agata', title: 'Make Bed & Fluff Pillows', tier: 'Tier 1 · Daily Streak', frequency: 'Daily', reward: 0.30, photoRequired: false, status: 'open', proofUrl: null, rejectionReason: '' },
      { id: 'c-7', assignedTo: 'kid-agata', title: 'Water Indoor Plants & Patio Pots', tier: 'Tier 2 · Weekly Core', frequency: 'Weekly', reward: 0.75, photoRequired: false, status: 'pending_approval', proofUrl: null, rejectionReason: '' },
      { id: 'c-8', assignedTo: 'kid-agata', title: 'Evening Toy & Living Room Floor Sweep', tier: 'Tier 1 · Daily Streak', frequency: 'Daily', reward: 0.30, photoRequired: false, status: 'open', proofUrl: null, rejectionReason: '' },
      { id: 'c-9', assignedTo: 'kid-agata', title: 'Rake Leaves / Pull Patio & Garden Weeds', tier: 'Tier 3 · Weekend Bounty', frequency: 'Weekend', reward: 1.25, photoRequired: true, status: 'open', proofUrl: null, rejectionReason: '' },
    ],
    transactions: [
      { id: 't-1', memberId: 'kid-mark', type: 'chore_payout', amount: 1.25, note: 'Weekend Bounty: Wash & Vacuum Car Mats', date: '2 days ago' },
      { id: 't-2', memberId: 'kid-mark', type: 'interest', amount: 0.48, note: 'Weekly 2.0% Compound Interest on Savings', date: '4 days ago' },
      { id: 't-3', memberId: 'kid-agata', type: 'chore_payout', amount: 0.75, note: 'Weekly Core: Dust Living Room Shelves', date: 'Yesterday' },
      { id: 't-4', memberId: 'kid-agata', type: 'interest', amount: 0.32, note: 'Weekly 2.0% Compound Interest on Savings', date: '4 days ago' },
    ],
    notifications: [
      { id: 'n-1', text: 'Mark submitted "Unload Clean Dishwasher" for approval.', time: '12m ago', read: false },
      { id: 'n-2', text: 'Agata submitted "Water Indoor Plants" for approval.', time: '28m ago', read: false },
      { id: 'n-3', text: 'Weekly 2.0% compound interest paid to all savings goals.', time: '4d ago', read: true },
    ],
    moneyTips: [
      { id: 'tip-1', target: 'kid', title: 'The Magic of Compound Interest', body: 'Money you move into Savings Goals earns 2% extra every single week—even while you sleep!' },
      { id: 'tip-2', target: 'teen', title: 'The 50 / 40 / 10 Rule', body: 'Splitting every payout into Spend, Save, and Give buckets builds wealth automatically before you spend.' },
    ],
  };
}
