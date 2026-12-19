import * as XLSX from 'xlsx';
import { CurrencyCode, DatasetMeta, FinanceRecord } from '../types/finance';

const MONTH_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function normalizeHeader(h: string): string {
  return String(h || '')
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, ' ');
}

function titleCase(str: string): string {
  return str
    .trim()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function detectCurrencyInString(val: unknown): CurrencyCode | undefined {
  if (typeof val !== 'string') return undefined;
  if (val.includes('₹') || /\binr\b/i.test(val)) return 'INR';
  if (val.includes('€') || /\beur\b/i.test(val)) return 'EUR';
  if (val.includes('£') || /\bgbp\b/i.test(val)) return 'GBP';
  if (val.includes('$') || /\busd\b/i.test(val)) return 'USD';
  return undefined;
}

function parseNumeric(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw !== 'string') return 0;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '-' || trimmed === '—') return 0;
  const isParenNegative = /^\(.*\)$/.test(trimmed);
  const cleaned = trimmed.replace(/[^0-9.-]/g, '');
  const num = Number.parseFloat(cleaned);
  if (!Number.isFinite(num)) return 0;
  return isParenNegative ? -Math.abs(num) : num;
}

function parseMonthInfo(raw: unknown): { label: string; key: string } {
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    const y = raw.getFullYear();
    const m = raw.getMonth() + 1;
    return {
      label: `${SHORT_MONTHS[m - 1]} ${y}`,
      key: `${y}-${String(m).padStart(2, '0')}`,
    };
  }

  if (typeof raw === 'number' && raw > 25000 && raw < 70000) {
    // Excel serial date
    const parsed = XLSX.SSF.parse_date_code(raw);
    if (parsed && parsed.y && parsed.m) {
      return {
        label: `${SHORT_MONTHS[parsed.m - 1]} ${parsed.y}`,
        key: `${parsed.y}-${String(parsed.m).padStart(2, '0')}`,
      };
    }
  }

  const str = String(raw || '').trim();
  if (!str) {
    return { label: 'Unknown', key: '9999-99' };
  }

  // ISO YYYY-MM or YYYY-MM-DD
  const isoMatch = str.match(/^(\d{4})[-/](\d{1,2})(?:[-/]\d{1,2})?/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]);
    if (m >= 1 && m <= 12) {
      return {
        label: `${SHORT_MONTHS[m - 1]} ${y}`,
        key: `${y}-${String(m).padStart(2, '0')}`,
      };
    }
  }

  // Month name with optional year (e.g. "Jan 2026", "March", "2026 Jan", "Aug-26")
  const tokens = str.toLowerCase().replace(/[,/-]+/g, ' ').split(/\s+/);
  let monthNum: number | undefined;
  let yearNum: number | undefined;

  for (const t of tokens) {
    if (MONTH_MAP[t]) monthNum = MONTH_MAP[t];
    else if (/^20\d{2}$/.test(t) || /^19\d{2}$/.test(t)) yearNum = Number(t);
    else if (/^\d{2}$/.test(t) && monthNum) yearNum = 2000 + Number(t);
  }

  if (monthNum) {
    const y = yearNum ?? 2026;
    return {
      label: yearNum ? `${SHORT_MONTHS[monthNum - 1]} ${y}` : SHORT_MONTHS[monthNum - 1],
      key: `${y}-${String(monthNum).padStart(2, '0')}`,
    };
  }

  // Fallback JS Date parsing
  const dt = new Date(str);
  if (!Number.isNaN(dt.getTime())) {
    const y = dt.getFullYear();
    const m = dt.getMonth() + 1;
    return {
      label: `${SHORT_MONTHS[m - 1]} ${y}`,
      key: `${y}-${String(m).padStart(2, '0')}`,
    };
  }

  return { label: titleCase(str), key: str.toLowerCase() };
}

function findHeader(headers: string[], candidates: string[]): string | undefined {
  const normalized = headers.map((h) => ({ raw: h, norm: normalizeHeader(h) }));
  for (const cand of candidates) {
    const exact = normalized.find((h) => h.norm === cand);
    if (exact) return exact.raw;
  }
  for (const cand of candidates) {
    const partial = normalized.find((h) => h.norm.includes(cand));
    if (partial) return partial.raw;
  }
  return undefined;
}

const IGNORED_META_COLUMNS = new Set([
  'id',
  'student id',
  'row',
  'index',
  'notes',
  'note',
  'comments',
  'description',
  'email',
  'major',
  'department',
  'grade',
  'year',
  'currency',
  'total',
  'total expense',
  'total expenses',
  'expenses',
  'total spending',
  'spending',
  'savings',
  'net savings',
  'saving',
  'savings rate',
  'saving rate',
  'balance',
  'surplus',
  'deficit',
  'income',
  'monthly income',
  'total income',
  'allowance',
  'stipend',
  'salary',
  'earnings',
  'student',
  'student name',
  'name',
  'person',
  'user',
  'learner',
  'month',
  'month year',
  'date',
  'period',
  'time',
]);

