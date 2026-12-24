export const MONEY_TIPS = [
  '💰 Saving $1 today is like finding $2 in the future!',
  '🌱 Money grows like a tree if you plant it in savings.',
  "🏦 Banks pay you to keep your money with them. It's called Interest!",
  "🤔 Needs are things you must have. Wants are things you'd like to have.",
  "⚖️ Every dollar you spend is a dollar you can't save for your big goal.",
  '🚀 Compound interest is when your money makes money babies!',
  '🛒 Always check the price before you buy. Is it worth it?',
  '🎯 Setting a goal helps you save faster!',
  '🍕 Spending is fun, but saving buys bigger toys later.',
  '💡 Earn money by doing chores, save money by not spending it!',
  '📈 Investing is when you buy something that might grow in value.',
  '🎁 Giving to others can make you feel richer than buying stuff.',
  '🛑 Impulse buying is when you buy without thinking. Wait a day!',
  "🪙 Pennies add up to dollars. Don't lose them!",
  '🏦 A deposit is just a fancy word for putting money into your account.',
  '📊 Investing is like planting a seed. It takes time to grow!',
  '🤝 When you buy a stock, you own a tiny piece of a real company.',
  '🌧️ Save for a rainy day! You never know when you might need extra cash.',
  '⏳ Patience pays off! Waiting to buy makes getting it feel even better.',
  '📉 Investments can go up and down, but over time they usually go up.',
  '🧱 Building wealth is like building a Lego tower. One brick at a time!',
  '💳 A debit card spends money you have. A credit card borrows money you have to pay back.',
];

