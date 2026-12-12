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
        balance: 0,
        monthlyEarned: 0,
        monthlyTarget: 20.00,
        creditScore: 680,
        splits: { spend: 50, save: 40, give: 10 },
        goals: [
          { id: 'g-1', title: 'AS Roma Jersey', target: 45.00, saved: 0, emoji: '⚽' },
          { id: 'g-2', title: 'Roblox Robux Pack', target: 15.00, saved: 0, emoji: '🎮' },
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
        balance: 0,
        monthlyEarned: 0,
        monthlyTarget: 20.00,
        creditScore: 680,
        splits: { spend: 45, save: 45, give: 10 },
        goals: [
          { id: 'g-3', title: 'Watercolor Art Kit', target: 28.00, saved: 0, emoji: '🎨' },
          { id: 'g-4', title: 'Chapter Book Set', target: 20.00, saved: 0, emoji: '📖' },
        ],
        loans: [],
      },
    ],
    chores: [],
    transactions: [],
    notifications: [],
    moneyTips: [
      { id: 'tip-1', target: 'kid', title: 'The Magic of Compound Interest', body: 'Money you move into Savings Goals earns 2% extra every single week—even while you sleep!' },
      { id: 'tip-2', target: 'teen', title: 'The 50 / 40 / 10 Rule', body: 'Splitting every payout into Spend, Save, and Give buckets builds wealth automatically before you spend.' },
    ],
  };
}
