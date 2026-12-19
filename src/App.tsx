import { CheckCircle2, FileDown, RotateCcw, Upload, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ExportCardModal } from './components/ExportCardModal';
import { FinanceCharts } from './components/FinanceCharts';
import { KpiCards } from './components/KpiCards';
import { LedgerTable } from './components/LedgerTable';
import { StoryAndAnalysis } from './components/StoryAndAnalysis';
import { UploadModal } from './components/UploadModal';
import { createSampleDataset } from './data/sampleDataset';
import { CURRENCIES, CurrencyCode, DatasetMeta, FinanceRecord } from './types/finance';
import { computeAnalytics } from './utils/analytics';
import { ParseResult } from './utils/excelParser';

const STORAGE_KEY = 'moneystory_dataset_v1';

interface StoredDataset {
  records: FinanceRecord[];
  meta: DatasetMeta;
}

function loadInitialDataset(): StoredDataset {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredDataset;
      if (parsed?.records?.length && parsed?.meta?.name) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read issues and fall back to built-in sample
  }
  return createSampleDataset();
}

export default function App() {
  const [dataset, setDataset] = useState<StoredDataset>(() => loadInitialDataset());
  const [selectedStudent, setSelectedStudent] = useState<string>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [currency, setCurrency] = useState<CurrencyCode>(
    () => dataset.meta.detectedCurrency || 'USD'
  );
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const filteredRecords = useMemo(() => {
    return dataset.records.filter((r) => {
      if (selectedStudent !== 'ALL' && r.student !== selectedStudent) return false;
      if (selectedMonth !== 'ALL' && r.month !== selectedMonth) return false;
      return true;
    });
  }, [dataset.records, selectedStudent, selectedMonth]);

  const analytics = useMemo(
    () =>
      computeAnalytics(
        filteredRecords,
        dataset.records,
        selectedStudent,
        selectedMonth,
        currency
      ),
    [filteredRecords, dataset.records, selectedStudent, selectedMonth, currency]
  );

  const handleImportSuccess = (result: ParseResult) => {
    const next: StoredDataset = { records: result.records, meta: result.meta };
    setDataset(next);
    setSelectedStudent('ALL');
    setSelectedMonth('ALL');
    setActiveCategory(null);
    if (result.meta.detectedCurrency) {
      setCurrency(result.meta.detectedCurrency);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota exceeded
    }
    setToast(
      `Loaded ${result.meta.name} (${result.records.length} records, ${result.meta.students.length} student${result.meta.students.length === 1 ? '' : 's'})`
    );
  };

  const handleRestoreSample = () => {
    const sample = createSampleDataset();
    setDataset(sample);
    setSelectedStudent('ALL');
    setSelectedMonth('ALL');
    setActiveCategory(null);
    setCurrency('USD');
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    setToast('Restored the built-in 6-student sample dataset.');
  };

  const hasFilters = selectedStudent !== 'ALL' || selectedMonth !== 'ALL' || activeCategory !== null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] text-[#0F172A]">
      {/* Top Bar Contract: exactly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E2E6EC]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#overview"
            className="font-display text-[20px] font-extrabold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            MoneyStory
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-[14px] font-medium text-[#475569]"
          >
            <a
              href="#overview"
              className="hover:text-[#0F172A] hover:underline underline-offset-8 decoration-[#0F766E] decoration-2 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#charts"
              className="hover:text-[#0F172A] hover:underline underline-offset-8 decoration-[#0F766E] decoration-2 transition-colors whitespace-nowrap shrink-0"
            >
              Charts
            </a>
            <a
              href="#story"
              className="hover:text-[#0F172A] hover:underline underline-offset-8 decoration-[#0F766E] decoration-2 transition-colors whitespace-nowrap shrink-0"
            >
              Money Story
            </a>
            <a
              href="#breakdown"
              className="hover:text-[#0F172A] hover:underline underline-offset-8 decoration-[#0F766E] decoration-2 transition-colors whitespace-nowrap shrink-0"
            >
              Records
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-[13.5px] font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              Export Card
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="overview" className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Page Heading & Filter Toolbar */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 border-b border-[#E2E6EC]">
          <div className="space-y-1.5">
            <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-[#0F172A] leading-tight">
              Personal Finance Coach
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-[#64748B]">
              <span className="font-medium text-[#334155]">{dataset.meta.name}</span>
              <span aria-hidden="true">·</span>
              <span>
                {dataset.meta.students.length} student{dataset.meta.students.length === 1 ? '' : 's'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {dataset.meta.months.length} month{dataset.meta.months.length === 1 ? '' : 's'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {dataset.meta.recordCount} records
              </span>
            </div>
            {dataset.meta.isSample && (
              <p className="text-[12.5px] text-[#64748B]">
                Exploring sample student data — upload your Excel or CSV file to analyze your own numbers.
              </p>
            )}
          </div>

          {/* Interactive Filters & Upload */}
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 min-w-[155px] flex-1 sm:flex-none">
              <span className="text-[12px] font-medium text-[#475569]">Student</span>
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="h-10 px-3 text-[13.5px] font-medium bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:border-[#0F766E] focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Students</option>
                {dataset.meta.students.map((student) => (
                  <option key={student} value={student}>
                    {student}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 min-w-[140px] flex-1 sm:flex-none">
              <span className="text-[12px] font-medium text-[#475569]">Month</span>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="h-10 px-3 text-[13.5px] font-medium bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:border-[#0F766E] focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Months</option>
                {dataset.meta.months.map((m) => (
                  <option key={m.key} value={m.label}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 w-[108px]">
              <span className="text-[12px] font-medium text-[#475569]">Currency</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="h-10 px-2.5 text-[13.5px] font-medium bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:border-[#0F766E] focus:outline-none cursor-pointer"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="h-10 inline-flex items-center justify-center gap-2 px-4 text-[13.5px] font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] hover:border-[#0F766E] hover:text-[#0F766E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              Upload Excel / CSV
            </button>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedStudent('ALL');
                  setSelectedMonth('ALL');
                  setActiveCategory(null);
                }}
                className="h-10 inline-flex items-center gap-1.5 px-3 text-[13px] font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </section>

        {/* Empty state if Student + Month has no records */}
        {filteredRecords.length === 0 ? (
          <div className="bg-white border border-[#E2E6EC] rounded-xl py-16 px-6 text-center">
            <h2 className="text-[19px] font-semibold text-[#0F172A]">
              No records for this combination
            </h2>
            <p className="text-[14px] text-[#64748B] mt-2 max-w-md mx-auto">
              There are no spreadsheet rows matching {selectedStudent} in {selectedMonth}. Reset the filters or upload an updated dataset.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedStudent('ALL');
                setSelectedMonth('ALL');
              }}
              className="mt-5 px-4 py-2 text-[13.5px] font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg cursor-pointer"
            >
              Show All Records
            </button>
          </div>
        ) : (
          <>
            {/* 4 KPI Cards */}
            <KpiCards analytics={analytics} currency={currency} />

            {/* 3 Interactive Charts */}
            <FinanceCharts
              analytics={analytics}
              currency={currency}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              selectedMonth={selectedMonth}
            />

            {/* Spending Analysis, Money Story (Context/Insight/Action) & 3 Tips */}
            <StoryAndAnalysis
              analytics={analytics}
              currency={currency}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              onOpenExport={() => setExportOpen(true)}
            />

            {/* Sortable Records Ledger */}
            <LedgerTable
              records={filteredRecords}
              currency={currency}
              activeCategory={activeCategory}
              onSelectStudent={(student) => setSelectedStudent(student)}
            />
          </>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mt-10 border-t border-[#E2E6EC] bg-white">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#64748B]">
          <span>MoneyStory · Personal Finance Coach</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              Upload Dataset
            </button>
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              Download Summary Card
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <UploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        currentMeta={dataset.meta}
        onImportSuccess={handleImportSuccess}
        onRestoreSample={handleRestoreSample}
      />

      <ExportCardModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        analytics={analytics}
        selectedStudent={selectedStudent}
        selectedMonth={selectedMonth}
        currency={currency}
        datasetName={dataset.meta.name}
        onExportComplete={(fmt) => setToast(`Downloaded My Money Story as ${fmt}.`)}
      />

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-[#0F172A] text-white px-4 py-3 rounded-xl shadow-lg text-[13.5px] max-w-md"
        >
          <CheckCircle2 className="w-4 h-4 text-[#2DD4BF] shrink-0" aria-hidden="true" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-2 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