export const LEARNING_GROUPS = [
  {
    title: 'The Basics',
    items: [
      {
        id: 'needs',
        title: 'Needs vs. Wants',
        emoji: '❤️',
        gradient: 'from-red-50 to-rose-100',
        buttonGradient: 'from-red-500 to-rose-600',
        textColor: 'text-red-900',
        description: 'What do you truly need?',
        videoId: 'Xls83L0hWyk',
        videoTitle: 'Cha-Ching: Spend Your Money Wisely',
        videoDuration: '3 min',
        challenge: 'Next time you are at a store, point out 2 Needs and 2 Wants before asking to buy anything.',
        quiz: {
          question: 'You have $10. Your winter coat zipper broke, and a new video game skin is $10. Which is the Need?',
          options: ['The video game skin', 'Fixing or replacing the winter coat', 'Both are Needs'],
          answerIdx: 1,
          explanation: 'A warm coat protects you from the cold (Need). Game skins are fun extras (Want).',
        },
        content: `**The Concert Speaker Story:** Imagine your band's concert speaker breaks right before the show, and you also want matching sunglasses. If you buy the sunglasses first, nobody can hear your music!

A **Need** is something you must have to stay healthy and safe: food, water, a warm coat, and a safe home.

A **Want** is fun to have, but you'll be fine without it: candy, skins in a game, or a brand-new toy.

**Golden Rule:** Always pay for **Needs** first—then enjoy **Wants** with what's left!`,
      },
      {
        id: 'budgeting',
        title: 'The 3 Jars',
        emoji: '🥧',
        gradient: 'from-orange-50 to-amber-100',
        buttonGradient: 'from-orange-500 to-amber-600',
        textColor: 'text-orange-900',
        description: 'Spend, Save, and Give.',
        videoId: '04VcRIbG_Lo',
        videoTitle: 'Cha-Ching: Earn, Save, Spend, Donate',
        videoDuration: '3 min',
        challenge: 'Split your next $2.00 chore payout: put at least $0.75 into The Vault before spending a dime!',
        quiz: {
          question: 'You earn $4.00 mowing or tidying up. Using the 3 Jars rule, what should you do?',
          options: ['Spend all $4.00 right away', 'Split it between Spend, Save, and Give', 'Hide it under your pillow forever'],
          answerIdx: 1,
          explanation: 'Splitting every payout lets you enjoy some now, grow big goals, and help others.',
        },
        content: `**The $10 Birthday Test:** Maya got $10 for her birthday and spent it all on slime in 10 minutes. Two weeks later, her friends went out for ice cream and she had $0 left.

Smart money managers split every dollar into **3 Jars** the moment they get paid:

1. **Spend Jar:** For small treats and fun right now.
2. **Save Jar (The Vault):** For big goals later—like a bike or jersey.
3. **Give Jar:** To help someone else or buy a gift.

When you split your money first, you never feel broke later!`,
      },
      {
        id: 'saving',
        title: 'Magic of Saving',
        emoji: '🐷',
        gradient: 'from-pink-50 to-rose-100',
        buttonGradient: 'from-pink-500 to-rose-600',
        textColor: 'text-pink-900',
        description: 'Buying freedom later.',
        videoId: 'ryVLJhNtn9o',
        videoTitle: 'Cha-Ching: Grow Money',
        videoDuration: '2.5 min',
        challenge: 'Pick one Savings Goal on your Earn tab and move $0.50 toward it today.',
        quiz: {
          question: 'Why does saving $1 a week beat spending $1 a week on gum?',
          options: ['In 20 weeks you can afford something awesome worth $20', 'Gum tastes bad', 'Banks throw away $1 bills'],
          answerIdx: 0,
          explanation: 'Small amounts stack up! Saving turns tiny chore payouts into big, memorable wins.',
        },
        content: `**The Drummer's Dream:** Bobby worked hard every week, but every time he earned $2, he bought snacks. Months later, he still couldn't afford the $30 drum set in the window.

Saving isn't about being boring—it's about **buying freedom for Future You**.

When you say "Not today" to a $2 impulse snack, you're really saying "Yes!" to the $30 thing you actually care about.`,
      },
    ],
  },
  {
    title: 'Banking 101',
    items: [
      {
        id: 'deposit',
        title: 'High-Yield Savings',
        emoji: '💎',
        gradient: 'from-blue-50 to-cyan-100',
        buttonGradient: 'from-blue-500 to-cyan-600',
        textColor: 'text-blue-900',
        description: 'Super-charged accounts.',
        videoId: 'igUKUJB-txk',
        videoTitle: 'Cha-Ching: Saving for Success',
        videoDuration: '3 min',
        challenge: 'Check The Vault on your Grow tab to see how much weekly interest your savings earn!',
        quiz: {
          question: 'If Bank A pays 0.1% interest and Bank B (High-Yield) pays 4% interest, where does $100 grow faster?',
          options: ['Bank A', 'Bank B (High-Yield)', 'They grow the exact same'],
          answerIdx: 1,
          explanation: 'A High-Yield account pays you much more rent for keeping your money there!',
        },
        content: `**The Two Lemonade Stands:** Imagine two banks next door to each other. If you park $100 at Bank A for a year, they give you a dime ($0.10). If you park it at **Bank B (High-Yield)**, they give you $4.00!

Why? Banks lend your parked cash to families buying homes or starting bakeries. Those borrowers pay the bank a fee, and a **High-Yield Savings Account** shares a bigger slice of that profit with YOU.`,
      },
      {
        id: 'interest',
        title: 'What is Interest?',
        emoji: '📈',
        gradient: 'from-violet-50 to-purple-100',
        buttonGradient: 'from-violet-500 to-purple-600',
        textColor: 'text-purple-900',
        description: 'Rent money for money.',
        videoId: 'c9VFbAJRSv0',
        videoTitle: 'Learn Bright: Borrowing vs. Saving',
        videoDuration: '5.5 min',
        challenge: 'Leave money in The Vault for a full week and watch your interest payout land!',
        quiz: {
          question: 'When you put money IN a savings account, who pays interest to whom?',
          options: ['You pay the bank', 'The bank pays YOU', 'Nobody pays anything'],
          answerIdx: 1,
          explanation: 'When you save, you are the lender—so the bank pays YOU interest!',
        },
        content: `**Rent for Your Dollars:** If someone borrows your bike for a week, they might give you $2 as a thank-you. **Interest** is the exact same thing—it's rent paid for borrowing money!

When you save in **The Vault**, the bank borrows your cash and pays **YOU** interest.

Even cooler: **Compound Interest** means next week you earn interest on your original money *plus* the interest you already earned!`,
      },
      {
        id: 'cards',
        title: 'Debit vs. Credit',
        emoji: '💳',
        gradient: 'from-orange-50 to-amber-100',
        buttonGradient: 'from-orange-500 to-amber-600',
        textColor: 'text-orange-800',
        description: 'Know the difference.',
        videoId: '0iRbD5rM5qc',
        videoTitle: 'Learn Bright: Banking, Debit vs. Credit',
        videoDuration: '6 min',
        challenge: 'Ask your parents to show you a real debit or credit card and explain which one they use for groceries.',
        quiz: {
          question: 'You have $5 in your account and try to buy a $20 skateboard with a Debit Card. What happens?',
          options: ['It declines because you only have $5', 'It prints $15 for free', 'You owe the bank $15 plus interest'],
          answerIdx: 0,
          explanation: 'A Debit Card only spends money you already own in your account.',
        },
        content: `**Twins with Different Superpowers:** Debit and Credit cards look like identical plastic twins, but they work in opposite ways!

**Debit Card = Your Own Cash.** Swipe it for a $10 pizza, and $10 leaves your account immediately. If you have $0, it stops.

**Credit Card = Borrowed Cash.** You're taking a tiny loan from the bank to pay back at the end of the month. Miss the due date, and the bank charges heavy interest fees!`,
      },
      {
        id: 'banks',
        title: 'Banks Explained',
        emoji: '🏦',
        gradient: 'from-teal-50 to-cyan-100',
        buttonGradient: 'from-teal-500 to-cyan-600',
        textColor: 'text-teal-900',
        description: 'The Money Fortress.',
        videoId: 'NfurkrZEn3Q',
        videoTitle: 'Saving, Spending & Banks',
        videoDuration: '2.5 min',
        challenge: 'Look at your Ledger History on the Earn tab—that is just like a real bank statement!',
        quiz: {
          question: 'Do ATMs print brand-new money out of thin air whenever you press a button?',
          options: ['Yes, unlimited free cash!', 'No, they only give out money already in your bank account', 'Only on weekends if you press the button twice'],
          answerIdx: 1,
          explanation: 'An ATM is just a doorway to the money you already earned and saved in your bank.',
        },
        content: `**No, ATMs Don't Make Free Money!** Hundreds of years ago, people hid gold coins under floorboards or buried them in the backyard. If a thief found it—or you forgot which tree—it was gone!

Today, banks are **digital fortresses**. They track every penny in a ledger (just like your CHRS tracker!), keep your cash insured and safe, and lend extra money to builders and businesses.`,
      },
    ],
  },
  {
    title: 'Growth & Business',
    items: [
      {
        id: 'investing',
        title: 'Planting Seeds',
        emoji: '🌱',
        gradient: 'from-emerald-50 to-green-100',
        buttonGradient: 'from-emerald-500 to-green-600',
        textColor: 'text-emerald-900',
        description: 'Growing your money tree.',
        videoId: 'wr75_t8Ztvk',
        videoTitle: 'Cha-Ching: I Make Money Too (Stocks)',
        videoDuration: '3 min',
        challenge: 'Check out an Investment Plan (CD) on your Grow tab to see how locking money away earns extra profit.',
        quiz: {
          question: 'What does owning a share of stock mean?',
          options: ['You own a tiny piece of that real company', 'You work at the store for free', 'You get free products forever'],
          answerIdx: 0,
          explanation: 'Buying stock makes you a part-owner! If the company grows, your slice grows too.',
        },
        content: `**Apple vs. Apple Tree:** Saving is like putting an apple in the fridge—it stays safe until you want to eat it. **Investing** is like planting the seeds in the yard.

It takes patience (and sometimes storms hit!), but over years that seed grows into a tree giving you dozens of apples.

When you invest in companies or **Investment Plans**, your dollars go to work building things so they can multiply.`,
      },
      {
        id: 'profit',
        title: 'Profit & Margins',
        emoji: '🍋',
        gradient: 'from-yellow-50 to-lime-100',
        buttonGradient: 'from-yellow-500 to-lime-600',
        textColor: 'text-yellow-900',
        description: 'The Lemonade Rule.',
        videoId: 'd8C_H2GyFvk',
        videoTitle: 'Cha-Ching: Making a Budget',
        videoDuration: '1 min',
        challenge: 'Next time you see a snack for $3 at a fair, guess how much the ingredients cost the seller!',
        quiz: {
          question: 'You spend $4 on lemons and sugar, and sell $10 of lemonade. What is your PROFIT?',
          options: ['$10', '$14', '$6'],
          answerIdx: 2,
          explanation: 'Revenue ($10) minus Costs ($4) = $6 Profit!',
        },
        content: `**The $10 Lemonade Mystery:** Leo sold 10 cups of lemonade for $1 each and cheered: *"I made $10!"* Then his mom reminded him: *"Remember the $4 you spent on lemons, cups, and sugar?"*

- **Revenue** = All cash customers hand you ($10).
- **Costs** = Supplies you had to buy ($4).
- **Profit** = What you actually get to keep (**$6**)!

Every business—from a lemonade stand to Apple—only survives if Revenue beats Costs.`,
      },
      {
        id: 'entrepreneur',
        title: 'Being a Boss',
        emoji: '💼',
        gradient: 'from-fuchsia-50 to-pink-100',
        buttonGradient: 'from-fuchsia-600 to-pink-700',
        textColor: 'text-fuchsia-900',
        description: 'Building a business.',
        videoId: 'iFdHKU7_vRs',
        videoTitle: 'Cha-Ching: Entrepreneur',
        videoDuration: '3 min',
        challenge: 'Think of 1 problem your neighbors have (like dog walking or trash cans) that could be a weekend business!',
        quiz: {
          question: 'What makes an Entrepreneur different from an Employee?',
          options: ['Entrepreneurs create the business and take the risk', 'Entrepreneurs never work hard', 'Employees own the whole company'],
          answerIdx: 0,
          explanation: 'Entrepreneurs spot a problem, build a solution, and take the risk to launch it.',
        },
        content: `**Problem Solvers Get Paid:** An **Employee** trades their time for a steady paycheck. An **Entrepreneur** spots a problem, builds a business to solve it, and takes the risk!

Think about a neighborhood dog-walker: they buy leashes and flyers first (risk!), then earn money every time a neighbor needs help. If nobody calls, they lose the flyer money. If 10 neighbors call, they build a real business!`,
      },
      {
        id: 'supply',
        title: 'Supply & Demand',
        emoji: '⚖️',
        gradient: 'from-indigo-50 to-violet-100',
        buttonGradient: 'from-indigo-500 to-violet-600',
        textColor: 'text-indigo-900',
        description: 'Why prices change.',
        videoId: 'GqeRnxSuLFI',
        videoTitle: 'Supply & Demand in 1 Minute',
        videoDuration: '1 min',
        challenge: 'Notice why winter coats go on sale in April (low demand!) and cost more in November.',
        quiz: {
          question: 'Only 5 rare trading cards exist, and 100 kids want one. What happens to the price?',
          options: ['The price drops to $0', 'The price shoots UP', 'The price stays the same'],
          answerIdx: 1,
          explanation: 'Low Supply + High Demand = Higher Prices!',
        },
        content: `**The Rare Card Rule:** Why does a shiny holographic card cost $50 while a common card costs $0.10?

- **Supply** = How many exist.
- **Demand** = How many people want it.

When **lots of people want something rare** (High Demand, Low Supply), prices shoot up! When there's a mountain of something nobody wants, stores slash prices to clear the shelves.`,
      },
      {
        id: 'inflation',
        title: 'Inflation Monster',
        emoji: '🎈',
        gradient: 'from-red-50 to-orange-100',
        buttonGradient: 'from-red-600 to-orange-700',
        textColor: 'text-red-900',
        description: 'Why prices go up.',
        videoId: 'MAvHgmewRDM',
        videoTitle: 'Inflation Explained with Bananas',
        videoDuration: '2.5 min',
        challenge: 'Ask your grandparents or parents what a movie ticket or ice cream cone cost when they were your age!',
        quiz: {
          question: 'How do you beat Inflation over many years?',
          options: ['Keep cash in a shoebox forever', 'Put money in interest-earning savings or investments', 'Spend everything immediately'],
          answerIdx: 1,
          explanation: 'Investing and high-yield savings help your money grow faster than rising prices!',
        },
        content: `**The Shrinking Dollar:** In 1970, a movie ticket cost about $1.50. Today, that same ticket costs $14! Did the movie theater get 10x bigger? Nope—that's **Inflation**.

Over time, prices slowly creep up, which means $10 hidden in a shoebox buys less stuff 10 years from now. That's why smart savers put money in **The Vault** or **Investments** so their money grows faster than prices!`,
      },
    ],
  },
  {
    title: 'Real World',
    items: [
      {
        id: 'safety',
        title: 'Money Safety',
        emoji: '🛡️',
        gradient: 'from-gray-100 to-slate-200',
        buttonGradient: 'from-slate-600 to-gray-700',
        textColor: 'text-slate-900',
        description: 'Avoid scams.',
        videoId: 'bVIfkNRhc-w',
        videoTitle: 'Cha-Ching: Avoid Money Traps',
        videoDuration: '3 min',
        challenge: 'Keep your 4-digit Kid Code private—only you and your parents should know it!',
        quiz: {
          question: 'A stranger in a game chat says: "Send me your password and I will double your coins!" What do you do?',
          options: ['Send it—free coins!', 'Ignore/block them and tell a parent—it is a scam', 'Send half the password'],
          answerIdx: 1,
          explanation: 'If someone promises to double your money or asks for your PIN/password, it is 100% a scam.',
        },
        content: `**The Too-Good-To-Be-True Trap:** Scammers love tricking people with fake giveaways or urgent messages.

**3 Shield Rules:**
1. **Guard your PIN & passwords**—never share them with friends or strangers online.
2. **Nobody doubles money for free.** If a pop-up or DM promises free Robux or cash, it's a trap.
3. **Ask a parent first** before clicking links or buying anything online.`,
      },
      {
        id: 'insurance',
        title: 'The Safety Net',
        emoji: '☂️',
        gradient: 'from-teal-50 to-emerald-100',
        buttonGradient: 'from-teal-600 to-emerald-700',
        textColor: 'text-teal-900',
        description: 'Protecting your stuff.',
        videoId: 'aRcXutXvfmM',
        videoTitle: 'Smart Choices & Opportunity Cost',
        videoDuration: '4.5 min',
        challenge: 'Think of 2 things your family insures (like the car or house) and why!',
        quiz: {
          question: 'Why do families pay a small amount every month for car or health insurance?',
          options: ['So one big accident does not wipe out all their savings', 'Because insurance is a video game', 'To get free candy'],
          answerIdx: 0,
          explanation: 'Insurance trades a small predictable cost today for protection against huge surprise bills later.',
        },
        content: `**The Umbrella Deal:** Imagine you save $200 for a brand-new bike, and you're terrified it might get stolen or wrecked. You pay a protection plan $10—and if the bike gets stolen, they replace it!

**Insurance** is pooling a small fee with thousands of other people so that if something rare and expensive happens (like a fender bender or broken arm), nobody's life savings get wiped out.`,
      },
      {
        id: 'taxes',
        title: 'Taxes (The Pool)',
        emoji: '🏛️',
        gradient: 'from-sky-50 to-blue-100',
        buttonGradient: 'from-sky-600 to-blue-700',
        textColor: 'text-sky-900',
        description: 'Paying for schools & roads.',
        videoId: '3I81-P_lwvw',
        videoTitle: 'Financial Education for Kids',
        videoDuration: '5 min',
        challenge: 'On your next drive, spot 3 things paid for by community taxes (traffic lights, parks, fire trucks!).',
        quiz: {
          question: 'Which of these is paid for by Taxes ("The Community Pot")?',
          options: ['Your personal candy bar', 'Public schools, fire trucks, and city parks', 'Your friend’s birthday gift'],
          answerIdx: 1,
          explanation: 'Taxes pool money from everyone so we can all share roads, parks, schools, and firefighters.',
        },
        content: `**The Giant Pizza Pool:** Imagine 10 kids each want pizza, but one giant pizza costs $20 and nobody has $20 alone. If everyone puts $2 into a hat, suddenly the whole group gets a feast!

**Taxes** work the same way for a city or country. Working adults pitch a slice of their income into a giant **Community Pot** that pays for things we all share—**schools, paved roads, libraries, parks, and fire trucks**.`,
      },
    ],
  },
];

