import { Download, FileSpreadsheet, RotateCcw, Upload, X } from 'lucide-react';
import { DragEvent, useRef, useState } from 'react';
import { DatasetMeta } from '../types/finance';
import { downloadSampleExcel, ParseResult, parseFinanceFile } from '../utils/excelParser';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMeta: DatasetMeta;
  onImportSuccess: (result: ParseResult) => void;
  onRestoreSample: () => void;
}

export function UploadModal({
  isOpen,
  onClose,
  currentMeta,
  onImportSuccess,
  onRestoreSample,
}: UploadModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.xlsx') && !lower.endsWith('.xls') && !lower.endsWith('.csv')) {
      setError('Please upload an Excel workbook (.xlsx, .xls) or CSV file (.csv).');
      return;
    }
    setLoading(true);
    try {
      const result = await parseFinanceFile(file);
      onImportSuccess(result);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not read that spreadsheet. Check column headers and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white border border-[#E2E6EC] rounded-2xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-6 border-b border-[#EEF2F6]">
          <div>
            <h2 id="upload-modal-title" className="text-[20px] font-bold text-[#0F172A]">
              Upload Finance Dataset
            </h2>
            <p className="text-[13.5px] text-[#64748B] mt-1">
              Import your own Excel (.xlsx, .xls) or CSV spreadsheet directly in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upload dialog"
            className="p-2 -mr-2 -mt-1 text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
              dragging
                ? 'border-[#0F766E] bg-[#F0FDFA]'
                : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#0F766E]/60'
            }`}
          >
            <FileSpreadsheet className="w-9 h-9 text-[#0F766E] mx-auto" aria-hidden="true" />
            <p className="mt-3 text-[15px] font-semibold text-[#0F172A]">
              {loading ? 'Reading spreadsheet…' : 'Drag and drop your Excel or CSV file here'}
            </p>
            <p className="mt-1 text-[13px] text-[#64748B]">
              Processed locally on your device — your file is never uploaded to a server.
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={() => inputRef.current?.click()}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 text-[13.5px] font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              Choose File
            </button>
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="sr-only"
              onChange={(e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>

          {error && (
            <div className="text-[13px] text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          {/* Supported layouts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
            <div className="border border-[#E2E6EC] rounded-lg p-3.5">
              <p className="font-semibold text-[#0F172A]">Wide Spreadsheet Format</p>
              <p className="text-[#64748B] mt-1 leading-relaxed">
                Columns for <span className="font-mono text-[#0F172A]">Student</span>,{' '}
                <span className="font-mono text-[#0F172A]">Month</span>,{' '}
                <span className="font-mono text-[#0F172A]">Income</span>, and category columns like{' '}
                <span className="font-mono text-[#0F172A]">Housing</span>,{' '}
                <span className="font-mono text-[#0F172A]">Food</span>,{' '}
                <span className="font-mono text-[#0F172A]">Transport</span>.
              </p>
            </div>
            <div className="border border-[#E2E6EC] rounded-lg p-3.5">
              <p className="font-semibold text-[#0F172A]">Transaction Log Format</p>
              <p className="text-[#64748B] mt-1 leading-relaxed">
                Columns for <span className="font-mono text-[#0F172A]">Student</span>,{' '}
                <span className="font-mono text-[#0F172A]">Date/Month</span>,{' '}
                <span className="font-mono text-[#0F172A]">Type</span> (Income/Expense),{' '}
                <span className="font-mono text-[#0F172A]">Category</span>, and{' '}
                <span className="font-mono text-[#0F172A]">Amount</span>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EEF2F6]">
            <button
              type="button"
              onClick={downloadSampleExcel}
              className="inline-flex items-center gap-2 text-[13px] font-medium text-[#0F766E] hover:text-[#115E59] cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download sample Excel (.xlsx)
            </button>

            {!currentMeta.isSample && (
              <button
                type="button"
                onClick={() => {
                  onRestoreSample();
                  onClose();
                }}
                className="inline-flex items-center gap-2 text-[13px] font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Restore sample dataset
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
