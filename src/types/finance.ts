export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', locale: 'en-US' },
  INR: { code: 'INR', symbol: '₹', label: 'INR (₹)', locale: 'en-IN' },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', locale: 'en-GB' },
};

export interface FinanceRecord {
  id: string;
  student: string;
  month: string; // Display label e.g. "Jan 2026"
  monthKey: string; // Chronological key e.g. "2026-01"
  income: number;
  expenses: Record<string, number>; // category -> amount
  totalExpenses: number;
  savings: number;
}

export interface DatasetMeta {
  name: string;
  isSample: boolean;
  uploadedAt?: string;
  recordCount: number;
  students: string[];
  months: { label: string; key: string }[];
  categories: string[];
  detectedFormat: 'wide' | 'transactions' | 'sample';
  detectedCurrency?: CurrencyCode;
}

export interface CategorySummary {
  name: string;
  amount: number;
  shareOfExpenses: number; // 0..100
  shareOfIncome: number; // 0..100
  color: string;
  isDiscretionary: boolean;
  peakLabel: string; // e.g. "Mar 2026" or "Maya Patel"
}

export interface ChartComparisonPoint {
  label: string;
  shortLabel: string;
  income: number;
  expenses: number;
  savings: number;
  savingsRate: number;
}

export interface MoneyStoryContent {
  headline: string;
  subline: string;
  healthLabel: 'Strong surplus' | 'Steady progress' | 'Tight margin' | 'Deficit alert';
  context: {
    title: string;
    body: string;
    highlight: string;
  };
  insight: {
    title: string;
    body: string;
    highlight: string;
  };
  action: {
    title: string;
    body: string;
    highlight: string;
  };
}

export interface SavingTip {
  id: string;
  category: string;
  title: string;
  summary: string;
  monthlyImpact: number;
  annualImpact: number;
  actionStep: string;
  priorityLabel: 'High impact' | 'Quick win' | 'Habit builder';
}

export interface DashboardAnalytics {
  recordCount: number;
  studentCount: number;
  monthCount: number;
  totalIncome: number;
  totalExpenses: number;
  totalSavings: number;
  savingsRate: number;
  avgMonthlyIncome: number;
  avgMonthlyExpenses: number;
  avgMonthlySavings: number;
  incomeDeltaLabel: string;
  expenseDeltaLabel: string;
  savingsDeltaLabel: string;
  rateBenchmarkLabel: string;
  categories: CategorySummary[];
  comparisonSeries: ChartComparisonPoint[];
  comparisonMode: 'monthly' | 'student';
  trendSeries: ChartComparisonPoint[];
  topCategory: CategorySummary | null;
  story: MoneyStoryContent;
  tips: SavingTip[];
}