export const AVATAR_OPTIONS = [
  '🦁', '🐯', '🐻', '🐼', '🐨', '🐸', '🦊', '🐱', '🐶', '🦄', '🦖', '🦕',
  '🚀', '🛸', '⚡', '🔥', '🌟', '🌈', '⚽', '🏀', '🏈', '⚾', '🎾', '🎮',
  '🎧', '🎸', '🎨', '🧩', '🛹', '🚲', '🏎️', '🏆', '👑', '💎', '🍕', '🍦',
  '🍩', '🍪', '🍓', '🥑', '🐉', '🦈', '🦅', '🦉', '🐝', '🦋',
];

export const THEME_OPTIONS = [
  { id: 'ocean', name: 'Ocean Blue', classes: 'from-blue-500 to-cyan-500' },
  { id: 'sunset', name: 'Sunset Glow', classes: 'from-orange-500 to-rose-500' },
  { id: 'forest', name: 'Forest Mint', classes: 'from-emerald-500 to-teal-600' },
  { id: 'berry', name: 'Berry Blast', classes: 'from-purple-500 to-pink-600' },
  { id: 'royal', name: 'Royal Indigo', classes: 'from-indigo-600 to-violet-600' },
  { id: 'midnight', name: 'Midnight Dark', classes: 'from-slate-800 to-slate-900' },
  { id: 'candy', name: 'Cotton Candy', classes: 'from-pink-400 to-sky-400' },
  { id: 'hero', name: 'Super Hero', classes: 'from-red-600 to-blue-600' },
  { id: 'gold', name: 'Treasure Gold', classes: 'from-amber-400 to-orange-500' },
  { id: 'space', name: 'Galaxy Space', classes: 'from-violet-900 to-indigo-900' },
];
