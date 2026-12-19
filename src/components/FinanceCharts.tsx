import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CurrencyCode, DashboardAnalytics } from '../types/finance';
import { formatCurrency, formatPercent } from '../utils/analytics';

interface FinanceChartsProps {
  analytics: DashboardAnalytics;
  currency: CurrencyCode;
  activeCategory: string | null;
  onSelectCategory: (name: string | null) => void;
  selectedMonth: string;
}

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
  payload?: {
    label?: string;
    name?: string;
    income?: number;
    expenses?: number;
    savings?: number;
    savingsRate?: number;
    shareOfExpenses?: number;
  };
}

export function FinanceCharts({
  analytics,
  currency,
  activeCategory,
  onSelectCategory,
  selectedMonth,
}: FinanceChartsProps) {
  const pieData = analytics.categories.map((c) => ({
    name: c.name,
    value: c.amount,
    shareOfExpenses: c.shareOfExpenses,
    color: c.color,
  }));

  const focusedCategory = activeCategory
    ? analytics.categories.find((c) => c.name === activeCategory)
    : null;

  return (
    <section id="charts" className="scroll-mt-24 space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* 1. Pie / Donut Chart: Expense Breakdown */}
        <div className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-xl p-5 flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[17px] font-semibold text-[#0F172A]">Expense Breakdown</h2>
              <p className="text-[13px] text-[#64748B] mt-0.5">
                Click a slice to inspect a category below
              </p>
            </div>
            {activeCategory && (
              <button
                type="button"
                onClick={() => onSelectCategory(null)}
                className="text-[12px] font-medium text-[#0F766E] hover:text-[#115E59] whitespace-nowrap shrink-0 cursor-pointer underline underline-offset-4"
              >
                Clear filter
              </button>
            )}
          </div>

          {pieData.length === 0 ? (
            <div className="flex-1 min-h-[260px] flex items-center justify-center text-sm text-[#64748B]">
              No expense entries in this filter selection.
            </div>
          ) : (
            <div className="relative h-[264px] mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={68}
                    outerRadius={104}
                    paddingAngle={1.5}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    onClick={(entry: { name?: string }) => {
                      if (!entry?.name) return;
                      onSelectCategory(activeCategory === entry.name ? null : entry.name);
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    {pieData.map((entry) => {
                      const dimmed = activeCategory !== null && activeCategory !== entry.name;
                      return (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                          fillOpacity={dimmed ? 0.28 : 1}
                        />
                      );
                    })}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const item = payload[0] as CustomTooltipPayloadItem;
                      const val = Number(item.value || 0);
                      const share = Number(item.payload?.shareOfExpenses || 0);
                      return (
                        <div className="bg-white border border-[#CBD5E1] rounded-lg px-3.5 py-2.5 shadow-sm text-[13px]">
                          <p className="font-semibold text-[#0F172A]">{item.name}</p>
                          <p className="font-mono text-[#0F172A] tabular-nums mt-0.5">
                            {formatCurrency(val, currency)}
                          </p>
                          <p className="text-[12px] text-[#64748B] tabular-nums">
                            {formatPercent(share)} of expenses
                          </p>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Center metric inside donut */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                <span className="text-[11.5px] font-medium text-[#64748B] truncate max-w-[118px]">
                  {focusedCategory ? focusedCategory.name : 'Total Spent'}
                </span>
                <span className="font-mono text-[20px] font-semibold text-[#0F172A] tabular-nums mt-0.5">
                  {formatCurrency(
                    focusedCategory ? focusedCategory.amount : analytics.totalExpenses,
                    currency,
                    true
                  )}
                </span>
                {focusedCategory && (
                  <span className="text-[11.5px] font-mono text-[#0F766E] tabular-nums">
                    {formatPercent(focusedCategory.shareOfExpenses)}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Compact Legend */}
          {pieData.length > 0 && (
            <div className="mt-3 pt-3 border-t border-[#EEF2F6] grid grid-cols-2 gap-x-4 gap-y-2">
              {analytics.categories.slice(0, 6).map((cat) => {
                const isSelected = activeCategory === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => onSelectCategory(isSelected ? null : cat.name)}
                    className={`flex items-center justify-between gap-2 text-left text-[12.5px] rounded py-0.5 px-1 -mx-1 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#F1F5F9] font-semibold text-[#0F172A]' : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: cat.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="font-mono text-[12px] text-[#0F172A] tabular-nums shrink-0">
                      {cat.shareOfExpenses.toFixed(0)}%
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 2. Bar Chart: Income vs. Expenses */}
        <div className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-xl p-5 flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[17px] font-semibold text-[#0F172A]">Income vs. Expenses</h2>
              <p className="text-[13px] text-[#64748B] mt-0.5">
                {analytics.comparisonMode === 'student'
                  ? `Side-by-side comparison across students in ${selectedMonth}`
                  : 'Monthly inflow compared against total spending'}
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12.5px] text-[#475569]">
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0F766E]" aria-hidden="true" />
                Income
              </span>
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#D97706]" aria-hidden="true" />
                Expenses
              </span>
            </div>
          </div>

          <div className="flex-1 min-h-[300px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.comparisonSeries}
                margin={{ top: 10, right: 8, left: 0, bottom: 4 }}
                barGap={6}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF2" vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={{ stroke: '#E2E6EC' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v: number) => formatCurrency(v, currency, true)}
                  tick={{ fill: '#64748B', fontSize: 11.5 }}
                  axisLine={false}
                  tickLine={false}
                  width={62}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9', fillOpacity: 0.7 }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = (payload[0] as CustomTooltipPayloadItem).payload;
                    if (!d) return null;
                    return (
                      <div className="bg-white border border-[#CBD5E1] rounded-lg px-3.5 py-2.5 shadow-sm text-[13px] min-w-[180px]">
                        <p className="font-semibold text-[#0F172A] mb-1.5">{d.label}</p>
                        <div className="space-y-1 tabular-nums">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-[#475569]">Income</span>
                            <span className="font-mono font-medium text-[#0F766E]">
                              {formatCurrency(d.income || 0, currency)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-[#475569]">Expenses</span>
                            <span className="font-mono font-medium text-[#B45309]">
                              {formatCurrency(d.expenses || 0, currency)}
                            </span>
                          </div>
                          <div className="pt-1 mt-1 border-t border-[#EEF2F6] flex items-center justify-between gap-4">
                            <span className="text-[#0F172A] font-medium">Net Savings</span>
                            <span
                              className={`font-mono font-semibold ${
                                (d.savings || 0) >= 0 ? 'text-[#0F766E]' : 'text-[#B91C1C]'
                              }`}
                            >
                              {formatCurrency(d.savings || 0, currency)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#0F766E"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="#D97706"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Line Chart: Monthly Savings Trend */}
      <div className="bg-white border border-[#E2E6EC] rounded-xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-semibold text-[#0F172A]">Monthly Savings Trend</h2>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              {selectedMonth === 'ALL'
                ? 'Net cash kept each month (Income minus Expenses)'
                : `Full timeline trajectory for context around ${selectedMonth}`}
            </p>
          </div>
          <div className="text-[12.5px] text-[#475569] font-mono tabular-nums">
            Zero baseline indicates break-even
          </div>
        </div>

        <div className="h-[260px] mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={analytics.trendSeries} margin={{ top: 14, right: 20, left: 4, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF2" vertical={false} />
              <XAxis
                dataKey="shortLabel"
                tick={{ fill: '#475569', fontSize: 12 }}
                axisLine={{ stroke: '#E2E6EC' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v: number) => formatCurrency(v, currency, true)}
                tick={{ fill: '#64748B', fontSize: 11.5 }}
                axisLine={false}
                tickLine={false}
                width={64}
              />
              <ReferenceLine y={0} stroke="#94A3B8" strokeDasharray="4 4" />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = (payload[0] as CustomTooltipPayloadItem).payload;
                  if (!d) return null;
                  const isNeg = (d.savings || 0) < 0;
                  return (
                    <div className="bg-white border border-[#CBD5E1] rounded-lg px-3.5 py-2.5 shadow-sm text-[13px] min-w-[190px]">
                      <p className="font-semibold text-[#0F172A] mb-1.5">{d.label}</p>
                      <div className="space-y-1 tabular-nums">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-[#475569]">Net Savings</span>
                          <span
                            className={`font-mono font-semibold ${
                              isNeg ? 'text-[#B91C1C]' : 'text-[#0F766E]'
                            }`}
                          >
                            {formatCurrency(d.savings || 0, currency)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-[#475569]">Savings Rate</span>
                          <span className="font-mono text-[#0F172A]">
                            {formatPercent(d.savingsRate || 0)}
                          </span>
                        </div>
                        <div className="pt-1 mt-1 border-t border-[#EEF2F6] text-[12px] text-[#64748B] flex justify-between gap-3">
                          <span>In: {formatCurrency(d.income || 0, currency)}</span>
                          <span>Out: {formatCurrency(d.expenses || 0, currency)}</span>
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
              <Line
                type="monotone"
                dataKey="savings"
                name="Net Savings"
                stroke="#0F766E"
                strokeWidth={2.5}
                dot={(props: { cx?: number; cy?: number; payload?: { label?: string; savings?: number }; index?: number }) => {
                  const { cx, cy, payload, index } = props;
                  if (cx == null || cy == null) return <g key={index} />;
                  const isActiveMonth = selectedMonth !== 'ALL' && payload?.label === selectedMonth;
                  const isNeg = (payload?.savings ?? 0) < 0;
                  return (
                    <circle
                      key={index}
                      cx={cx}
                      cy={cy}
                      r={isActiveMonth ? 7 : 4.5}
                      fill={isNeg ? '#B91C1C' : '#0F766E'}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    />
                  );
                }}
                activeDot={{ r: 6.5, fill: '#0F766E', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
