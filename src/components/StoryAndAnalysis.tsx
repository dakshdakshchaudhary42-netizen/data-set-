import { CheckCircle2, FileDown } from 'lucide-react';
import { CurrencyCode, DashboardAnalytics } from '../types/finance';
import { formatCurrency, formatPercent } from '../utils/analytics';

interface StoryAndAnalysisProps {
  analytics: DashboardAnalytics;
  currency: CurrencyCode;
  activeCategory: string | null;
  onSelectCategory: (name: string | null) => void;
  onOpenExport: () => void;
}

export function StoryAndAnalysis({
  analytics,
  currency,
  activeCategory,
  onSelectCategory,
  onOpenExport,
}: StoryAndAnalysisProps) {
  const healthTone =
    analytics.story.healthLabel === 'Strong surplus'
      ? 'text-[#0F766E]'
      : analytics.story.healthLabel === 'Steady progress'
        ? 'text-[#0F766E]'
        : analytics.story.healthLabel === 'Tight margin'
          ? 'text-[#B45309]'
          : 'text-[#B91C1C]';

  return (
    <section id="story" className="scroll-mt-24 space-y-6">
      {/* Split: Spending Analysis (5 cols) + Personalized Money Story (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Spending Analysis */}
        <div className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-xl p-5 flex flex-col">
          <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#EEF2F6]">
            <div>
              <h2 className="text-[17px] font-semibold text-[#0F172A]">Spending Analysis</h2>
              <p className="text-[13px] text-[#64748B] mt-0.5">
                Ranked share of expenses and income
              </p>
            </div>
            <span className="font-mono text-[12px] text-[#64748B] tabular-nums whitespace-nowrap pt-0.5">
              {analytics.categories.length} categories
            </span>
          </div>

          {analytics.categories.length === 0 ? (
            <div className="flex-1 py-12 text-center text-sm text-[#64748B]">
              No category breakdown available for this selection.
            </div>
          ) : (
            <div className="divide-y divide-[#F1F5F9] flex-1">
              {analytics.categories.map((cat) => {
                const isSelected = activeCategory === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => onSelectCategory(isSelected ? null : cat.name)}
                    className={`w-full text-left py-3 px-2 -mx-2 rounded-lg transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#F0FDFA]' : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-[14px] font-medium text-[#0F172A]">{cat.name}</span>
                        <span className="text-[12px] text-[#64748B] ml-2">
                          {cat.isDiscretionary ? 'Flexible' : 'Fixed'}
                          {cat.peakLabel ? ` · Peak: ${cat.peakLabel}` : ''}
                        </span>
                      </div>
                      <span className="font-mono text-[13.5px] font-semibold text-[#0F172A] tabular-nums shrink-0">
                        {formatCurrency(cat.amount, currency)}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex-1 h-2 rounded-full bg-[#EEF2F6] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(2, cat.shareOfExpenses)}%`,
                            backgroundColor: cat.color,
                          }}
                        />
                      </div>
                      <span className="font-mono text-[11.5px] text-[#475569] tabular-nums w-[108px] text-right shrink-0">
                        {formatPercent(cat.shareOfExpenses)} exp · {formatPercent(cat.shareOfIncome)} inc
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Personalized Money Story (Context, Insight, Action) */}
        <div className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EEF2F6]">
              <div>
                <p className="text-[12.5px] font-medium text-[#475569]">
                  Money Story · <span className={healthTone}>{analytics.story.healthLabel}</span>
                </p>
                <h2 className="text-[22px] font-bold text-[#0F172A] mt-1 tracking-tight">
                  {analytics.story.headline}
                </h2>
                <p className="text-[14px] text-[#475569] mt-1 max-w-2xl leading-relaxed">
                  {analytics.story.subline}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenExport}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-[13px] font-medium text-[#0F766E] border border-[#0F766E]/30 rounded-lg hover:bg-[#F0FDFA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileDown className="w-4 h-4" aria-hidden="true" />
                Save Story Card
              </button>
            </div>

            <div className="divide-y divide-[#EEF2F6] mt-2">
              {[
                { num: '01', data: analytics.story.context },
                { num: '02', data: analytics.story.insight },
                { num: '03', data: analytics.story.action },
              ].map((block) => (
                <article key={block.num} className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-5">
                  <div className="sm:col-span-3">
                    <h3 className="text-[15px] font-semibold text-[#0F172A]">
                      {block.num}. {block.data.title}
                    </h3>
                    <p className="text-[12px] font-mono text-[#0F766E] mt-1 tabular-nums leading-snug">
                      {block.data.highlight}
                    </p>
                  </div>
                  <p className="sm:col-span-9 text-[14.5px] text-[#334155] leading-relaxed">
                    {block.data.body}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <p className="pt-4 border-t border-[#EEF2F6] text-[12.5px] text-[#64748B]">
            Generated directly from the {analytics.recordCount} filtered spreadsheet record{analytics.recordCount === 1 ? '' : 's'} — switch Student or Month above to regenerate instantly.
          </p>
        </div>
      </div>

      {/* Three Tailored Actionable Tips */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5">
          <div>
            <h2 className="text-[19px] font-bold text-[#0F172A] tracking-tight">
              Three Tailored Saving Tips
            </h2>
            <p className="text-[13.5px] text-[#64748B]">
              Concrete adjustments sized to the active student and month filter
            </p>
          </div>
          <p className="text-[13px] font-mono font-medium text-[#0F766E] tabular-nums">
            Combined potential: +{formatCurrency(analytics.tips.reduce((s, t) => s + t.monthlyImpact, 0), currency)}/mo
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {analytics.tips.map((tip, index) => (
            <div
              key={tip.id}
              className="bg-white border border-[#E2E6EC] rounded-xl p-5 flex flex-col justify-between transition-colors hover:border-[#CBD5E1]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[12.5px] text-[#475569]">
                  <span>
                    0{index + 1} · {tip.category}
                  </span>
                  <span className="font-medium text-[#0F766E]">{tip.priorityLabel}</span>
                </div>
                <h3 className="text-[16.5px] font-semibold text-[#0F172A] mt-2.5 leading-snug">
                  {tip.title}
                </h3>
                <p className="text-[13.5px] text-[#475569] leading-relaxed mt-2">
                  {tip.summary}
                </p>
              </div>

              <div className="mt-4 pt-3.5 border-t border-[#EEF2F6] space-y-2.5">
                <p className="text-[13px] text-[#334155] flex items-start gap-2 leading-snug">
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{tip.actionStep}</span>
                </p>
                <div className="flex items-baseline justify-between gap-2 font-mono tabular-nums pt-1">
                  <span className="text-[15px] font-semibold text-[#0F766E]">
                    +{formatCurrency(tip.monthlyImpact, currency)}/mo
                  </span>
                  <span className="text-[12px] text-[#64748B]">
                    +{formatCurrency(tip.annualImpact, currency)} / year
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
