/* ==========================================================================
   Bachat 2027 — Core Application Logic
   Offline-first Expense Tracker & ₹2,00,000 Savings Goal Planner
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'bachat_2027_state_v1';
  const RING_CIRCUMFERENCE = 2 * Math.PI * 76; // 477.52

  const CATEGORIES = {
    expense: [
      { id: 'food', name: 'Food & Dining', emoji: '🍛', bucket: 'wants', color: '#D97706' },
      { id: 'groceries', name: 'Groceries', emoji: '🛒', bucket: 'needs', color: '#166840' },
      { id: 'transport', name: 'Transport & Fuel', emoji: '🛵', bucket: 'needs', color: '#1F5E78' },
      { id: 'bills', name: 'Bills & Recharge', emoji: '⚡', bucket: 'needs', color: '#4B6B5B' },
      { id: 'rent', name: 'Rent & EMI', emoji: '🏠', bucket: 'needs', color: '#2E473B' },
      { id: 'shopping', name: 'Shopping', emoji: '🛍️', bucket: 'wants', color: '#C2410C' },
      { id: 'entertainment', name: 'Entertainment & OTT', emoji: '🎬', bucket: 'wants', color: '#9A6B16' },
      { id: 'health', name: 'Health & Wellness', emoji: '💊', bucket: 'needs', color: '#0F766E' },
      { id: 'family', name: 'Family & Gifts', emoji: '🎁', bucket: 'wants', color: '#B45309' },
      { id: 'misc', name: 'Other', emoji: '📦', bucket: 'wants', color: '#76837B' },
    ],
    saving: [
      { id: 'sip', name: 'SIP / Mutual Fund', emoji: '📈', color: '#0e4f2f' },
      { id: 'rd', name: 'Recurring Deposit', emoji: '🏦', color: '#166840' },
      { id: 'fd', name: 'FD / PPF / SGB', emoji: '🛡️', color: '#D99B2B' },
      { id: 'emergency', name: 'Emergency Fund', emoji: '💰', color: '#1F5E78' },
      { id: 'cash_stash', name: 'Goal Stash', emoji: '🫙', color: '#B47B14' },
    ],
    income: [
      { id: 'salary', name: 'Salary', emoji: '💼', color: '#0e4f2f' },
      { id: 'freelance', name: 'Freelance / Side', emoji: '💻', color: '#166840' },
      { id: 'bonus', name: 'Bonus / Incentive', emoji: '🎉', color: '#D99B2B' },
      { id: 'cashback', name: 'Cashback / Refund', emoji: '↩️', color: '#1F5E78' },
      { id: 'interest', name: 'Interest / Dividend', emoji: '🪙', color: '#4B6B5B' },
    ],
  };

  const DEFAULT_BUDGETS = {
    food: 4500,
    groceries: 5500,
    transport: 2500,
    bills: 3000,
    rent: 12000,
    shopping: 3000,
    entertainment: 1500,
    health: 1500,
    family: 2000,
    misc: 1500,
  };

  const MILESTONES = [
    { amount: 10000, title: 'Starter Spark' },
    { amount: 25000, title: 'First Momentum' },
    { amount: 50000, title: 'Quarter Way (25%)' },
    { amount: 100000, title: 'First Lakh Club!' },
    { amount: 150000, title: 'Final Stretch (75%)' },
    { amount: 200000, title: '₹2L Goal Crushed!' },
  ];

  const TIPS_PLAYBOOK = [
    {
      id: 'pay-yourself-first',
      cat: 'automate',
      catLabel: 'Automate',
      title: 'Pay yourself first on salary day',
      desc: 'Set an auto-transfer of ₹16,667 on the 1st of every month to a separate savings account, RD, or SIP before spending a single rupee.',
      monthlyImpact: 16667,
      displayImpact: 'Hits 100% of ₹2L',
    },
    {
      id: 'split-bank-account',
      cat: 'automate',
      catLabel: 'Automate',
      title: 'Hide savings in a no-UPI bank account',
      desc: 'Keep your 2027 savings in an account with no UPI app linked. Friction kills impulse dipping.',
      monthlyImpact: 2500,
      displayImpact: '~₹2,500/mo',
    },
    {
      id: 'upi-24h-rule',
      cat: 'upi',
      catLabel: 'UPI & Impulse',
      title: '24-hour pause before any purchase > ₹500',
      desc: 'Wait one full day before buying non-essentials on Amazon, Myntra, or Blinkit. 60% of impulse cravings vanish overnight.',
      monthlyImpact: 2200,
      displayImpact: '~₹2,200/mo',
    },
    {
      id: 'weekly-cash-envelope',
      cat: 'upi',
      catLabel: 'UPI & Impulse',
      title: 'Use a weekly pocket-money cap for UPI',
      desc: 'Set a hard weekly limit (e.g. ₹1,000/week) inside your UPI app or move only that week’s allowance to your spending account.',
      monthlyImpact: 1800,
      displayImpact: '~₹1,800/mo',
    },
    {
      id: 'disable-quick-commerce',
      cat: 'upi',
      catLabel: 'UPI & Impulse',
      title: 'Delete quick-commerce impulse habits',
      desc: 'Batch groceries once a week instead of ₹200–₹400 instant orders. You skip delivery fees, surge fees, and extra snacks.',
      monthlyImpact: 1600,
      displayImpact: '~₹1,600/mo',
    },
    {
      id: 'swiggy-limit',
      cat: 'food',
      catLabel: 'Food & Bills',
      title: 'Cap food delivery at 2 orders per week',
      desc: 'Ordering 3 fewer times a week (~₹350 each including GST & fees) saves over ₹4,500 every single month.',
      monthlyImpact: 4200,
      displayImpact: '~₹4,200/mo',
    },
    {
      id: 'chai-tiffin-swap',
      cat: 'food',
      catLabel: 'Food & Bills',
      title: 'Carry lunch & brew tea/coffee at home',
      desc: 'A simple ₹120/day office lunch/snack habit costs ₹3,000+ monthly. Swap just 4 days a week to keep ₹2,000.',
      monthlyImpact: 2000,
      displayImpact: '~₹2,000/mo',
    },
    {
      id: 'ott-audit',
      cat: 'quick',
      catLabel: 'Quick Win',
      title: 'Rotate 1 OTT app per month',
      desc: 'Pause Netflix, Prime, Hotstar, or Spotify bundles you barely watch. Subscribe to just one at a time and save ₹500–₹900/mo.',
      monthlyImpact: 650,
      displayImpact: '~₹650/mo',
    },
    {
      id: 'annual-recharge',
      cat: 'food',
      catLabel: 'Food & Bills',
      title: 'Switch mobile/WiFi to annual plans',
      desc: 'Yearly prepaid telecom & broadband plans routinely cost 15–20% less than renewing 28-day packs.',
      monthlyImpact: 350,
      displayImpact: '~₹350/mo',
    },
    {
      id: 'electricity-habits',
      cat: 'food',
      catLabel: 'Food & Bills',
      title: 'Set AC to 24–26°C + turn off standby',
      desc: 'Each degree above 20°C saves ~6% on AC electricity bills—easily ₹400–₹800 saved during peak Indian summers.',
      monthlyImpact: 550,
      displayImpact: '~₹550/mo',
    },
    {
      id: 'daily-roundup',
      cat: 'quick',
      catLabel: 'Quick Win',
      title: 'Round every expense up to the next ₹100',
      desc: 'Spent ₹240? Transfer ₹60 to your Goal Stash. Painless micro-savings build ₹1,500–₹2,000 every month.',
      monthlyImpact: 1500,
      displayImpact: '~₹1,500/mo',
    },
    {
      id: 'cashback-sweep',
      cat: 'quick',
      catLabel: 'Quick Win',
      title: 'Sweep all cashbacks & refunds to 2027 goal',
      desc: 'Every credit card reward, UPI cashback, or Amazon refund goes straight into your savings stash instead of being re-spent.',
      monthlyImpact: 450,
      displayImpact: '~₹450/mo',
    },
    {
      id: 'no-spend-days',
      cat: 'quick',
      catLabel: 'Quick Win',
      title: 'Run 8 "No-Spend Days" each month',
      desc: 'Pick 2 days a week where non-bill spending is strictly ₹0. Use what is already in the fridge and skip outings.',
      monthlyImpact: 2400,
      displayImpact: '~₹2,400/mo',
    },
    {
      id: 'raise-sip-stepup',
      cat: 'automate',
      catLabel: 'Automate',
      title: 'Bank 50% of any bonus, hike, or side gig',
      desc: 'When you receive a Diwali bonus, appraisal arrears, or freelance payout, instantly lock half into your ₹2L target.',
      monthlyImpact: 2000,
      displayImpact: '~₹2,000/mo avg',
    },
    {
      id: 'generic-meds',
      cat: 'food',
      catLabel: 'Food & Bills',
      title: 'Compare generic medicines & lab tests',
      desc: 'Jan Aushadhi / generic equivalents and online diagnostic bundles cut recurring family medical costs by 30–60%.',
      monthlyImpact: 450,
      displayImpact: '~₹450/mo',
    },
    {
      id: 'festival-sinking-fund',
      cat: 'lifestyle',
      catLabel: 'Festivals',
      title: 'Build a small Diwali & gift sinking fund',
      desc: 'Set aside ₹1,000/mo from Jan so Diwali shopping, weddings, and birthdays never force you to break your ₹2L goal.',
      monthlyImpact: 1000,
      displayImpact: 'Protects ₹12k',
    },
    {
      id: 'commute-pass',
      cat: 'lifestyle',
      catLabel: 'Travel',
      title: 'Swap solo cabs for Metro / carpool 3x/week',
      desc: 'Replacing even 3 weekly auto/cab rides (₹250) with Metro/bus or carpool saves ₹2,500+ monthly.',
      monthlyImpact: 2500,
      displayImpact: '~₹2,500/mo',
    },
    {
      id: 'book-travel-early',
      cat: 'lifestyle',
      catLabel: 'Travel',
      title: 'Book trains/flights 45+ days early',
      desc: 'Avoid last-minute tatkal or peak airfare surges. Planning trips 6 weeks ahead saves ₹4,000–₹8,000 per trip.',
      monthlyImpact: 600,
      displayImpact: '~₹600/mo avg',
    },
  ];

  const CHALLENGES = [
    {
      id: 'nospend10',
      title: '10 No-Spend Days',
      reward: 'Saves ~₹3,000/mo',
      desc: 'Complete 10 days with ₹0 non-essential spending this month.',
      slots: 10,
    },
    {
      id: 'orderindetox',
      title: 'Order-In Detox',
      reward: 'Saves ~₹2,800/mo',
      desc: 'Mark each week you ordered food online 2 times or fewer.',
      slots: 4,
      prefix: 'W',
    },
    {
      id: 'daily100',
      title: '₹100 Daily Drop',
      reward: '₹3,000+/mo',
      desc: 'Stash ₹100 (or spare change) into your goal jar for 14 days.',
      slots: 14,
    },
    {
      id: 'subaudit',
      title: 'Monthly Subscription Audit',
      reward: '₹500–₹1,200/mo',
      desc: 'Check UPI autopay, cards & app stores once every month.',
      slots: 4,
      prefix: 'Q',
    },
  ];

  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // ---------- Helpers ----------
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatINR(num, showSign = false) {
    const abs = Math.round(Math.abs(Number(num) || 0));
    const formatted = abs.toLocaleString('en-IN');
    if (showSign && num > 0) return `+₹${formatted}`;
    if (num < 0) return `-₹${formatted}`;
    return `₹${formatted}`;
  }

  function formatCompactINR(num) {
    const v = Number(num) || 0;
    if (v >= 100000) {
      const l = v / 100000;
      return `₹${Number.isInteger(l) ? l : l.toFixed(1)}L`;
    }
    if (v >= 1000) {
      const k = v / 1000;
      return `₹${Number.isInteger(k) ? k : k.toFixed(1)}k`;
    }
    return `₹${Math.round(v)}`;
  }

  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function monthKeyFromDate(iso) {
    return iso.slice(0, 7); // YYYY-MM
  }

  function formatMonthLabel(ym) {
    const [y, m] = ym.split('-').map(Number);
    return `${MONTHS_SHORT[m - 1]} ${y}`;
  }

  function shiftMonth(ym, delta) {
    const [y, m] = ym.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function formatShortDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return `${d} ${MONTHS_SHORT[m - 1]}`;
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function getCategory(type, id) {
    const list = CATEGORIES[type] || [];
    return list.find((c) => c.id === id) || list[list.length - 1] || { id, name: id, emoji: '•', color: '#76837B' };
  }

  function isGoalTransaction(tx, goalYear) {
    const yr = Number(tx.date.slice(0, 4));
    const mo = Number(tx.date.slice(5, 7));
    if (yr === goalYear) return true;
    // Allow December head-start savings before 2027 to count toward 2027 goal
    if (goalYear === 2027 && yr === 2026 && mo === 12) return true;
    return false;
  }

  // ---------- Default / Sample State ----------
  function createSampleTransactions() {
    const ym = '2026-12';
    return [
      { id: uid(), type: 'income', amount: 55000, category: 'salary', method: 'Net Banking', date: `${ym}-01`, note: 'Monthly Salary', avoidable: false },
      { id: uid(), type: 'saving', amount: 12000, category: 'sip', method: 'Auto-Debit', date: `${ym}-02`, note: 'Nifty 50 Index SIP (2027 Head-start)', avoidable: false },
      { id: uid(), type: 'expense', amount: 11500, category: 'rent', method: 'Net Banking', date: `${ym}-03`, note: 'Apartment Rent', avoidable: false },
      { id: uid(), type: 'expense', amount: 2450, category: 'groceries', method: 'UPI', date: `${ym}-05`, note: 'DMart monthly staples', avoidable: false },
      { id: uid(), type: 'expense', amount: 640, category: 'food', method: 'UPI', date: `${ym}-07`, note: 'Swiggy weekend biryani', avoidable: true },
      { id: uid(), type: 'expense', amount: 1199, category: 'bills', method: 'UPI', date: `${ym}-08`, note: 'Broadband & electricity', avoidable: false },
      { id: uid(), type: 'saving', amount: 5000, category: 'rd', method: 'Auto-Debit', date: `${ym}-10`, note: 'Goal RD Deposit', avoidable: false },
      { id: uid(), type: 'expense', amount: 850, category: 'transport', method: 'UPI', date: `${ym}-11`, note: 'Petrol refill', avoidable: false },
      { id: uid(), type: 'expense', amount: 1899, category: 'shopping', method: 'Card', date: `${ym}-13`, note: 'Impulse hoodie sale', avoidable: true },
      { id: uid(), type: 'expense', amount: 499, category: 'entertainment', method: 'UPI', date: `${ym}-14`, note: 'OTT subscriptions', avoidable: true },
      { id: uid(), type: 'expense', amount: 420, category: 'food', method: 'UPI', date: `${ym}-16`, note: 'Café coffee & pastry', avoidable: true },
      { id: uid(), type: 'income', amount: 4500, category: 'freelance', method: 'UPI', date: `${ym}-17`, note: 'Weekend design gig', avoidable: false },
      { id: uid(), type: 'saving', amount: 3000, category: 'emergency', method: 'UPI', date: `${ym}-18`, note: 'Extra savings transfer', avoidable: false },
      { id: uid(), type: 'expense', amount: 380, category: 'food', method: 'UPI', date: `${ym}-19`, note: 'Zomato late-night snacks', avoidable: true },
      { id: uid(), type: 'expense', amount: 220, category: 'transport', method: 'UPI', date: `${ym}-20`, note: 'Auto rickshaw rides', avoidable: false },
    ];
  }

  function createDefaultRecurring() {
    return [
      { id: uid(), title: 'Monthly Salary', amount: 55000, type: 'income', category: 'salary' },
      { id: uid(), title: '₹2L Goal SIP / Auto-Save', amount: 16667, type: 'saving', category: 'sip' },
      { id: uid(), title: 'Rent / Home EMI', amount: 11500, type: 'expense', category: 'rent' },
      { id: uid(), title: 'WiFi & Mobile Bill', amount: 999, type: 'expense', category: 'bills' },
    ];
  }

  function createFreshState(withSample = true) {
    const now = new Date();
    const curYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return {
      settings: {
        name: '',
        goalAmount: 200000,
        goalYear: 2027,
        monthlyIncome: 55000,
        openingBalance: 0,
        theme: 'light',
      },
      isSample: withSample,
      dismissedSampleBanner: false,
      activeMonth: curYm,
      transactions: withSample ? createSampleTransactions() : [],
      budgets: { ...DEFAULT_BUDGETS },
      recurring: withSample ? createDefaultRecurring() : [],
      committedTips: withSample ? ['pay-yourself-first', 'ott-audit', 'swiggy-limit'] : [],
      challenges: withSample ? { nospend10: [0, 1, 2], orderindetox: [0], daily100: [0, 1, 2, 3] } : {},
      whatIf: { chai: 80, delivery: 2, sub: 500, weekend: 1500 },
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createFreshState(true);
      const parsed = JSON.parse(raw);
      return {
        ...createFreshState(false),
        ...parsed,
        settings: { ...createFreshState(false).settings, ...(parsed.settings || {}) },
        budgets: { ...DEFAULT_BUDGETS, ...(parsed.budgets || {}) },
        whatIf: { chai: 80, delivery: 2, sub: 500, weekend: 1500, ...(parsed.whatIf || {}) },
      };
    } catch {
      return createFreshState(true);
    }
  }

  let state = loadState();
  let currentTab = 'home';
  let currentTipCategory = 'all';
  let spotlightIndex = 0;
  let lastDeletedTx = null;
  let toastTimer = null;
  let deferredInstallPrompt = null;
  let activeEntryType = 'expense';

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast('Storage full — please export a JSON backup');
    }
  }

  // ---------- Toast ----------
  function showToast(message, undoFn = null) {
    const el = document.getElementById('toast');
    const msg = document.getElementById('toastMessage');
    const undoBtn = document.getElementById('toastUndoBtn');
    msg.textContent = message;
    if (undoFn) {
      undoBtn.classList.remove('hidden');
      undoBtn.onclick = () => {
        undoFn();
        el.classList.add('hidden');
      };
    } else {
      undoBtn.classList.add('hidden');
      undoBtn.onclick = null;
    }
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), undoFn ? 5000 : 2800);
  }

  // ---------- Goal & Metrics Computation ----------
  function computeGoalStats() {
    const goal = Math.max(1000, Number(state.settings.goalAmount) || 200000);
    const goalYear = Number(state.settings.goalYear) || 2027;
    const opening = Number(state.settings.openingBalance) || 0;

    let yearSavings = 0;
    let headStartSavings = 0;
    const monthlySaved = Array(12).fill(0);

    state.transactions.forEach((tx) => {
      if (tx.type !== 'saving') return;
      const yr = Number(tx.date.slice(0, 4));
      const mo = Number(tx.date.slice(5, 7)) - 1;
      if (yr === goalYear) {
        yearSavings += Number(tx.amount) || 0;
        monthlySaved[mo] += Number(tx.amount) || 0;
      } else if (goalYear === 2027 && yr === 2026 && mo === 11) {
        headStartSavings += Number(tx.amount) || 0;
      }
    });

    const totalSaved = opening + yearSavings + headStartSavings;
    const remaining = Math.max(0, goal - totalSaved);
    const pct = Math.min(100, (totalSaved / goal) * 100);
    const baseMonthly = goal / 12;
    const baseWeekly = goal / 52;
    const baseDaily = goal / 365;

    // Countdown & required dynamic pace
    const now = new Date();
    const yearStart = new Date(goalYear, 0, 1);
    const yearEnd = new Date(goalYear, 11, 31);
    let eyebrow = `${goalYear} Savings Goal`;
    let statusText = '';

    if (totalSaved >= goal) {
      eyebrow = `Goal Achieved!`;
      statusText = `You crossed ${formatINR(goal)}! Every extra rupee now builds long-term wealth.`;
    } else if (now < yearStart) {
      const daysUntil = Math.max(1, Math.ceil((yearStart - now) / 86400000));
      eyebrow = `${daysUntil} days to ${goalYear} kickoff`;
      statusText = headStartSavings > 0
        ? `Great head start! ${formatINR(headStartSavings)} already banked. Save ${formatINR(remaining / 12)}/mo through ${goalYear}.`
        : `Save ${formatINR(baseMonthly)}/month (${formatINR(baseDaily)}/day) in ${goalYear} to cross ${formatINR(goal)}.`;
    } else if (now <= yearEnd) {
      const daysLeft = Math.max(1, Math.ceil((yearEnd - now) / 86400000));
      const monthsLeft = Math.max(1, daysLeft / 30.4375);
      eyebrow = `${daysLeft} days left in ${goalYear}`;
      statusText = `Required pace: ${formatINR(remaining / monthsLeft)}/mo (${formatINR(remaining / daysLeft)}/day) to hit ${formatINR(goal)}.`;
    } else {
      eyebrow = `${goalYear} Summary`;
      statusText = `You saved ${formatINR(totalSaved)} (${pct.toFixed(1)}%) of your ${formatINR(goal)} target.`;
    }

    return {
      goal,
      goalYear,
      totalSaved,
      headStartSavings,
      remaining,
      pct,
      baseMonthly,
      baseWeekly,
      baseDaily,
      monthlySaved,
      eyebrow,
      statusText,
    };
  }

  function getMonthTransactions(ym) {
    return state.transactions.filter((tx) => monthKeyFromDate(tx.date) === ym);
  }

  function computeMonthStats(ym) {
    const txs = getMonthTransactions(ym);
    let income = 0;
    let expense = 0;
    let saving = 0;
    let avoidable = 0;
    let needs = 0;
    let wants = 0;
    const byCategory = {};
    const byDayExpense = {};
    const byDaySaving = {};

    txs.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      const day = Number(tx.date.slice(8, 10));
      if (tx.type === 'income') {
        income += amt;
      } else if (tx.type === 'saving') {
        saving += amt;
        byDaySaving[day] = (byDaySaving[day] || 0) + amt;
      } else if (tx.type === 'expense') {
        expense += amt;
        if (tx.avoidable) avoidable += amt;
        const cat = getCategory('expense', tx.category);
        if (cat.bucket === 'needs') needs += amt;
        else wants += amt;
        byCategory[tx.category] = (byCategory[tx.category] || 0) + amt;
        byDayExpense[day] = (byDayExpense[day] || 0) + amt;
      }
    });

    const [y, m] = ym.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const now = new Date();
    const isCurrentMonth = now.getFullYear() === y && now.getMonth() + 1 === m;
    const remainingDays = isCurrentMonth ? Math.max(1, daysInMonth - now.getDate() + 1) : daysInMonth;

    const plannedIncome = income > 0 ? income : Number(state.settings.monthlyIncome) || 0;
    const monthlyGoalShare = (Number(state.settings.goalAmount) || 200000) / 12;
    const spendableBudget = Math.max(0, plannedIncome - monthlyGoalShare);
    const remainingSpendable = spendableBudget - expense;
    const safeDaily = remainingDays > 0 ? remainingSpendable / remainingDays : 0;
    const idealDailyLimit = Math.max(150, spendableBudget / daysInMonth);

    return {
      txs,
      income,
      expense,
      saving,
      avoidable,
      needs,
      wants,
      plannedIncome,
      cashSurplus: income - expense,
      spendableBudget,
      remainingSpendable,
      safeDaily,
      idealDailyLimit,
      daysInMonth,
      remainingDays,
      byCategory,
      byDayExpense,
      byDaySaving,
    };
  }

  // ---------- Personalized Smart Tips Generator ----------
  function generatePersonalizedAlerts(monthStats, goalStats) {
    const alerts = [];

    // 1. Avoidable / Impulse Check
    if (monthStats.avoidable > 0) {
      const annualized = monthStats.avoidable * 12;
      const pctOfGoal = Math.round((annualized / goalStats.goal) * 100);
      alerts.push({
        kind: 'warn',
        title: `Impulse spend: ${formatINR(monthStats.avoidable)} this month`,
        body: `Cutting just these avoidable spends frees up ${formatINR(annualized)}/year — covering ${pctOfGoal}% of your ${formatCompactINR(goalStats.goal)} goal!`,
      });
    }

    // 2. Top expense category
    const entries = Object.entries(monthStats.byCategory).sort((a, b) => b[1] - a[1]);
    if (entries.length > 0) {
      const [topCatId, topAmt] = entries[0];
      const cat = getCategory('expense', topCatId);
      const cut20 = Math.round(topAmt * 0.2);
      if (topCatId !== 'rent' && cut20 >= 200) {
        alerts.push({
          kind: 'idea',
          title: `Top leak: ${cat.emoji} ${cat.name} (${formatINR(topAmt)})`,
          body: `Trimming ${cat.name.toLowerCase()} by just 20% saves ${formatINR(cut20)}/mo (${formatINR(cut20 * 12)}/yr).`,
        });
      }
    }

    // 3. Budget warnings
    Object.entries(monthStats.byCategory).forEach(([catId, amt]) => {
      const cap = state.budgets[catId];
      if (cap && amt >= cap * 0.85 && alerts.length < 4) {
        const cat = getCategory('expense', catId);
        const over = amt > cap;
        alerts.push({
          kind: 'warn',
          title: over ? `${cat.emoji} ${cat.name} exceeded budget` : `${cat.emoji} ${cat.name} near cap`,
          body: `Spent ${formatINR(amt)} of ${formatINR(cap)} cap (${Math.round((amt / cap) * 100)}%). Slow down here to protect your monthly saving.`,
        });
      }
    });

    // 4. Positive reinforcement
    if (monthStats.saving >= goalStats.baseMonthly) {
      alerts.push({
        kind: 'win',
        title: `On track! Monthly target achieved`,
        body: `You already saved ${formatINR(monthStats.saving)} this month — exceeding your ${formatINR(goalStats.baseMonthly)} pace!`,
      });
    } else if (monthStats.saving > 0) {
      const gap = goalStats.baseMonthly - monthStats.saving;
      alerts.push({
        kind: 'idea',
        title: `${formatINR(gap)} away from monthly pace`,
        body: `You've saved ${formatINR(monthStats.saving)} this month. Add ${formatINR(gap)} more to hit your ${formatINR(goalStats.baseMonthly)} target.`,
      });
    }

    if (alerts.length === 0) {
      alerts.push({
        kind: 'idea',
        title: `Log expenses with the "Impulse" checkbox`,
        body: `As you track your daily spends, Bachat 2027 automatically finds your biggest savings shortcuts toward ${formatINR(goalStats.goal)}.`,
      });
    }

    return alerts.slice(0, 4);
  }

  // ---------- Rendering ----------
  function applyTheme() {
    const theme = state.settings.theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.getElementById('metaThemeColor');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#111613' : '#0e4f2f');
  }

  function renderAll() {
    applyTheme();
    document.getElementById('currentMonthLabel').textContent = formatMonthLabel(state.activeMonth);

    // Sample banner
    const banner = document.getElementById('sampleBanner');
    banner.classList.toggle('hidden', !state.isSample || state.dismissedSampleBanner);

    // Tips badge in sidebar
    document.getElementById('activeTipsCount').textContent = String(state.committedTips.length);

    // Page title & subtitle
    const titles = {
      home: [state.settings.name ? `Hi, ${state.settings.name}` : 'Bachat 2027', `Your roadmap to ${formatINR(state.settings.goalAmount)} in ${state.settings.goalYear}`],
      ledger: ['Expenses & Ledger', 'Search, edit, and audit every rupee'],
      insights: ['Spending Insights', 'Category breakdown, 50/30/20 rule & streaks'],
      tips: ['Money-Saving Tips', 'Smart habits to reach ₹2,00,000 faster'],
    };
    const [t, sub] = titles[currentTab] || titles.home;
    document.getElementById('pageTitle').textContent = t;
    document.getElementById('topbarSubtitle').textContent = sub;

    const goalStats = computeGoalStats();
    const monthStats = computeMonthStats(state.activeMonth);

    renderHome(goalStats, monthStats);
    renderLedger(monthStats);
    renderInsights(monthStats, goalStats);
    renderTips(monthStats, goalStats);
  }

  function renderHome(goalStats, monthStats) {
    // Hero Ring
    const offset = RING_CIRCUMFERENCE * (1 - goalStats.pct / 100);
    document.getElementById('goalRingCircle').style.strokeDashoffset = offset.toFixed(2);
    document.getElementById('goalPercent').textContent = `${Math.round(goalStats.pct)}%`;
    document.querySelector('.ring-caption').textContent = `of ${formatCompactINR(goalStats.goal)} goal`;
    document.getElementById('heroCountdown').textContent = goalStats.eyebrow;
    document.getElementById('heroSavedAmount').textContent = formatINR(goalStats.totalSaved);
    document.getElementById('heroGoalTarget').textContent = formatINR(goalStats.goal);
    document.getElementById('heroStatusText').textContent = goalStats.statusText;
    document.getElementById('paceMonthly').textContent = formatINR(goalStats.baseMonthly);
    document.getElementById('paceWeekly').textContent = formatINR(goalStats.baseWeekly);
    document.getElementById('paceDaily').textContent = formatINR(goalStats.baseDaily);
    document.getElementById('paceRemaining').textContent = formatINR(goalStats.remaining);

    // KPIs
    document.getElementById('kpiIncome').textContent = formatINR(monthStats.income);
    document.getElementById('kpiIncomeSub').textContent = monthStats.income > 0 ? 'Logged this month' : `Plan: ${formatCompactINR(state.settings.monthlyIncome)}`;

    document.getElementById('kpiExpense').textContent = formatINR(monthStats.expense);
    const expCount = monthStats.txs.filter((t) => t.type === 'expense').length;
    document.getElementById('kpiExpenseSub').textContent = monthStats.avoidable > 0
      ? `${formatCompactINR(monthStats.avoidable)} impulse`
      : `${expCount} ${expCount === 1 ? 'entry' : 'entries'}`;

    const savedEl = document.getElementById('kpiSaved');
    savedEl.textContent = formatINR(monthStats.saving);
    savedEl.className = 'kpi-value ' + (monthStats.saving >= goalStats.baseMonthly ? 'positive' : '');
    document.getElementById('kpiSavedSub').textContent = `Target: ${formatCompactINR(goalStats.baseMonthly)}/mo`;

    const safeEl = document.getElementById('kpiSafeDaily');
    safeEl.textContent = monthStats.safeDaily >= 0 ? formatINR(monthStats.safeDaily) : `-${formatINR(Math.abs(monthStats.safeDaily))}`;
    safeEl.className = 'kpi-value ' + (monthStats.safeDaily < 0 ? 'expense' : '');
    document.getElementById('kpiSafeDailySub').textContent = monthStats.safeDaily >= 0
      ? `For next ${monthStats.remainingDays} days`
      : 'Over monthly spend cap';

    // Smart Tip Spotlight (cycles personalized alerts + playbook)
    const alerts = generatePersonalizedAlerts(monthStats, goalStats);
    const spotlightPool = [
      ...alerts.map((a) => ({ label: 'Smart Insight', impact: 'Live', title: a.title, desc: a.body })),
      ...TIPS_PLAYBOOK.map((t) => ({ label: t.catLabel, impact: t.displayImpact, title: t.title, desc: t.desc })),
    ];
    const tip = spotlightPool[spotlightIndex % spotlightPool.length];
    document.getElementById('spotlightLabel').textContent = tip.label;
    document.getElementById('spotlightImpact').textContent = tip.impact;
    document.getElementById('spotlightTitle').textContent = tip.title;
    document.getElementById('spotlightDesc').textContent = tip.desc;

    // 2027 Monthly Roadmap Bar Chart
    const chart = document.getElementById('roadmapChart');
    const maxVal = Math.max(goalStats.baseMonthly * 1.25, ...goalStats.monthlySaved, 1);
    const targetPct = Math.min(92, (goalStats.baseMonthly / maxVal) * 100);
    const monthsHit = goalStats.monthlySaved.filter((v) => v >= goalStats.baseMonthly).length;
    document.getElementById('roadmapTotalBadge').textContent = `${monthsHit}/12 hit`;

    const barsHtml = MONTHS_SHORT.map((label, idx) => {
      const val = goalStats.monthlySaved[idx];
      const h = Math.min(100, (val / maxVal) * 100);
      const hit = val >= goalStats.baseMonthly;
      const ym = `${goalStats.goalYear}-${String(idx + 1).padStart(2, '0')}`;
      const selected = state.activeMonth === ym ? 'selected' : '';
      return `
        <div class="bar-col ${selected}" data-ym="${ym}" title="${label} ${goalStats.goalYear}: ${formatINR(val)} saved">
          <div class="bar-track">
            <div class="bar-fill ${hit ? 'hit' : ''}" style="height: ${h.toFixed(1)}%"></div>
          </div>
          <span class="bar-month">${label[0]}</span>
        </div>`;
    }).join('');

    chart.innerHTML = `
      <div class="roadmap-target-line" style="bottom: calc(20px + ${targetPct.toFixed(1)}% * 0.82)">
        <span class="roadmap-target-tag">${formatCompactINR(goalStats.baseMonthly)}</span>
      </div>
      ${barsHtml}
    `;
    chart.querySelectorAll('.bar-col').forEach((col) => {
      col.addEventListener('click', () => {
        state.activeMonth = col.dataset.ym;
        saveState();
        renderAll();
      });
    });

    // Milestones
    const msWrap = document.getElementById('milestonesList');
    const scale = goalStats.goal / 200000;
    msWrap.innerHTML = MILESTONES.map((m) => {
      const target = Math.round(m.amount * scale);
      const unlocked = goalStats.totalSaved >= target;
      const prog = Math.min(100, (goalStats.totalSaved / target) * 100);
      return `
        <div class="milestone-row ${unlocked ? 'unlocked' : ''}">
          <div class="milestone-check">${unlocked ? '✓' : '○'}</div>
          <div class="milestone-info">
            <div class="milestone-title">
              <span>${esc(m.title)}</span>
              <span class="num">${formatCompactINR(target)}</span>
            </div>
            <div class="milestone-bar"><div class="milestone-bar-fill" style="width:${prog.toFixed(1)}%"></div></div>
          </div>
        </div>`;
    }).join('');

    // Recent Activity
    const recent = [...monthStats.txs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
    const recentList = document.getElementById('recentTxList');
    document.getElementById('recentSub').textContent = `${formatMonthLabel(state.activeMonth)} · ${monthStats.txs.length} total`;
    if (recent.length === 0) {
      recentList.innerHTML = `<div class="empty-state"><strong>No entries for ${formatMonthLabel(state.activeMonth)}</strong>Tap "+ Add Entry" to log your first expense or saving.</div>`;
    } else {
      recentList.innerHTML = recent.map(renderTxRow).join('');
      bindTxRows(recentList);
    }

    // Home Recurring
    renderHomeRecurring(monthStats);
  }

  function renderHomeRecurring(monthStats) {
    const el = document.getElementById('homeRecurringList');
    if (state.recurring.length === 0) {
      el.innerHTML = `<div class="empty-state"><strong>No recurring bills yet</strong>Add salary, rent, or SIP auto-save for one-tap monthly logging.</div>`;
      return;
    }
    el.innerHTML = state.recurring.map((rec) => {
      const cat = getCategory(rec.type, rec.category);
      const alreadyLogged = monthStats.txs.some(
        (t) => t.type === rec.type && t.category === rec.category && Math.abs(t.amount - rec.amount) < 1 && (t.note || '').includes(rec.title)
      );
      return `
        <div class="rec-row">
          <div class="tx-icon ${rec.type}">${cat.emoji}</div>
          <div class="rec-info">
            <div class="rec-name">${esc(rec.title)}</div>
            <div class="rec-sub">${formatINR(rec.amount)} · ${rec.type === 'saving' ? 'Saving' : rec.type === 'income' ? 'Income' : 'Expense'}</div>
          </div>
          <button type="button" class="rec-log-btn ${alreadyLogged ? 'logged' : ''}" data-log-rec="${rec.id}">
            ${alreadyLogged ? '✓ Logged' : '+ Log'}
          </button>
        </div>`;
    }).join('');

    el.querySelectorAll('[data-log-rec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rec = state.recurring.find((r) => r.id === btn.dataset.logRec);
        if (!rec) return;
        const [y, m] = state.activeMonth.split('-').map(Number);
        const now = new Date();
        const day = (now.getFullYear() === y && now.getMonth() + 1 === m) ? now.getDate() : 1;
        const date = `${state.activeMonth}-${String(day).padStart(2, '0')}`;
        state.transactions.push({
          id: uid(),
          type: rec.type,
          amount: Number(rec.amount),
          category: rec.category,
          method: rec.type === 'saving' ? 'Auto-Debit' : 'Net Banking',
          date,
          note: rec.title,
          avoidable: false,
        });
        saveState();
        showToast(`Logged ${rec.title} (${formatINR(rec.amount)})`);
        renderAll();
      });
    });
  }

  function renderTxRow(tx) {
    const cat = getCategory(tx.type, tx.category);
    const sign = tx.type === 'expense' ? '-' : '+';
    const avoidableTag = tx.avoidable ? `<span class="tag-avoidable">Impulse</span>` : '';
    return `
      <div class="tx-row" data-tx-id="${tx.id}" role="button" tabindex="0">
        <div class="tx-icon ${tx.type}">${cat.emoji}</div>
        <div class="tx-body">
          <div class="tx-title">${esc(tx.note || cat.name)}</div>
          <div class="tx-meta">
            <span>${esc(cat.name)}</span>
            <span>·</span>
            <span>${formatShortDate(tx.date)}</span>
            <span>·</span>
            <span>${esc(tx.method || 'UPI')}</span>
            ${avoidableTag}
          </div>
        </div>
        <div class="tx-amount ${tx.type}">${sign}${formatINR(tx.amount)}</div>
      </div>`;
  }

  function bindTxRows(container) {
    container.querySelectorAll('.tx-row').forEach((row) => {
      const open = () => openEntryModal('edit', row.dataset.txId);
      row.addEventListener('click', open);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  // ---------- Ledger View ----------
  function renderLedger(monthStats) {
    const search = (document.getElementById('ledgerSearch').value || '').trim().toLowerCase();
    const activeTypeBtn = document.querySelector('#ledgerTypeFilter .seg-btn.active');
    const typeFilter = activeTypeBtn ? activeTypeBtn.dataset.type : 'all';
    const catFilterEl = document.getElementById('ledgerCategoryFilter');
    const prevCat = catFilterEl.value;
    const avoidableOnly = document.getElementById('ledgerAvoidableOnly').checked;

    // Populate category dropdown
    const allCats = [
      ...CATEGORIES.expense.map((c) => ({ ...c, group: 'Expense' })),
      ...CATEGORIES.saving.map((c) => ({ ...c, group: 'Saving' })),
      ...CATEGORIES.income.map((c) => ({ ...c, group: 'Income' })),
    ];
    catFilterEl.innerHTML = `<option value="all">All Categories</option>` +
      allCats.map((c) => `<option value="${c.id}">${c.emoji} ${esc(c.name)}</option>`).join('');
    if ([...catFilterEl.options].some((o) => o.value === prevCat)) catFilterEl.value = prevCat;
    const catFilter = catFilterEl.value;

    const filtered = monthStats.txs
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (catFilter !== 'all' && tx.category !== catFilter) return false;
        if (avoidableOnly && !tx.avoidable) return false;
        if (search) {
          const cat = getCategory(tx.type, tx.category);
          const hay = `${tx.note || ''} ${cat.name} ${tx.method || ''} ${tx.amount}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));

    const sumExp = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const sumSav = filtered.filter((t) => t.type === 'saving').reduce((s, t) => s + t.amount, 0);
    const sumInc = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);

    document.getElementById('ledgerSummaryStrip').innerHTML = `
      <span class="summary-pill">${filtered.length} ${filtered.length === 1 ? 'entry' : 'entries'}</span>
      <span class="summary-pill" style="color:var(--expense)">Expenses: ${formatINR(sumExp)}</span>
      <span class="summary-pill" style="color:var(--gold-text)">Saved: ${formatINR(sumSav)}</span>
      <span class="summary-pill" style="color:var(--emerald-text)">Income: ${formatINR(sumInc)}</span>
    `;

    const listEl = document.getElementById('fullTxList');
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state"><strong>No matching entries</strong>Try clearing filters or tap "+" to add a transaction.</div>`;
    } else {
      listEl.innerHTML = filtered.map(renderTxRow).join('');
      bindTxRows(listEl);
    }
  }

  // ---------- Insights View ----------
  function renderInsights(monthStats, goalStats) {
    // SVG Donut Chart
    const donutWrap = document.getElementById('donutChartWrap');
    const legend = document.getElementById('donutLegend');
    const catEntries = Object.entries(monthStats.byCategory).sort((a, b) => b[1] - a[1]);
    document.getElementById('donutSub').textContent = `${formatMonthLabel(state.activeMonth)} · Total ${formatINR(monthStats.expense)}`;

    if (monthStats.expense <= 0) {
      donutWrap.innerHTML = `
        <svg viewBox="0 0 160 160" width="164" height="164">
          <circle cx="80" cy="80" r="60" fill="none" stroke="var(--bg-subtle)" stroke-width="24"/>
        </svg>
        <div class="donut-center-label"><strong>₹0</strong><span>No spends</span></div>`;
      legend.innerHTML = `<div class="empty-state" style="padding:12px">Log expenses to see your breakdown.</div>`;
    } else {
      const r = 60;
      const circ = 2 * Math.PI * r;
      let offset = 0;
      const segs = catEntries.map(([id, val]) => {
        const cat = getCategory('expense', id);
        const frac = val / monthStats.expense;
        const len = frac * circ;
        const seg = `<circle cx="80" cy="80" r="${r}" fill="none" stroke="${cat.color}" stroke-width="24"
          stroke-dasharray="${len.toFixed(2)} ${(circ - len).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" />`;
        offset += len;
        return seg;
      }).join('');

      donutWrap.innerHTML = `
        <svg viewBox="0 0 160 160" width="164" height="164" style="transform:rotate(-90deg)">
          ${segs}
        </svg>
        <div class="donut-center-label"><strong>${formatCompactINR(monthStats.expense)}</strong><span>Spent</span></div>`;

      const topEntries = catEntries.slice(0, 5);
      const restVal = catEntries.slice(5).reduce((s, [, v]) => s + v, 0);
      if (catEntries.length === 6) {
        topEntries.push(catEntries[5]);
      } else if (restVal > 0) {
        topEntries.push(['__other__', restVal]);
      }
      legend.innerHTML = topEntries.map(([id, val]) => {
        if (id === '__other__') {
          const pct = Math.round((val / monthStats.expense) * 100);
          return `
            <div class="legend-item">
              <span class="legend-swatch" style="background:#76837B"></span>
              <span class="legend-name">📦 Other (${catEntries.length - 5})</span>
              <span class="legend-val">${formatCompactINR(val)}</span>
              <span class="legend-pct">${pct}%</span>
            </div>`;
        }
        const cat = getCategory('expense', id);
        const pct = Math.round((val / monthStats.expense) * 100);
        return `
          <div class="legend-item">
            <span class="legend-swatch" style="background:${cat.color}"></span>
            <span class="legend-name">${cat.emoji} ${esc(cat.name)}</span>
            <span class="legend-val">${formatCompactINR(val)}</span>
            <span class="legend-pct">${pct}%</span>
          </div>`;
      }).join('');
    }

    // 50 / 30 / 20 Rule
    const base = Math.max(1, monthStats.plannedIncome);
    const needsPct = Math.round((monthStats.needs / base) * 100);
    const wantsPct = Math.round((monthStats.wants / base) * 100);
    const savPct = Math.round((monthStats.saving / base) * 100);
    const goalPctNeeded = Math.round((goalStats.baseMonthly / base) * 100);

    document.getElementById('rule503020').innerHTML = `
      <div>
        <div class="rule-row-head"><span><strong>Needs</strong> (Target ≤ 50%)</span><strong>${formatINR(monthStats.needs)} · ${needsPct}%</strong></div>
        <div class="meter-track"><div class="meter-fill ${needsPct > 55 ? 'over' : 'needs'}" style="width:${Math.min(100, needsPct)}%"></div></div>
        <div class="rule-note">Rent, groceries, bills, transport, health</div>
      </div>
      <div>
        <div class="rule-row-head"><span><strong>Wants</strong> (Target ≤ 30%)</span><strong>${formatINR(monthStats.wants)} · ${wantsPct}%</strong></div>
        <div class="meter-track"><div class="meter-fill ${wantsPct > 32 ? 'over' : 'wants'}" style="width:${Math.min(100, wantsPct)}%"></div></div>
        <div class="rule-note">Dining out, shopping, OTT, family &amp; gifts</div>
      </div>
      <div>
        <div class="rule-row-head"><span><strong>Savings</strong> (Target ≥ ${Math.max(20, goalPctNeeded)}%)</span><strong>${formatINR(monthStats.saving)} · ${savPct}%</strong></div>
        <div class="meter-track"><div class="meter-fill savings" style="width:${Math.min(100, savPct)}%"></div></div>
        <div class="rule-note">To hit ${formatCompactINR(goalStats.goal)}, aim for ${goalPctNeeded}% of your ${formatCompactINR(base)} monthly income.</div>
      </div>
    `;

    // Calendar Heatmap
    const [y, m] = state.activeMonth.split('-').map(Number);
    const firstDow = new Date(y, m - 1, 1).getDay(); // 0=Sun
    const now = new Date();
    const isCurrentMonth = now.getFullYear() === y && now.getMonth() + 1 === m;
    const todayDate = now.getDate();

    const dayHeaders = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => `<div class="cal-head">${d}</div>`).join('');
    let cells = Array(firstDow).fill(`<div class="cal-cell empty"></div>`).join('');
    let noSpendCount = 0;

    for (let d = 1; d <= monthStats.daysInMonth; d++) {
      const exp = monthStats.byDayExpense[d] || 0;
      const sav = monthStats.byDaySaving[d] || 0;
      const isFuture = isCurrentMonth && d > todayDate;
      let cls = '';
      if (!isFuture) {
        if (exp === 0) {
          cls = 'nospend';
          noSpendCount++;
        } else if (exp <= monthStats.idealDailyLimit) {
          cls = 'under';
        } else {
          cls = 'over';
        }
      }
      if (sav > 0) cls += ' saving-dot';
      cells += `<div class="cal-cell ${cls}" title="${d} ${MONTHS_SHORT[m - 1]}: Spent ${formatINR(exp)}${sav ? `, Saved ${formatINR(sav)}` : ''}">${d}</div>`;
    }
    document.getElementById('calendarHeatmap').innerHTML = dayHeaders + cells;
    document.getElementById('streakBadge').textContent = `${noSpendCount} no-spend`;

    // Budgets
    const budgetsEl = document.getElementById('budgetsList');
    budgetsEl.innerHTML = CATEGORIES.expense.map((cat) => {
      const spent = monthStats.byCategory[cat.id] || 0;
      const cap = Number(state.budgets[cat.id]) || 0;
      if (!cap && !spent) return '';
      const pct = cap > 0 ? Math.min(100, (spent / cap) * 100) : 100;
      const over = cap > 0 && spent > cap;
      return `
        <div>
          <div class="budget-item-head">
            <span><strong>${cat.emoji} ${esc(cat.name)}</strong></span>
            <span class="${over ? 'over-text' : ''}">${formatINR(spent)} / ${formatINR(cap)}</span>
          </div>
          <div class="meter-track">
            <div class="meter-fill ${over ? 'over' : pct > 80 ? 'wants' : 'savings'}" style="width:${pct.toFixed(1)}%"></div>
          </div>
        </div>`;
    }).join('');
  }

  // ---------- Tips View ----------
  function renderTips(monthStats, goalStats) {
    // Active committed tips impact
    const activeImpactMo = state.committedTips.reduce((sum, id) => {
      const t = TIPS_PLAYBOOK.find((x) => x.id === id);
      if (!t || t.id === 'pay-yourself-first') return sum; // Avoid double counting full auto-save
      return sum + t.monthlyImpact;
    }, 0);
    const hasAutoSave = state.committedTips.includes('pay-yourself-first');
    const displayAnnual = hasAutoSave ? Math.max(goalStats.goal, activeImpactMo * 12) : activeImpactMo * 12;
    const covPct = Math.min(100, Math.round((displayAnnual / goalStats.goal) * 100));

    document.getElementById('committedSavingsAnnual').textContent = `${formatINR(displayAnnual)} / year`;
    document.getElementById('committedSavingsSub').textContent = state.committedTips.length > 0
      ? `${state.committedTips.length} habit${state.committedTips.length === 1 ? '' : 's'} active — keep going to lock in ${formatCompactINR(goalStats.goal)}!`
      : `Tap "Add to My Plan" on tips below to stack automated savings toward ${formatINR(goalStats.goal)}.`;
    document.getElementById('committedMeterFill').style.width = `${covPct}%`;
    document.getElementById('committedMeterLabel').textContent = `${covPct}% of your ${formatINR(goalStats.goal)} goal covered by active habits`;

    // Personalized Alerts
    const alerts = generatePersonalizedAlerts(monthStats, goalStats);
    document.getElementById('personalizedAlertsGrid').innerHTML = alerts.map((a) => `
      <div class="alert-card ${a.kind}">
        <strong>${esc(a.title)}</strong>
        <p>${esc(a.body)}</p>
      </div>`).join('');

    // What-If Calculator
    updateWhatIfUI(goalStats);

    // Challenges
    document.getElementById('challengesGrid').innerHTML = CHALLENGES.map((ch) => {
      const doneList = state.challenges[ch.id] || [];
      const dots = Array.from({ length: ch.slots }, (_, idx) => {
        const done = doneList.includes(idx);
        const label = ch.prefix ? `${ch.prefix}${idx + 1}` : `${idx + 1}`;
        return `<button type="button" class="ch-dot ${done ? 'done' : ''}" data-ch="${ch.id}" data-slot="${idx}" aria-label="Toggle ${ch.title} ${label}">${label}</button>`;
      }).join('');
      return `
        <article class="challenge-card">
          <div class="challenge-head">
            <h3>${esc(ch.title)}</h3>
            <span>${esc(ch.reward)}</span>
          </div>
          <p>${esc(ch.desc)}</p>
          <div class="challenge-dots">${dots}</div>
        </article>`;
    }).join('');

    document.querySelectorAll('.ch-dot').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.ch;
        const slot = Number(btn.dataset.slot);
        const cur = new Set(state.challenges[id] || []);
        if (cur.has(slot)) cur.delete(slot);
        else cur.add(slot);
        state.challenges[id] = [...cur];
        saveState();
        renderTips(computeMonthStats(state.activeMonth), computeGoalStats());
      });
    });

    // Playbook
    const tips = TIPS_PLAYBOOK.filter((t) => currentTipCategory === 'all' || t.cat === currentTipCategory);
    document.getElementById('tipsPlaybookGrid').innerHTML = tips.map((t) => {
      const committed = state.committedTips.includes(t.id);
      return `
        <article class="tip-card ${committed ? 'committed' : ''}">
          <div class="tip-card-top">
            <span class="tip-cat-label">${esc(t.catLabel)}</span>
            <span class="tip-save-badge">${esc(t.displayImpact)}</span>
          </div>
          <h3>${esc(t.title)}</h3>
          <p>${esc(t.desc)}</p>
          <button type="button" class="tip-commit-btn" data-tip-id="${t.id}">
            ${committed ? '✓ Active in My Plan' : '+ Add to My Plan'}
          </button>
        </article>`;
    }).join('');

    document.querySelectorAll('.tip-commit-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.tipId;
        if (state.committedTips.includes(id)) {
          state.committedTips = state.committedTips.filter((x) => x !== id);
        } else {
          state.committedTips.push(id);
          showToast('Tip added to your 2027 plan!');
        }
        saveState();
        renderAll();
      });
    });
  }

  function updateWhatIfUI(goalStats = computeGoalStats()) {
    const chai = Number(document.getElementById('slChai').value);
    const delivery = Number(document.getElementById('slDelivery').value);
    const sub = Number(document.getElementById('slSub').value);
    const weekend = Number(document.getElementById('slWeekend').value);

    document.getElementById('valChai').textContent = `₹${chai} / day`;
    document.getElementById('valDelivery').textContent = `${delivery} order${delivery === 1 ? '' : 's'} / wk`;
    document.getElementById('valSub').textContent = `₹${sub.toLocaleString('en-IN')} / mo`;
    document.getElementById('valWeekend').textContent = `₹${weekend.toLocaleString('en-IN')} / mo`;

    const monthly = Math.round(chai * 30 + delivery * 350 * 4.33 + sub + weekend);
    const yearly = monthly * 12;
    const pct = Math.round((yearly / goalStats.goal) * 100);

    document.getElementById('whatIfYearly').textContent = formatINR(yearly);
    document.getElementById('whatIfPct').textContent = `${pct}%`;
    document.getElementById('whatIfSummary').innerHTML =
      `Together these free up <strong>${formatINR(monthly)}/month</strong> — that’s <strong>${formatINR(yearly)}/year</strong> (${pct >= 100 ? 'already covers your entire ₹2L goal!' : `${pct}% of your ₹2L goal!`})`;

    state.whatIf = { chai, delivery, sub, weekend };
    return monthly;
  }

  // ---------- Modals ----------
  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  function populateEntryCategories(type, selectedId = null) {
    const sel = document.getElementById('entryCategory');
    const cats = CATEGORIES[type] || [];
    sel.innerHTML = cats.map((c) => `<option value="${c.id}">${c.emoji} ${esc(c.name)}</option>`).join('');
    if (selectedId && cats.some((c) => c.id === selectedId)) sel.value = selectedId;
  }

  function setEntryTypeUI(type) {
    activeEntryType = type;
    document.querySelectorAll('.type-tab').forEach((t) => t.classList.toggle('active', t.dataset.entryType === type));
    document.getElementById('avoidableField').classList.toggle('hidden', type !== 'expense');
    const labels = { expense: 'Save Expense', saving: 'Add to ₹2L Goal', income: 'Save Income' };
    document.getElementById('saveEntryBtn').textContent = labels[type] || 'Save';
    populateEntryCategories(type);
    updateImpactPreview();
  }

  function updateImpactPreview() {
    const amt = Number(document.getElementById('entryAmount').value) || 0;
    const el = document.getElementById('impactPreview');
    if (amt <= 0) {
      el.classList.add('hidden');
      return;
    }
    const goal = Number(state.settings.goalAmount) || 200000;
    const dailyTarget = goal / 365;
    el.classList.remove('hidden', 'good', 'warn');

    if (activeEntryType === 'saving') {
      const pct = ((amt / goal) * 100).toFixed(2);
      const daysWorth = (amt / dailyTarget).toFixed(1);
      el.classList.add('good');
      el.textContent = `This adds +${pct}% toward your ${formatCompactINR(goal)} goal — equal to ${daysWorth} days of savings pace!`;
    } else if (activeEntryType === 'expense') {
      const daysWorth = (amt / dailyTarget).toFixed(1);
      const ms = computeMonthStats(state.activeMonth);
      if (ms.idealDailyLimit > 0 && amt > ms.idealDailyLimit) {
        el.classList.add('warn');
        el.textContent = `${formatINR(amt)} equals ${daysWorth} days of your ₹2L goal pace — above your ~${formatINR(ms.idealDailyLimit)}/day safe limit.`;
      } else {
        el.textContent = `${formatINR(amt)} equals ${daysWorth} days of your ₹2L savings goal pace.`;
      }
    } else {
      const suggest = Math.round(amt * 0.3);
      el.classList.add('good');
      el.textContent = `Smart move: auto-save 30% (${formatINR(suggest)}) straight into your 2027 goal!`;
    }
  }

  function openEntryModal(mode = 'expense', txId = null) {
    const form = document.getElementById('entryForm');
    form.reset();
    const delBtn = document.getElementById('deleteEntryBtn');

    if (mode === 'edit' && txId) {
      const tx = state.transactions.find((t) => t.id === txId);
      if (!tx) return;
      document.getElementById('entryModalTitle').textContent = 'Edit Entry';
      document.getElementById('entryId').value = tx.id;
      setEntryTypeUI(tx.type);
      document.getElementById('entryAmount').value = tx.amount;
      populateEntryCategories(tx.type, tx.category);
      document.getElementById('entryDate').value = tx.date;
      document.getElementById('entryMethod').value = tx.method || 'UPI';
      document.getElementById('entryNote').value = tx.note || '';
      document.getElementById('entryAvoidable').checked = Boolean(tx.avoidable);
      delBtn.classList.remove('hidden');
      updateImpactPreview();
    } else {
      document.getElementById('entryModalTitle').textContent = mode === 'saving' ? 'Save Money' : mode === 'income' ? 'Log Income' : 'Add Expense';
      document.getElementById('entryId').value = '';
      setEntryTypeUI(mode === 'saving' || mode === 'income' ? mode : 'expense');
      const now = new Date();
      const ym = state.activeMonth;
      const isCur = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}` === ym;
      document.getElementById('entryDate').value = isCur ? todayISO() : `${ym}-01`;
      delBtn.classList.add('hidden');
    }

    openModal('entryModal');
    setTimeout(() => document.getElementById('entryAmount').focus(), 120);
  }

  function openSettingsModal() {
    document.getElementById('setName').value = state.settings.name || '';
    document.getElementById('setGoal').value = state.settings.goalAmount;
    document.getElementById('setGoalYear').value = String(state.settings.goalYear);
    document.getElementById('setIncome').value = state.settings.monthlyIncome;
    document.getElementById('setOpening').value = state.settings.openingBalance || 0;
    openModal('settingsModal');
  }

  function openRecurringModal() {
    const typeSel = document.getElementById('recType');
    const populate = () => {
      const cats = CATEGORIES[typeSel.value] || [];
      document.getElementById('recCategory').innerHTML = cats.map((c) => `<option value="${c.id}">${c.emoji} ${esc(c.name)}</option>`).join('');
    };
    typeSel.onchange = populate;
    populate();
    renderRecurringModalList();
    openModal('recurringModal');
  }

  function renderRecurringModalList() {
    const list = document.getElementById('recurringModalList');
    if (state.recurring.length === 0) {
      list.innerHTML = `<div class="empty-state" style="padding:16px">No recurring items yet.</div>`;
      return;
    }
    list.innerHTML = state.recurring.map((r) => {
      const cat = getCategory(r.type, r.category);
      return `
        <div class="rec-row">
          <div class="tx-icon ${r.type}">${cat.emoji}</div>
          <div class="rec-info">
            <div class="rec-name">${esc(r.title)}</div>
            <div class="rec-sub">${formatINR(r.amount)} · ${r.type}</div>
          </div>
          <button type="button" class="btn-danger-outline btn-sm" data-del-rec="${r.id}">Remove</button>
        </div>`;
    }).join('');
    list.querySelectorAll('[data-del-rec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.recurring = state.recurring.filter((r) => r.id !== btn.dataset.delRec);
        saveState();
        renderRecurringModalList();
        renderAll();
      });
    });
  }

  function openBudgetsModal() {
    document.getElementById('budgetsFields').innerHTML = CATEGORIES.expense.map((cat) => `
      <label class="field">
        <span>${cat.emoji} ${esc(cat.name)}</span>
        <input type="number" min="0" step="100" data-budget-cat="${cat.id}" value="${state.budgets[cat.id] || 0}" />
      </label>`).join('');
    openModal('budgetsModal');
  }

  function openInstallModal() {
    const nativeBtn = document.getElementById('nativeInstallBtn');
    const note = document.getElementById('installStatusNote');
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if (isStandalone) {
      nativeBtn.classList.add('hidden');
      note.textContent = 'You are already running Bachat 2027 from your home screen!';
    } else if (deferredInstallPrompt) {
      nativeBtn.classList.remove('hidden');
      note.textContent = 'Ready to install directly to your home screen.';
    } else {
      nativeBtn.classList.add('hidden');
      note.textContent = 'Tip: Export a JSON backup from Settings occasionally if you switch phones.';
    }
    openModal('installModal');
  }

  // ---------- Tab Navigation ----------
  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${tab}`));
    document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------- Export / Import ----------
  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportCSV() {
    const rows = [['Date', 'Type', 'Category', 'Amount (INR)', 'Method', 'Impulse/Avoidable', 'Note']];
    [...state.transactions].sort((a, b) => a.date.localeCompare(b.date)).forEach((tx) => {
      const cat = getCategory(tx.type, tx.category);
      const safeNote = `"${String(tx.note || '').replace(/"/g, '""')}"`;
      rows.push([tx.date, tx.type, cat.name, tx.amount, tx.method || '', tx.avoidable ? 'Yes' : 'No', safeNote]);
    });
    downloadFile(`bachat-2027-expenses-${todayISO()}.csv`, rows.map((r) => r.join(',')).join('\n'), 'text/csv;charset=utf-8;');
    showToast('Exported CSV spreadsheet');
  }

  function exportJSON() {
    downloadFile(`bachat-2027-backup-${todayISO()}.json`, JSON.stringify(state, null, 2), 'application/json');
    showToast('Downloaded JSON backup');
  }

  // ---------- Bind Events ----------
  function bindEvents() {
    // Tabs
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Month switcher
    document.getElementById('prevMonthBtn').addEventListener('click', () => {
      state.activeMonth = shiftMonth(state.activeMonth, -1);
      saveState();
      renderAll();
    });
    document.getElementById('nextMonthBtn').addEventListener('click', () => {
      state.activeMonth = shiftMonth(state.activeMonth, 1);
      saveState();
      renderAll();
    });

    // Theme toggle
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyTheme();
    });

    // Add triggers
    document.getElementById('sidebarAddBtn').addEventListener('click', () => openEntryModal('expense'));
    document.getElementById('mobileAddFab').addEventListener('click', () => openEntryModal('expense'));
    document.getElementById('heroAddSavingBtn').addEventListener('click', () => openEntryModal('saving'));
    document.getElementById('heroAddExpenseBtn').addEventListener('click', () => openEntryModal('expense'));

    // Secondary buttons
    document.getElementById('viewAllLedgerBtn').addEventListener('click', () => switchTab('ledger'));
    document.getElementById('spotlightSeeAllBtn').addEventListener('click', () => switchTab('tips'));
    document.getElementById('spotlightNextBtn').addEventListener('click', () => {
      spotlightIndex++;
      renderAll();
    });

    // Modals open/close
    document.getElementById('sidebarSettingsBtn').addEventListener('click', openSettingsModal);
    document.getElementById('mobileSettingsBtn').addEventListener('click', openSettingsModal);
    document.getElementById('sidebarInstallBtn').addEventListener('click', openInstallModal);
    document.getElementById('mobileInstallBtn').addEventListener('click', openInstallModal);
    document.getElementById('manageRecurringBtn').addEventListener('click', openRecurringModal);
    document.getElementById('editBudgetsBtn').addEventListener('click', openBudgetsModal);

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.add('hidden');
      });
    });

    // Sample banner
    document.getElementById('dismissSampleBtn').addEventListener('click', () => {
      state.dismissedSampleBanner = true;
      saveState();
      renderAll();
    });
    document.getElementById('clearSampleBtn').addEventListener('click', () => {
      state = createFreshState(false);
      saveState();
      showToast('Started fresh at ₹0 — let’s crush 2027!');
      renderAll();
    });

    // Entry modal interactions
    document.querySelectorAll('.type-tab').forEach((tab) => {
      tab.addEventListener('click', () => setEntryTypeUI(tab.dataset.entryType));
    });
    document.getElementById('entryAmount').addEventListener('input', updateImpactPreview);
    document.querySelectorAll('#quickAmounts button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = document.getElementById('entryAmount');
        input.value = (Number(input.value) || 0) + Number(btn.dataset.amt);
        updateImpactPreview();
      });
    });

    document.getElementById('entryForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('entryId').value;
      const amount = Number(document.getElementById('entryAmount').value);
      if (!amount || amount <= 0) return;

      const entry = {
        id: id || uid(),
        type: activeEntryType,
        amount,
        category: document.getElementById('entryCategory').value,
        date: document.getElementById('entryDate').value || todayISO(),
        method: document.getElementById('entryMethod').value,
        note: document.getElementById('entryNote').value.trim(),
        avoidable: activeEntryType === 'expense' ? document.getElementById('entryAvoidable').checked : false,
      };

      if (id) {
        const idx = state.transactions.findIndex((t) => t.id === id);
        if (idx >= 0) state.transactions[idx] = entry;
        showToast('Entry updated');
      } else {
        state.transactions.push(entry);
        state.activeMonth = monthKeyFromDate(entry.date);
        showToast(entry.type === 'saving' ? `Saved ${formatINR(amount)} toward ₹2L!` : `Logged ${formatINR(amount)}`);
      }

      saveState();
      closeModal('entryModal');
      renderAll();
    });

    document.getElementById('deleteEntryBtn').addEventListener('click', () => {
      const id = document.getElementById('entryId').value;
      const idx = state.transactions.findIndex((t) => t.id === id);
      if (idx === -1) return;
      lastDeletedTx = state.transactions[idx];
      state.transactions.splice(idx, 1);
      saveState();
      closeModal('entryModal');
      renderAll();
      showToast('Entry deleted', () => {
        if (lastDeletedTx) {
          state.transactions.push(lastDeletedTx);
          lastDeletedTx = null;
          saveState();
          renderAll();
        }
      });
    });

    // Ledger filters
    document.getElementById('ledgerSearch').addEventListener('input', () => renderLedger(computeMonthStats(state.activeMonth)));
    document.getElementById('ledgerCategoryFilter').addEventListener('change', () => renderLedger(computeMonthStats(state.activeMonth)));
    document.getElementById('ledgerAvoidableOnly').addEventListener('change', () => renderLedger(computeMonthStats(state.activeMonth)));
    document.querySelectorAll('#ledgerTypeFilter .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#ledgerTypeFilter .seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderLedger(computeMonthStats(state.activeMonth));
      });
    });
    document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);

    // Tips category filters
    document.querySelectorAll('#tipsCategoryFilter .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#tipsCategoryFilter .pill-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentTipCategory = btn.dataset.cat;
        renderTips(computeMonthStats(state.activeMonth), computeGoalStats());
      });
    });

    // What-if sliders
    ['slChai', 'slDelivery', 'slSub', 'slWeekend'].forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener('input', () => {
        updateWhatIfUI();
        saveState();
      });
    });
    document.getElementById('logWhatIfSavingBtn').addEventListener('click', () => {
      const mo = updateWhatIfUI();
      if (mo <= 0) return;
      state.transactions.push({
        id: uid(),
        type: 'saving',
        amount: mo,
        category: 'cash_stash',
        method: 'UPI',
        date: todayISO(),
        note: 'What-If habit savings deposit',
        avoidable: false,
      });
      saveState();
      renderAll();
      showToast(`Added ${formatINR(mo)} to your ₹2L goal!`);
    });

    // Settings Form
    document.getElementById('settingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.settings.name = document.getElementById('setName').value.trim();
      state.settings.goalAmount = Math.max(1000, Number(document.getElementById('setGoal').value) || 200000);
      state.settings.goalYear = Number(document.getElementById('setGoalYear').value) || 2027;
      state.settings.monthlyIncome = Math.max(0, Number(document.getElementById('setIncome').value) || 0);
      state.settings.openingBalance = Math.max(0, Number(document.getElementById('setOpening').value) || 0);
      saveState();
      closeModal('settingsModal');
      renderAll();
      showToast('Settings saved');
    });

    document.getElementById('exportJsonBtn').addEventListener('click', exportJSON);
    document.getElementById('importJsonInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          if (!data || !Array.isArray(data.transactions)) throw new Error('Invalid file');
          state = { ...createFreshState(false), ...data };
          saveState();
          closeModal('settingsModal');
          renderAll();
          showToast('Backup restored successfully');
        } catch {
          showToast('Invalid backup file');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('loadSampleBtn').addEventListener('click', () => {
      state = createFreshState(true);
      saveState();
      closeModal('settingsModal');
      renderAll();
      showToast('Sample data loaded');
    });

    document.getElementById('resetAllBtn').addEventListener('click', () => {
      if (!confirm('Clear all transactions and start fresh at ₹0?')) return;
      state = createFreshState(false);
      saveState();
      closeModal('settingsModal');
      renderAll();
      showToast('All data cleared — fresh start!');
    });

    // Recurring Form
    document.getElementById('recurringForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.recurring.push({
        id: uid(),
        title: document.getElementById('recTitle').value.trim(),
        amount: Number(document.getElementById('recAmount').value),
        type: document.getElementById('recType').value,
        category: document.getElementById('recCategory').value,
      });
      e.target.reset();
      saveState();
      renderRecurringModalList();
      renderAll();
      showToast('Recurring item added');
    });

    // Budgets Form
    document.getElementById('budgetsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      document.querySelectorAll('[data-budget-cat]').forEach((input) => {
        state.budgets[input.dataset.budgetCat] = Math.max(0, Number(input.value) || 0);
      });
      saveState();
      closeModal('budgetsModal');
      renderAll();
      showToast('Monthly budgets updated');
    });

    // Native PWA Install
    document.getElementById('nativeInstallBtn').addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const result = await deferredInstallPrompt.userChoice;
      if (result.outcome === 'accepted') {
        showToast('Bachat 2027 added to home screen!');
        closeModal('installModal');
      }
      deferredInstallPrompt = null;
    });

    // Escape closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach((m) => m.classList.add('hidden'));
      }
    });
  }

  // ---------- PWA Service Worker & Shortcuts ----------
  function initPWA() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      document.getElementById('nativeInstallBtn').classList.remove('hidden');
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      showToast('App installed on your home screen!');
    });

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    // Handle shortcut params
    const params = new URLSearchParams(location.search);
    if (params.get('tab')) switchTab(params.get('tab'));
    if (params.get('action') === 'add') setTimeout(() => openEntryModal('expense'), 180);
  }

  // ---------- Init ----------
  function init() {
    // Sync slider defaults from state
    document.getElementById('slChai').value = state.whatIf.chai;
    document.getElementById('slDelivery').value = state.whatIf.delivery;
    document.getElementById('slSub').value = state.whatIf.sub;
    document.getElementById('slWeekend').value = state.whatIf.weekend;

    bindEvents();
    renderAll();
    initPWA();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