export interface ParseResult {
  records: FinanceRecord[];
  meta: DatasetMeta;
  sheetName: string;
}

export async function parseFinanceFile(file: File): Promise<ParseResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });

  if (!workbook.SheetNames.length) {
    throw new Error('The uploaded file contains no worksheets.');
  }

  // Pick the first non-empty worksheet with data rows
  let chosenSheet = workbook.SheetNames[0];
  let rawRows: Record<string, unknown>[] = [];
  for (const name of workbook.SheetNames) {
    const sheet = workbook.Sheets[name];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
    if (rows.length > 0) {
      chosenSheet = name;
      rawRows = rows;
      break;
    }
  }

  if (!rawRows.length) {
    throw new Error('No data rows were found in the uploaded spreadsheet.');
  }

  const headers = Object.keys(rawRows[0]).filter((h) => h && !h.startsWith('__EMPTY'));
  if (headers.length < 2) {
    throw new Error('Expected at least two columns (for example: Student, Month, Income, and Expense categories).');
  }

  const studentCol = findHeader(headers, ['student name', 'student', 'name', 'person', 'user', 'learner']);
  const monthCol = findHeader(headers, ['month year', 'month', 'date', 'period', 'time']);
  const typeCol = findHeader(headers, ['type', 'transaction type', 'flow', 'kind', 'entry type']);
  const categoryCol = findHeader(headers, ['category', 'expense category', 'group', 'label']);
  const amountCol = findHeader(headers, ['amount', 'value', 'cost', 'price', 'total amount']);

  let detectedCurrency: CurrencyCode | undefined;
  for (const row of rawRows.slice(0, 30)) {
    for (const v of Object.values(row)) {
      const c = detectCurrencyInString(v);
      if (c) {
        detectedCurrency = c;
        break;
      }
    }
    if (detectedCurrency) break;
  }

  const isTransactionFormat = Boolean(typeCol && categoryCol && amountCol);
  const grouped = new Map<string, FinanceRecord>();
  const categoriesSet = new Set<string>();
  const studentsSet = new Set<string>();
  const monthsMap = new Map<string, string>();

  if (isTransactionFormat && typeCol && categoryCol && amountCol) {
    for (const row of rawRows) {
      const student = studentCol ? String(row[studentCol] || '').trim() || 'Student' : 'Student';
      const monthInfo = monthCol ? parseMonthInfo(row[monthCol]) : { label: 'All Entries', key: '2026-01' };
      const kind = normalizeHeader(String(row[typeCol] || ''));
      const amount = Math.abs(parseNumeric(row[amountCol]));
      const category = titleCase(String(row[categoryCol] || 'Other')) || 'Other';

      if (amount === 0) continue;

      const key = `${student}__${monthInfo.key}`;
      let rec = grouped.get(key);
      if (!rec) {
        rec = {
          id: key,
          student,
          month: monthInfo.label,
          monthKey: monthInfo.key,
          income: 0,
          expenses: {},
          totalExpenses: 0,
          savings: 0,
        };
        grouped.set(key, rec);
      }

      if (kind.includes('income') || kind.includes('credit') || kind.includes('earn') || kind.includes('salary') || kind.includes('allowance')) {
        rec.income += amount;
      } else {
        rec.expenses[category] = (rec.expenses[category] || 0) + amount;
        categoriesSet.add(category);
      }

      studentsSet.add(student);
      monthsMap.set(monthInfo.key, monthInfo.label);
    }
  } else {
    // Wide format: columns represent Income, Expenses categories, optional Total Expenses / Savings
    const incomeCol = findHeader(headers, ['total income', 'monthly income', 'income', 'allowance', 'stipend', 'salary', 'earnings']);
    const totalExpCol = findHeader(headers, ['total expenses', 'total expense', 'total spending', 'expenses', 'spending']);
    const savingsCol = findHeader(headers, ['net savings', 'savings', 'saving', 'balance', 'surplus']);

    const expenseCols = headers.filter((h) => {
      const norm = normalizeHeader(h);
      if (h === studentCol || h === monthCol || h === incomeCol || h === totalExpCol || h === savingsCol) {
        return false;
      }
      if (IGNORED_META_COLUMNS.has(norm)) return false;
      // Ensure column has at least one numeric value
      return rawRows.some((r) => parseNumeric(r[h]) !== 0);
    });

    if (!incomeCol && expenseCols.length === 0 && !totalExpCol) {
      throw new Error(
        'Could not detect income or expense columns. Include columns such as Income, Food, Housing, Transport, or download the sample template.'
      );
    }

    for (const row of rawRows) {
      const student = studentCol ? String(row[studentCol] || '').trim() || 'Student' : 'Student';
      const monthInfo = monthCol ? parseMonthInfo(row[monthCol]) : { label: 'Period 1', key: '2026-01' };
      const rawIncome = incomeCol ? Math.max(0, parseNumeric(row[incomeCol])) : 0;

      // Skip completely empty trailing lines
      const hasAnyValue =
        rawIncome > 0 ||
        expenseCols.some((c) => Math.abs(parseNumeric(row[c])) > 0) ||
        (totalExpCol ? Math.abs(parseNumeric(row[totalExpCol])) > 0 : false);
      if (!hasAnyValue) continue;

      const key = `${student}__${monthInfo.key}`;
      let rec = grouped.get(key);
      if (!rec) {
        rec = {
          id: key,
          student,
          month: monthInfo.label,
          monthKey: monthInfo.key,
          income: 0,
          expenses: {},
          totalExpenses: 0,
          savings: 0,
        };
        grouped.set(key, rec);
      }

      rec.income += rawIncome;

      if (expenseCols.length > 0) {
        for (const col of expenseCols) {
          const val = Math.abs(parseNumeric(row[col]));
          const cleanName = titleCase(col);
          rec.expenses[cleanName] = (rec.expenses[cleanName] || 0) + val;
          categoriesSet.add(cleanName);
        }
      } else if (totalExpCol) {
        const val = Math.abs(parseNumeric(row[totalExpCol]));
        rec.expenses['General'] = (rec.expenses['General'] || 0) + val;
        categoriesSet.add('General');
      }

      // If income wasn't provided but savings and expenses exist, reconstruct income
      if (!incomeCol && savingsCol) {
        const sumExp = Object.values(rec.expenses).reduce((a, b) => a + b, 0);
        rec.income = Math.max(0, sumExp + parseNumeric(row[savingsCol]));
      }

      studentsSet.add(student);
      monthsMap.set(monthInfo.key, monthInfo.label);
    }
  }

  const records = Array.from(grouped.values()).map((rec) => {
    const totalExpenses = Object.values(rec.expenses).reduce((sum, v) => sum + v, 0);
    return {
      ...rec,
      totalExpenses: Math.round(totalExpenses * 100) / 100,
      income: Math.round(rec.income * 100) / 100,
      savings: Math.round((rec.income - totalExpenses) * 100) / 100,
    };
  });

  if (!records.length) {
    throw new Error('No valid numeric financial entries could be parsed from the file.');
  }

  const sortedMonths = Array.from(monthsMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, label]) => ({ key, label }));

  const sortedStudents = Array.from(studentsSet).sort((a, b) => a.localeCompare(b));

  records.sort((a, b) => {
    const mCmp = a.monthKey.localeCompare(b.monthKey);
    return mCmp !== 0 ? mCmp : a.student.localeCompare(b.student);
  });

  return {
    sheetName: chosenSheet,
    records,
    meta: {
      name: file.name,
      isSample: false,
      uploadedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      recordCount: records.length,
      students: sortedStudents,
      months: sortedMonths,
      categories: Array.from(categoriesSet),
      detectedFormat: isTransactionFormat ? 'transactions' : 'wide',
      detectedCurrency,
    },
  };
}

