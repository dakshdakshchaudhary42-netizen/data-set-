import {
  CategorySummary,
  ChartComparisonPoint,
  CURRENCIES,
  CurrencyCode,
  DashboardAnalytics,
  FinanceRecord,
  MoneyStoryContent,
  SavingTip,
} from '../types/finance';

export const CATEGORY_COLORS = [
  '#0F766E', // Deep Teal
  '#2563EB', // Cobalt Slate
  '#D97706', // Warm Amber
  '#BE123C', // Deep Rose
  '#4F46E5', // Indigo
  '#4D7C0F', // Moss Green
  '#7C3AED', // Muted Plum
  '#475569', // Cool Slate
  '#0891B2', // Teal Cyan
  '#B45309', // Ochre
];

const DISCRETIONARY_KEYWORDS = [
  'food',
  'dining',
  'grocer',
  'restaurant',
  'coffee',
  'entertainment',
  'fun',
  'leisure',
  'movie',
  'game',
  'shopping',
  'clothes',
  'apparel',
  'subscription',
  'travel',
  'misc',
  'other',
  'personal',
  'social',
  'hobby',
  'lifestyle',
];

const FIXED_KEYWORDS = ['housing', 'rent', 'hostel', 'dorm', 'tuition', 'utility', 'utilities', 'health', 'insurance', 'loan', 'bill'];

function isDiscretionaryCategory(name: string): boolean {
  const n = name.toLowerCase();
  if (FIXED_KEYWORDS.some((k) => n.includes(k))) return false;
  if (DISCRETIONARY_KEYWORDS.some((k) => n.includes(k))) return true;
  return true;
}

export function formatCurrency(value: number, currency: CurrencyCode, compact = false): string {
  const cfg = CURRENCIES[currency];
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (compact && abs >= 100000) {
    return `${sign}${cfg.symbol}${(abs / 1000).toFixed(0)}k`;
  }
  if (compact && abs >= 10000) {
    return `${sign}${cfg.symbol}${(abs / 1000).toFixed(1)}k`;
  }
  return `${sign}${cfg.symbol}${Math.round(abs).toLocaleString(cfg.locale)}`;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

function shortenMonthLabel(label: string): string {
  return label.replace(/\s+20(\d{2})$/, " '$1");
}

function getActionVerbForCategory(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('food') || n.includes('dining') || n.includes('grocer')) {
    return 'Batch-cook 3 weekday meals and set a weekly cafe/takeout cap on Sunday night.';
  }
  if (n.includes('entertain') || n.includes('leisure') || n.includes('fun')) {
    return 'Audit recurring streaming or gaming charges and swap one paid outing a week for a free campus event.';
  }
  if (n.includes('shop') || n.includes('cloth') || n.includes('personal')) {
    return 'Apply a 48-hour waiting rule on non-essential orders and unsubscribe from flash-sale emails.';
  }
  if (n.includes('transport') || n.includes('commute') || n.includes('travel')) {
    return 'Switch single rides to a monthly student transit pass or bundle errands into fewer trips.';
  }
  if (n.includes('housing') || n.includes('rent') || n.includes('hostel')) {
    return 'Review shared utility splits, confirm student housing discounts, or keep housing below 35% of income next term.';
  }
  if (n.includes('education') || n.includes('book') || n.includes('tuition')) {
    return 'Rent used textbooks, check library reserves first, and spread semester fees into a monthly sinking fund.';
  }
  if (n.includes('util')) {
    return 'Check off-peak power settings, split internet plans fairly, and monitor automatic bill creep.';
  }
  return 'Set a fixed weekly envelope for this category and review transactions every Friday evening.';
}

