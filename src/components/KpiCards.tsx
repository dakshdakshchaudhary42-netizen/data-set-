import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { CurrencyCode, DashboardAnalytics } from '../types/finance';
import { formatCurrency, formatPercent } from '../utils/analytics';

interface KpiCardsProps {
  analytics: DashboardAnalytics;
  currency: CurrencyCode;
}

export function KpiCards({ analytics, currency }: KpiCardsProps) {
  const isPositiveSavings = analytics.totalSavings >= 0;
  const rateHealthy = analytics.savingsRate >= 20;
  const rateModerate = analytics.savingsRate >= 0 && analytics.savingsRate < 20;

  const cards = [
    {
      label: 'Total Income',
      value: formatCurrency(analytics.totalIncome, currency),
      detail: analytics.incomeDeltaLabel,
      valueClass: 'text-[#0F172A]',
      noteTone: 'text-[#475569]',
      icon: ArrowUpRight,
      iconTone: 'text-[#0F766E]',
    },
    {
      label: 'Total Expenses',
      value: formatCurrency(analytics.totalExpenses, currency),
      detail: analytics.expenseDeltaLabel,
      valueClass: 'text-[#0F172A]',
      noteTone: 'text-[#475569]',
      icon: ArrowDownRight,
      iconTone: 'text-[#B91C1C]',
    },
    {
      label: 'Net Savings',
      value: formatCurrency(analytics.totalSavings, currency),
      detail: analytics.savingsDeltaLabel,
      valueClass: isPositiveSavings ? 'text-[#0F766E]' : 'text-[#B91C1C]',
      noteTone: isPositiveSavings ? 'text-[#0F766E]' : 'text-[#B91C1C]',
      icon: isPositiveSavings ? ArrowUpRight : ArrowDownRight,
      iconTone: isPositiveSavings ? 'text-[#0F766E]' : 'text-[#B91C1C]',
    },
    {
      label: 'Savings Rate',
      value: formatPercent(analytics.savingsRate),
      detail: analytics.rateBenchmarkLabel,
      valueClass: rateHealthy ? 'text-[#0F766E]' : rateModerate ? 'text-[#B45309]' : 'text-[#B91C1C]',
      noteTone: rateHealthy ? 'text-[#0F766E]' : rateModerate ? 'text-[#92400E]' : 'text-[#B91C1C]',
      icon: rateHealthy ? ArrowUpRight : rateModerate ? Minus : ArrowDownRight,
      iconTone: rateHealthy ? 'text-[#0F766E]' : rateModerate ? 'text-[#B45309]' : 'text-[#B91C1C]',
    },
  ];

  return (
    <section
      aria-label="Key financial metrics"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-white border border-[#E2E6EC] rounded-xl p-5 flex flex-col justify-between transition-colors hover:border-[#CBD5E1]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-[#475569]">{card.label}</p>
              <Icon className={`w-4 h-4 shrink-0 ${card.iconTone}`} aria-hidden="true" />
            </div>
            <p
              className={`mt-3 font-mono text-[28px] lg:text-[30px] leading-tight font-semibold tracking-tight tabular-nums ${card.valueClass}`}
            >
              {card.value}
            </p>
            <p className={`mt-2.5 text-[12.5px] leading-snug ${card.noteTone}`}>
              {card.detail}
            </p>
          </div>
        );
      })}
    </section>
  );
}