export function downloadSampleExcel(): void {
  const rows = [
    { Student: 'Aarav Sharma', Month: 'Jul 2026', Income: 1450, Housing: 520, Food: 270, Transport: 75, Education: 95, Entertainment: 90, Shopping: 85, Utilities: 65, Healthcare: 30 },
    { Student: 'Aarav Sharma', Month: 'Aug 2026', Income: 1480, Housing: 520, Food: 255, Transport: 70, Education: 140, Entertainment: 80, Shopping: 60, Utilities: 68, Healthcare: 25 },
    { Student: 'Aarav Sharma', Month: 'Sep 2026', Income: 1520, Housing: 520, Food: 245, Transport: 68, Education: 110, Entertainment: 75, Shopping: 70, Utilities: 62, Healthcare: 35 },
    { Student: 'Maya Patel', Month: 'Jul 2026', Income: 1320, Housing: 480, Food: 345, Transport: 82, Education: 110, Entertainment: 145, Shopping: 110, Utilities: 58, Healthcare: 25 },
    { Student: 'Maya Patel', Month: 'Aug 2026', Income: 1290, Housing: 480, Food: 365, Transport: 90, Education: 125, Entertainment: 160, Shopping: 130, Utilities: 60, Healthcare: 20 },
    { Student: 'Maya Patel', Month: 'Sep 2026', Income: 1350, Housing: 480, Food: 330, Transport: 78, Education: 90, Entertainment: 135, Shopping: 95, Utilities: 55, Healthcare: 30 },
  ];

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'StudentFinance');
  XLSX.writeFile(wb, 'MoneyStory_Sample_Template.xlsx');
}