export function computeAnalytics(
  filtered: FinanceRecord[],
  allRecords: FinanceRecord[],
  selectedStudent: string,
  selectedMonth: string,
  currency: CurrencyCode
): DashboardAnalytics {
  const totalIncome = filtered.reduce((s, r) => s + r.income, 0);
  const totalExpenses = filtered.reduce((s, r) => s + r.totalExpenses, 0);
  const totalSavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (totalSavings / totalIncome) * 100 : 0;

  const uniqueStudents = Array.from(new Set(filtered.map((r) => r.student)));
  const uniqueMonthEntries = Array.from(
    new Map(filtered.map((r) => [r.monthKey, r.month])).entries()
  ).sort((a, b) => a[0].localeCompare(b[0]));

  const studentCount = uniqueStudents.length;
  const monthCount = uniqueMonthEntries.length;

  const avgMonthlyIncome = monthCount > 0 ? totalIncome / monthCount : 0;
  const avgMonthlyExpenses = monthCount > 0 ? totalExpenses / monthCount : 0;
  const avgMonthlySavings = monthCount > 0 ? totalSavings / monthCount : 0;

  // Group by month across filtered records for trend chart
  const monthAgg = new Map<string, { label: string; income: number; expenses: number }>();
  for (const r of filtered) {
    const cur = monthAgg.get(r.monthKey) || { label: r.month, income: 0, expenses: 0 };
    cur.income += r.income;
    cur.expenses += r.totalExpenses;
    monthAgg.set(r.monthKey, cur);
  }
  const monthlySeries: ChartComparisonPoint[] = Array.from(monthAgg.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([, val]) => {
      const savings = val.income - val.expenses;
      const rate = val.income > 0 ? (savings / val.income) * 100 : 0;
      return {
        label: val.label,
        shortLabel: shortenMonthLabel(val.label),
        income: Math.round(val.income),
        expenses: Math.round(val.expenses),
        savings: Math.round(savings),
        savingsRate: Math.round(rate * 10) / 10,
      };
    });

  // If filtering a single month across multiple students, bar chart compares students!
  const comparisonMode: 'monthly' | 'student' =
    selectedMonth !== 'ALL' && selectedStudent === 'ALL' && studentCount > 1 ? 'student' : 'monthly';

  let comparisonSeries: ChartComparisonPoint[] = monthlySeries;
  if (comparisonMode === 'student') {
    const studentAgg = new Map<string, { income: number; expenses: number }>();
    for (const r of filtered) {
      const cur = studentAgg.get(r.student) || { income: 0, expenses: 0 };
      cur.income += r.income;
      cur.expenses += r.totalExpenses;
      studentAgg.set(r.student, cur);
    }
    comparisonSeries = Array.from(studentAgg.entries())
      .map(([name, val]) => {
        const savings = val.income - val.expenses;
        return {
          label: name,
          shortLabel: name.split(' ')[0],
          income: Math.round(val.income),
          expenses: Math.round(val.expenses),
          savings: Math.round(savings),
          savingsRate: val.income > 0 ? Math.round((savings / val.income) * 1000) / 10 : 0,
        };
      })
      .sort((a, b) => b.savings - a.savings);
  }

  // For the trend line chart, when a single month is selected, show the full multi-month trajectory
  // for that student (or all students) so the line chart always remains meaningful and insightful.
  let trendSeries = monthlySeries;
  if (selectedMonth !== 'ALL') {
    const trendSource =
      selectedStudent === 'ALL' ? allRecords : allRecords.filter((r) => r.student === selectedStudent);
    const fullAgg = new Map<string, { label: string; income: number; expenses: number }>();
    for (const r of trendSource) {
      const cur = fullAgg.get(r.monthKey) || { label: r.month, income: 0, expenses: 0 };
      cur.income += r.income;
      cur.expenses += r.totalExpenses;
      fullAgg.set(r.monthKey, cur);
    }
    trendSeries = Array.from(fullAgg.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([, val]) => {
        const savings = val.income - val.expenses;
        return {
          label: val.label,
          shortLabel: shortenMonthLabel(val.label),
          income: Math.round(val.income),
          expenses: Math.round(val.expenses),
          savings: Math.round(savings),
          savingsRate: val.income > 0 ? Math.round((savings / val.income) * 1000) / 10 : 0,
        };
      });
  }

  // Category breakdown + peak locator
  const catTotals = new Map<string, number>();
  const catPeak = new Map<string, { label: string; amount: number }>();
  for (const r of filtered) {
    for (const [cat, amt] of Object.entries(r.expenses)) {
      if (amt <= 0) continue;
      catTotals.set(cat, (catTotals.get(cat) || 0) + amt);
      const peakLabel =
        selectedStudent === 'ALL' && selectedMonth !== 'ALL'
          ? r.student
          : selectedStudent !== 'ALL'
            ? r.month
            : `${r.student.split(' ')[0]}, ${shortenMonthLabel(r.month)}`;
      const existing = catPeak.get(cat);
      if (!existing || amt > existing.amount) {
        catPeak.set(cat, { label: peakLabel, amount: amt });
      }
    }
  }

  const categories: CategorySummary[] = Array.from(catTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, amount], idx) => ({
      name,
      amount: Math.round(amount * 100) / 100,
      shareOfExpenses: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
      shareOfIncome: totalIncome > 0 ? (amount / totalIncome) * 100 : 0,
      color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      isDiscretionary: isDiscretionaryCategory(name),
      peakLabel: catPeak.get(name)?.label || '',
    }));

  const topCategory = categories[0] || null;
  const discretionaryCats = categories.filter((c) => c.isDiscretionary);
  const topDiscretionary = discretionaryCats[0] || topCategory;
  const discretionaryTotal = discretionaryCats.reduce((s, c) => s + c.amount, 0);
  const discretionaryShare = totalExpenses > 0 ? (discretionaryTotal / totalExpenses) * 100 : 0;

  // Comparison labels for KPI cards
  let incomeDeltaLabel = `${studentCount} student${studentCount === 1 ? '' : 's'} · ${monthCount} mo`;
  let expenseDeltaLabel = totalIncome > 0 ? `${((totalExpenses / totalIncome) * 100).toFixed(1)}% of income spent` : 'No income recorded';
  let savingsDeltaLabel = totalSavings >= 0 ? 'Positive cash surplus' : 'Spending exceeded income';

  if (monthCount >= 2) {
    const first = monthlySeries[0];
    const last = monthlySeries[monthlySeries.length - 1];
    const incChg = first.income > 0 ? ((last.income - first.income) / first.income) * 100 : 0;
    const expChg = first.expenses > 0 ? ((last.expenses - first.expenses) / first.expenses) * 100 : 0;
    incomeDeltaLabel = `${incChg >= 0 ? 'Up' : 'Down'} ${Math.abs(incChg).toFixed(1)}% from ${first.shortLabel} to ${last.shortLabel}`;
    expenseDeltaLabel = `${expChg >= 0 ? 'Up' : 'Down'} ${Math.abs(expChg).toFixed(1)}% from ${first.shortLabel} to ${last.shortLabel}`;
    savingsDeltaLabel = `Avg ${formatCurrency(avgMonthlySavings, currency)} / month`;
  } else if (selectedMonth !== 'ALL') {
    const peerRecords =
      selectedStudent === 'ALL' ? allRecords : allRecords.filter((r) => r.student === selectedStudent);
    const monthsInPeer = new Set(peerRecords.map((r) => r.monthKey)).size || 1;
    const avgInc = peerRecords.reduce((s, r) => s + r.income, 0) / monthsInPeer;
    const avgExp = peerRecords.reduce((s, r) => s + r.totalExpenses, 0) / monthsInPeer;
    const incDiff = totalIncome - avgInc;
    const expDiff = totalExpenses - avgExp;
    incomeDeltaLabel = `${incDiff >= 0 ? '+' : ''}${formatCurrency(incDiff, currency)} vs. monthly avg`;
    expenseDeltaLabel = `${expDiff >= 0 ? '+' : ''}${formatCurrency(expDiff, currency)} vs. monthly avg`;
  }

  let rateBenchmarkLabel = 'Healthy target: 20% or higher';
  let healthLabel: MoneyStoryContent['healthLabel'] = 'Steady progress';
  if (savingsRate >= 25) {
    rateBenchmarkLabel = 'Above 20% savings benchmark';
    healthLabel = 'Strong surplus';
  } else if (savingsRate >= 15) {
    rateBenchmarkLabel = 'Close to 20% savings benchmark';
    healthLabel = 'Steady progress';
  } else if (savingsRate >= 0) {
    rateBenchmarkLabel = 'Below 20% savings benchmark';
    healthLabel = 'Tight margin';
  } else {
    rateBenchmarkLabel = 'Negative cash flow period';
    healthLabel = 'Deficit alert';
  }

  // Best & worst months from trendSeries
  const bestMonth = [...trendSeries].sort((a, b) => b.savings - a.savings)[0];
  const worstMonth = [...trendSeries].sort((a, b) => a.savings - b.savings)[0];

  // Build Money Story (Context, Insight, Action)
  const subjectLabel =
    selectedStudent === 'ALL'
      ? `the group of ${studentCount} student${studentCount === 1 ? '' : 's'}`
      : selectedStudent;
  const periodLabel =
    selectedMonth === 'ALL'
      ? `across ${monthCount} month${monthCount === 1 ? '' : 's'} (${uniqueMonthEntries[0]?.[1] || ''}${monthCount > 1 ? ` – ${uniqueMonthEntries[monthCount - 1]?.[1]}` : ''})`
      : `during ${selectedMonth}`;

  const targetSavingsRate = savingsRate >= 25 ? Math.min(45, Math.round(savingsRate + 5)) : Math.max(20, Math.round(savingsRate + 6));
  const targetMonthlySavings = Math.round((totalIncome * (targetSavingsRate / 100)) / Math.max(1, monthCount));
  const currentMonthlySavings = Math.round(totalSavings / Math.max(1, monthCount));
  const monthlyGap = Math.max(25, targetMonthlySavings - currentMonthlySavings);

  const firstTrend = monthlySeries[0];
  const lastTrend = monthlySeries[monthlySeries.length - 1];
  const trendDirection =
    monthlySeries.length >= 2
      ? lastTrend.savings >= firstTrend.savings
        ? `improved by ${formatCurrency(lastTrend.savings - firstTrend.savings, currency)} between ${firstTrend.shortLabel} and ${lastTrend.shortLabel}`
        : `tightened by ${formatCurrency(firstTrend.savings - lastTrend.savings, currency)} between ${firstTrend.shortLabel} and ${lastTrend.shortLabel}`
      : `stood at ${formatCurrency(totalSavings, currency)} in ${selectedMonth}`;

  const story: MoneyStoryContent = {
    headline:
      selectedStudent === 'ALL'
        ? selectedMonth === 'ALL'
          ? 'Group Cash Flow Summary'
          : `${selectedMonth} Cohort Snapshot`
        : selectedMonth === 'ALL'
          ? `${selectedStudent}'s Money Story`
          : `${selectedStudent} in ${selectedMonth}`,
    subline:
      savingsRate >= 20
        ? `Retaining ${formatPercent(savingsRate)} of income puts ${subjectLabel} ahead of standard student savings benchmarks.`
        : savingsRate >= 0
          ? `With ${formatPercent(savingsRate)} saved, modest adjustments to flexible spending can unlock meaningful monthly reserves.`
          : `Expenses surpassed income by ${formatCurrency(Math.abs(totalSavings), currency)} — prioritizing variable-cost caps restores balance quickly.`,
    healthLabel,
    context: {
      title: 'Context',
      body: `Analyzing ${subjectLabel} ${periodLabel}, total income reached ${formatCurrency(totalIncome, currency)} against ${formatCurrency(totalExpenses, currency)} in expenses. That leaves a net balance of ${formatCurrency(totalSavings, currency)} (${formatPercent(savingsRate)} savings rate).`,
      highlight: `${formatCurrency(totalIncome, currency)} earned · ${formatCurrency(totalExpenses, currency)} spent`,
    },
    insight: {
      title: 'Insight',
      body: topCategory
        ? `${topCategory.name} is the largest single outflow at ${formatCurrency(topCategory.amount, currency)} (${formatPercent(topCategory.shareOfExpenses)} of spending${topCategory.peakLabel ? `, peaking in ${topCategory.peakLabel}` : ''}). Flexible categories account for ${formatPercent(discretionaryShare)} of the budget, and net savings ${trendDirection}${bestMonth && worstMonth && bestMonth.label !== worstMonth.label ? ` — highest in ${bestMonth.label} (${formatCurrency(bestMonth.savings, currency)}) and tightest in ${worstMonth.label} (${formatCurrency(worstMonth.savings, currency)}).` : '.'}`
        : `No itemized expense categories were present in this selection.`,
      highlight: topCategory
        ? `Top driver: ${topCategory.name} (${formatPercent(topCategory.shareOfExpenses)})`
        : 'Add category columns for deeper insights',
    },
    action: {
      title: 'Action',
      body: topDiscretionary
        ? `Aim to lift the savings rate from ${formatPercent(savingsRate)} toward ${targetSavingsRate}% by trimming ${formatCurrency(monthlyGap, currency)} per month${monthCount > 1 ? ` (averaged across ${monthCount} months)` : ''}. Start with ${topDiscretionary.name}: capping it at roughly 15% below its current pace recovers ${formatCurrency((topDiscretionary.amount * 0.15) / Math.max(1, monthCount), currency)} per month without disrupting essentials.`
        : `Automate a fixed savings transfer on the day income arrives so surplus builds before discretionary spending begins.`,
      highlight: `Next milestone: ${formatCurrency(targetMonthlySavings, currency)} saved / month (${targetSavingsRate}%)`,
    },
  };

  // Build 3 concrete, data-grounded saving tips
  const tips: SavingTip[] = [];
  const periodDivisor = Math.max(1, monthCount);

  if (topDiscretionary) {
    const cutPct = topDiscretionary.shareOfIncome > 20 ? 0.18 : 0.15;
    const monthlySave = Math.max(10, Math.round((topDiscretionary.amount * cutPct) / periodDivisor));
    tips.push({
      id: 'tip-primary-discretionary',
      category: topDiscretionary.name,
      title: `Trim ${topDiscretionary.name} by ${Math.round(cutPct * 100)}%`,
      summary: `${topDiscretionary.name} represents ${formatPercent(topDiscretionary.shareOfExpenses)} of all expenses (${formatCurrency(topDiscretionary.amount / periodDivisor, currency)}/mo avg). A measured ${Math.round(cutPct * 100)}% reduction keeps lifestyle intact while freeing real cash.`,
      monthlyImpact: monthlySave,
      annualImpact: monthlySave * 12,
      actionStep: getActionVerbForCategory(topDiscretionary.name),
      priorityLabel: 'High impact',
    });
  }

  const secondFlex = discretionaryCats[1] || categories[1];
  if (secondFlex) {
    const monthlySave = Math.max(8, Math.round((secondFlex.amount * 0.12) / periodDivisor));
    tips.push({
      id: 'tip-secondary-category',
      category: secondFlex.name,
      title: `Cap ${secondFlex.name} before month-end`,
      summary: `Spending in ${secondFlex.name} averages ${formatCurrency(secondFlex.amount / periodDivisor, currency)} per month${secondFlex.peakLabel ? ` (highest: ${secondFlex.peakLabel})` : ''}. Trimming 12% eliminates impulse spikes during busy weeks.`,
      monthlyImpact: monthlySave,
      annualImpact: monthlySave * 12,
      actionStep: getActionVerbForCategory(secondFlex.name),
      priorityLabel: 'Quick win',
    });
  }

  // Tip 3: Pay-yourself-first / buffer automation or worst-month smoothing
  const thirdCat = categories[2];
  if (savingsRate < 20 && totalIncome > 0) {
    const autoTarget = Math.max(20, Math.round((totalIncome * 0.08) / periodDivisor));
    tips.push({
      id: 'tip-auto-transfer',
      category: 'Savings Habit',
      title: 'Automate a payday savings rule',
      summary: `Current savings sit at ${formatPercent(savingsRate)}. Moving ${formatCurrency(autoTarget, currency)} automatically when income arrives closes the gap toward a 20% emergency buffer without daily willpower.`,
      monthlyImpact: autoTarget,
      annualImpact: autoTarget * 12,
      actionStep: 'Schedule an automatic transfer on the 1st of each month into a separate no-card savings account.',
      priorityLabel: 'Habit builder',
    });
  } else if (thirdCat) {
    const monthlySave = Math.max(8, Math.round((thirdCat.amount * 0.1) / periodDivisor));
    tips.push({
      id: 'tip-buffer-smooth',
      category: thirdCat.name,
      title: `Smooth out ${thirdCat.name} peaks`,
      summary: `Even with a strong ${formatPercent(savingsRate)} savings rate, keeping ${thirdCat.name} 10% steadier protects cash flow during higher-expense months${worstMonth ? ` like ${worstMonth.label}` : ''}.`,
      monthlyImpact: monthlySave,
      annualImpact: monthlySave * 12,
      actionStep: getActionVerbForCategory(thirdCat.name),
      priorityLabel: 'Habit builder',
    });
  }

  // Ensure exactly 3 tips even on single-category uploaded sheets
  while (tips.length < 3) {
    const fallbackSave = Math.max(15, Math.round((Math.max(totalIncome, 500) * 0.05) / periodDivisor));
    tips.push({
      id: `tip-fallback-${tips.length}`,
      category: 'Budget Buffer',
      title: tips.length === 1 ? 'Build a semester expense buffer' : 'Audit recurring micro-charges',
      summary:
        tips.length === 1
          ? `Setting aside ${formatCurrency(fallbackSave, currency)} monthly softens sudden tuition, book, or repair spikes.`
          : `Small recurring subscriptions often quietly absorb 5% of monthly income with minimal day-to-day value.`,
      monthlyImpact: fallbackSave,
      annualImpact: fallbackSave * 12,
      actionStep:
        tips.length === 1
          ? 'Keep a dedicated emergency cushion equal to one full month of core living costs.'
          : 'Review the last 60 days of bank statements and cancel any unused trial or duplicate app plan.',
      priorityLabel: tips.length === 1 ? 'Quick win' : 'Habit builder',
    });
  }

  return {
    recordCount: filtered.length,
    studentCount,
    monthCount,
    totalIncome,
    totalExpenses,
    totalSavings,
    savingsRate,
    avgMonthlyIncome,
    avgMonthlyExpenses,
    avgMonthlySavings,
    incomeDeltaLabel,
    expenseDeltaLabel,
    savingsDeltaLabel,
    rateBenchmarkLabel,
    categories,
    comparisonSeries,
    comparisonMode,
    trendSeries,
    topCategory,
    story,
    tips: tips.slice(0, 3),
  };
}
