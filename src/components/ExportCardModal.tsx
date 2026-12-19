import { Download, FileImage, FileText, X } from 'lucide-react';
import { useState } from 'react';
import { CurrencyCode, DashboardAnalytics } from '../types/finance';
import { formatCurrency, formatPercent } from '../utils/analytics';
import {
  CardOrientation,
  downloadSummaryCardPDF,
  downloadSummaryCardPNG,
} from '../utils/exportSummaryCard';

interface ExportCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  analytics: DashboardAnalytics;
  selectedStudent: string;
  selectedMonth: string;
  currency: CurrencyCode;
  datasetName: string;
  onExportComplete: (formatLabel: string) => void;
}

export function ExportCardModal({
  isOpen,
  onClose,
  analytics,
  selectedStudent,
  selectedMonth,
  currency,
  datasetName,
  onExportComplete,
}: ExportCardModalProps) {
  const [orientation, setOrientation] = useState<CardOrientation>('portrait');
  const [exporting, setExporting] = useState<'png' | 'pdf' | null>(null);

  if (!isOpen) return null;

  const handleDownload = async (format: 'png' | 'pdf') => {
    setExporting(format);
    try {
      const options = {
        analytics,
        selectedStudent,
        selectedMonth,
        currency,
        datasetName,
        orientation,
      };
      if (format === 'png') {
        await downloadSummaryCardPNG(options);
        onExportComplete('PNG image');
      } else {
        await downloadSummaryCardPDF(options);
        onExportComplete('PDF document');
      }
    } finally {
      setExporting(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] bg-white border border-[#E2E6EC] rounded-2xl shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#EEF2F6]">
          <div>
            <h2 id="export-modal-title" className="text-[19px] font-bold text-[#0F172A]">
              My Money Story Summary Card
            </h2>
            <p className="text-[13px] text-[#64748B]">
              Download a shareable snapshot matching your current filters
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center p-1 bg-[#F1F5F9] rounded-lg">
              <button
                type="button"
                onClick={() => setOrientation('portrait')}
                className={`px-3 py-1.5 text-[12.5px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  orientation === 'portrait'
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Portrait
              </button>
              <button
                type="button"
                onClick={() => setOrientation('landscape')}
                className={`px-3 py-1.5 text-[12.5px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  orientation === 'landscape'
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Landscape
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close export preview"
              className="p-2 text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-[#F1F5F9] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Preview Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#EEF2F6] flex justify-center">
          <div
            className={`w-full bg-[#F6F8FA] border border-[#DCE2E9] rounded-xl overflow-hidden shadow-sm ${
              orientation === 'portrait' ? 'max-w-[540px]' : 'max-w-[780px]'
            }`}
          >
            <div className="h-2 bg-[#0F766E]" />
            <div className="p-6 space-y-5">
              {/* Card Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[#DCE2E9] pb-4">
                <div>
                  <p className="text-[12px] font-semibold text-[#0F766E]">
                    MoneyStory · Personal Finance Coach
                  </p>
                  <h3 className="text-[22px] font-bold text-[#0F172A] mt-1 leading-tight">
                    {analytics.story.headline}
                  </h3>
                  <p className="text-[12.5px] text-[#475569] mt-1">
                    {selectedStudent === 'ALL'
                      ? `All Students (${analytics.studentCount})`
                      : selectedStudent}{' '}
                    ·{' '}
                    {selectedMonth === 'ALL'
                      ? `All Months (${analytics.monthCount})`
                      : selectedMonth}{' '}
                    · {analytics.story.healthLabel}
                  </p>
                </div>
              </div>

              {/* 4 KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: 'Income', value: formatCurrency(analytics.totalIncome, currency), tone: 'text-[#0F172A]' },
                  { label: 'Expenses', value: formatCurrency(analytics.totalExpenses, currency), tone: 'text-[#B91C1C]' },
                  {
                    label: 'Savings',
                    value: formatCurrency(analytics.totalSavings, currency),
                    tone: analytics.totalSavings >= 0 ? 'text-[#0F766E]' : 'text-[#B91C1C]',
                  },
                  { label: 'Savings Rate', value: formatPercent(analytics.savingsRate), tone: 'text-[#0F766E]' },
                ].map((item) => (
                  <div key={item.label} className="bg-white border border-[#E2E6EC] rounded-lg p-3">
                    <p className="text-[11px] font-medium text-[#64748B]">{item.label}</p>
                    <p className={`font-mono text-[16px] font-semibold tabular-nums mt-1 ${item.tone}`}>
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Middle Section */}
              <div
                className={`grid gap-4 ${
                  orientation === 'landscape' ? 'grid-cols-1 md:grid-cols-12' : 'grid-cols-1'
                }`}
              >
                <div
                  className={`bg-white border border-[#E2E6EC] rounded-xl p-4 space-y-3 ${
                    orientation === 'landscape' ? 'md:col-span-7' : ''
                  }`}
                >
                  <p className="text-[14px] font-bold text-[#0F172A]">My Money Story</p>
                  {[analytics.story.context, analytics.story.insight, analytics.story.action].map(
                    (sec, idx) => (
                      <div key={sec.title} className={idx > 0 ? 'pt-2.5 border-t border-[#EEF2F6]' : ''}>
                        <p className="text-[11.5px] font-bold text-[#0F766E]">
                          0{idx + 1}. {sec.title}
                        </p>
                        <p className="text-[12px] text-[#334155] leading-relaxed mt-0.5 line-clamp-3">
                          {sec.body}
                        </p>
                      </div>
                    )
                  )}
                </div>

                <div
                  className={`bg-white border border-[#E2E6EC] rounded-xl p-4 space-y-2.5 ${
                    orientation === 'landscape' ? 'md:col-span-5' : ''
                  }`}
                >
                  <p className="text-[14px] font-bold text-[#0F172A]">Top Categories</p>
                  {analytics.categories.slice(0, 5).map((cat) => (
                    <div key={cat.name} className="space-y-1">
                      <div className="flex justify-between text-[12px]">
                        <span className="text-[#1E293B] font-medium">{cat.name}</span>
                        <span className="font-mono text-[#0F172A] tabular-nums">
                          {formatCurrency(cat.amount, currency)} ({cat.shareOfExpenses.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="h-1.5 bg-[#EEF2F6] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(4, cat.shareOfExpenses)}%`,
                            backgroundColor: cat.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3 Tips Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {analytics.tips.map((tip) => (
                  <div key={tip.id} className="bg-white border border-[#E2E6EC] rounded-lg p-3">
                    <p className="text-[10.5px] font-medium text-[#0F766E]">
                      {tip.priorityLabel} · {tip.category}
                    </p>
                    <p className="text-[12.5px] font-semibold text-[#0F172A] mt-1 leading-snug">
                      {tip.title}
                    </p>
                    <p className="font-mono text-[12px] font-semibold text-[#0F766E] tabular-nums mt-2">
                      +{formatCurrency(tip.monthlyImpact, currency)}/mo
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex justify-between text-[11px] text-[#64748B] pt-1">
                <span className="truncate pr-4">Source: {datasetName}</span>
                <span className="whitespace-nowrap">MoneyStory Summary Card</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#EEF2F6] flex flex-wrap items-center justify-between gap-3 bg-white">
          <p className="text-[12.5px] text-[#64748B]">
            Exported as a crisp high-resolution {orientation} layout
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={exporting !== null}
              onClick={() => void handleDownload('png')}
              className="inline-flex items-center gap-2 px-4 py-2 text-[13.5px] font-semibold text-[#0F766E] border border-[#0F766E]/35 rounded-lg hover:bg-[#F0FDFA] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <FileImage className="w-4 h-4" aria-hidden="true" />
              {exporting === 'png' ? 'Rendering PNG…' : 'Download Image (PNG)'}
            </button>
            <button
              type="button"
              disabled={exporting !== null}
              onClick={() => void handleDownload('pdf')}
              className="inline-flex items-center gap-2 px-4 py-2 text-[13.5px] font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              {exporting === 'pdf' ? (
                <Download className="w-4 h-4" aria-hidden="true" />
              ) : (
                <FileText className="w-4 h-4" aria-hidden="true" />
              )}
              {exporting === 'pdf' ? 'Creating PDF…' : 'Download PDF'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
