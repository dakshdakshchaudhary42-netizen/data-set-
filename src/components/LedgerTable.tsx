import { ArrowDown, ArrowUp, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CurrencyCode, FinanceRecord } from '../types/finance';
import { formatCurrency, formatPercent } from '../utils/analytics';

interface LedgerTableProps {
  records: FinanceRecord[];
  currency: CurrencyCode;
  activeCategory: string | null;
  onSelectStudent: (student: string) => void;
}

type SortKey = 'student' | 'monthKey' | 'income' | 'totalExpenses' | 'savings' | 'rate';

export function LedgerTable({
  records,
  currency,
  activeCategory,
  onSelectStudent,
}: LedgerTableProps) {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('monthKey');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'student' || key === 'monthKey' ? 'asc' : 'desc');
    }
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? records.filter(
          (r) =>
            r.student.toLowerCase().includes(q) ||
            r.month.toLowerCase().includes(q) ||
            Object.keys(r.expenses).some((c) => c.toLowerCase().includes(q))
        )
      : records;

    return [...filtered].sort((a, b) => {
      let diff = 0;
      if (sortKey === 'student') diff = a.student.localeCompare(b.student);
      else if (sortKey === 'monthKey') diff = a.monthKey.localeCompare(b.monthKey);
      else if (sortKey === 'income') diff = a.income - b.income;
      else if (sortKey === 'totalExpenses') diff = a.totalExpenses - b.totalExpenses;
      else if (sortKey === 'savings') diff = a.savings - b.savings;
      else if (sortKey === 'rate') {
        const ra = a.income > 0 ? a.savings / a.income : 0;
        const rb = b.income > 0 ? b.savings / b.income : 0;
        diff = ra - rb;
      }
      return sortDir === 'asc' ? diff : -diff;
    });
  }, [records, query, sortKey, sortDir]);

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return null;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 inline-block ml-1" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 inline-block ml-1" aria-hidden="true" />
    );
  };

  return (
    <section
      id="breakdown"
      className="scroll-mt-24 bg-white border border-[#E2E6EC] rounded-xl overflow-hidden"
    >
      <div className="p-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#EEF2F6]">
        <div>
          <h2 className="text-[17px] font-semibold text-[#0F172A]">Filtered Financial Records</h2>
          <p className="text-[13px] text-[#64748B] mt-0.5">
            {rows.length} of {records.length} record{records.length === 1 ? '' : 's'} shown
            {activeCategory ? ` · Showing ${activeCategory} column` : ' · Click a student name to focus'}
          </p>
        </div>

        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Search records</span>
          <Search
            className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by student or month..."
            className="w-full h-9 pl-9 pr-3 text-[13.5px] bg-[#F8FAFC] border border-[#DCE2E9] rounded-lg text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#0F766E] focus:outline-none"
          />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E6EC] text-[12.5px] font-semibold text-[#475569]">
              <th className="py-2.5 px-5">
                <button
                  type="button"
                  onClick={() => toggleSort('student')}
                  className="hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
                >
                  Student{renderSortIcon('student')}
                </button>
              </th>
              <th className="py-2.5 px-4">
                <button
                  type="button"
                  onClick={() => toggleSort('monthKey')}
                  className="hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
                >
                  Month{renderSortIcon('monthKey')}
                </button>
              </th>
              <th className="py-2.5 px-4 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('income')}
                  className="hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
                >
                  Income{renderSortIcon('income')}
                </button>
              </th>
              <th className="py-2.5 px-4 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('totalExpenses')}
                  className="hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
                >
                  Expenses{renderSortIcon('totalExpenses')}
                </button>
              </th>
              {activeCategory && (
                <th className="py-2.5 px-4 text-right whitespace-nowrap text-[#0F766E]">
                  {activeCategory}
                </th>
              )}
              <th className="py-2.5 px-4 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('savings')}
                  className="hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
                >
                  Savings{renderSortIcon('savings')}
                </button>
              </th>
              <th className="py-2.5 px-4 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('rate')}
                  className="hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
                >
                  Savings Rate{renderSortIcon('rate')}
                </button>
              </th>
              <th className="py-2.5 px-5 text-right whitespace-nowrap">Top Category</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2F6] text-[13.5px]">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={activeCategory ? 8 : 7}
                  className="py-10 px-5 text-center text-[#64748B]"
                >
                  No records match "{query}".
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const rate = row.income > 0 ? (row.savings / row.income) * 100 : 0;
                const topEntry = Object.entries(row.expenses).sort((a, b) => b[1] - a[1])[0];
                const isNeg = row.savings < 0;
                return (
                  <tr key={row.id} className="hover:bg-[#F8FAFC] transition-colors h-[42px]">
                    <td className="py-2.5 px-5 font-medium text-[#0F172A]">
                      <button
                        type="button"
                        onClick={() => onSelectStudent(row.student)}
                        className="hover:text-[#0F766E] hover:underline underline-offset-4 cursor-pointer text-left"
                      >
                        {row.student}
                      </button>
                    </td>
                    <td className="py-2.5 px-4 text-[#475569] whitespace-nowrap">{row.month}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#0F172A]">
                      {formatCurrency(row.income, currency)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#475569]">
                      {formatCurrency(row.totalExpenses, currency)}
                    </td>
                    {activeCategory && (
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#0F766E] font-medium">
                        {formatCurrency(row.expenses[activeCategory] || 0, currency)}
                      </td>
                    )}
                    <td
                      className={`py-2.5 px-4 text-right font-mono tabular-nums font-medium ${
                        isNeg ? 'text-[#B91C1C]' : 'text-[#0F766E]'
                      }`}
                    >
                      {formatCurrency(row.savings, currency)}
                    </td>
                    <td
                      className={`py-2.5 px-4 text-right font-mono tabular-nums ${
                        rate >= 20 ? 'text-[#0F766E]' : rate >= 0 ? 'text-[#B45309]' : 'text-[#B91C1C]'
                      }`}
                    >
                      {formatPercent(rate)}
                    </td>
                    <td className="py-2.5 px-5 text-right text-[#475569] whitespace-nowrap">
                      {topEntry ? `${topEntry[0]} (${formatCurrency(topEntry[1], currency)})` : '—'}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
