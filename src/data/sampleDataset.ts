import { DatasetMeta, FinanceRecord } from '../types/finance';

export const SAMPLE_CATEGORIES = [
  'Housing',
  'Food',
  'Transport',
  'Education',
  'Entertainment',
  'Shopping',
  'Utilities',
  'Healthcare',
];

const MONTHS = [
  { label: 'Jul 2026', key: '2026-07' },
  { label: 'Aug 2026', key: '2026-08' },
  { label: 'Sep 2026', key: '2026-09' },
  { label: 'Oct 2026', key: '2026-10' },
  { label: 'Nov 2026', key: '2026-11' },
  { label: 'Dec 2026', key: '2026-12' },
];

interface RawStudentSeed {
  student: string;
  rows: {
    income: number;
    Housing: number;
    Food: number;
    Transport: number;
    Education: number;
    Entertainment: number;
    Shopping: number;
    Utilities: number;
    Healthcare: number;
  }[];
}

// Six distinct student archetypes so filtering creates clear, authentic money stories.
const RAW_SEED: RawStudentSeed[] = [
  {
    student: 'Aarav Sharma',
    rows: [
      { income: 1450, Housing: 520, Food: 270, Transport: 75, Education: 95, Entertainment: 90, Shopping: 85, Utilities: 65, Healthcare: 30 },
      { income: 1480, Housing: 520, Food: 255, Transport: 70, Education: 140, Entertainment: 80, Shopping: 60, Utilities: 68, Healthcare: 25 },
      { income: 1520, Housing: 520, Food: 245, Transport: 68, Education: 110, Entertainment: 75, Shopping: 70, Utilities: 62, Healthcare: 35 },
      { income: 1560, Housing: 520, Food: 235, Transport: 65, Education: 80, Entertainment: 70, Shopping: 55, Utilities: 64, Healthcare: 28 },
      { income: 1620, Housing: 520, Food: 240, Transport: 72, Education: 75, Entertainment: 85, Shopping: 65, Utilities: 70, Healthcare: 25 },
      { income: 1700, Housing: 520, Food: 250, Transport: 66, Education: 65, Entertainment: 95, Shopping: 80, Utilities: 72, Healthcare: 30 },
    ],
  },
  {
    student: 'Maya Patel',
    rows: [
      { income: 1320, Housing: 480, Food: 345, Transport: 82, Education: 110, Entertainment: 145, Shopping: 110, Utilities: 58, Healthcare: 25 },
      { income: 1290, Housing: 480, Food: 365, Transport: 90, Education: 125, Entertainment: 160, Shopping: 130, Utilities: 60, Healthcare: 20 },
      { income: 1350, Housing: 480, Food: 330, Transport: 78, Education: 90, Entertainment: 135, Shopping: 95, Utilities: 55, Healthcare: 30 },
      { income: 1340, Housing: 480, Food: 375, Transport: 85, Education: 85, Entertainment: 155, Shopping: 145, Utilities: 59, Healthcare: 25 },
      { income: 1380, Housing: 480, Food: 320, Transport: 74, Education: 70, Entertainment: 120, Shopping: 90, Utilities: 62, Healthcare: 22 },
      { income: 1420, Housing: 480, Food: 310, Transport: 70, Education: 60, Entertainment: 115, Shopping: 85, Utilities: 65, Healthcare: 20 },
    ],
  },
  {
    student: 'Liam Chen',
    rows: [
      { income: 1680, Housing: 690, Food: 260, Transport: 95, Education: 120, Entertainment: 85, Shopping: 75, Utilities: 80, Healthcare: 35 },
      { income: 1680, Housing: 690, Food: 245, Transport: 88, Education: 185, Entertainment: 70, Shopping: 60, Utilities: 82, Healthcare: 40 },
      { income: 1720, Housing: 690, Food: 250, Transport: 92, Education: 105, Entertainment: 78, Shopping: 55, Utilities: 78, Healthcare: 30 },
      { income: 1750, Housing: 690, Food: 238, Transport: 85, Education: 95, Entertainment: 68, Shopping: 50, Utilities: 80, Healthcare: 32 },
      { income: 1800, Housing: 690, Food: 242, Transport: 80, Education: 90, Entertainment: 75, Shopping: 65, Utilities: 84, Healthcare: 28 },
      { income: 1860, Housing: 690, Food: 255, Transport: 84, Education: 80, Entertainment: 82, Shopping: 70, Utilities: 88, Healthcare: 30 },
    ],
  },
  {
    student: 'Sofia Morales',
    rows: [
      { income: 1180, Housing: 430, Food: 215, Transport: 62, Education: 150, Entertainment: 65, Shopping: 70, Utilities: 52, Healthcare: 28 },
      { income: 1120, Housing: 430, Food: 225, Transport: 68, Education: 295, Entertainment: 85, Shopping: 90, Utilities: 55, Healthcare: 45 },
      { income: 1240, Housing: 430, Food: 210, Transport: 58, Education: 120, Entertainment: 60, Shopping: 55, Utilities: 50, Healthcare: 25 },
      { income: 1410, Housing: 430, Food: 220, Transport: 60, Education: 95, Entertainment: 70, Shopping: 65, Utilities: 54, Healthcare: 30 },
      { income: 1360, Housing: 430, Food: 205, Transport: 56, Education: 80, Entertainment: 68, Shopping: 60, Utilities: 56, Healthcare: 24 },
      { income: 1520, Housing: 430, Food: 225, Transport: 64, Education: 85, Entertainment: 80, Shopping: 75, Utilities: 58, Healthcare: 26 },
    ],
  },
  {
    student: 'Noah Brooks',
    rows: [
      { income: 1550, Housing: 560, Food: 290, Transport: 115, Education: 105, Entertainment: 130, Shopping: 155, Utilities: 70, Healthcare: 30 },
      { income: 1550, Housing: 560, Food: 305, Transport: 125, Education: 115, Entertainment: 145, Shopping: 175, Utilities: 72, Healthcare: 28 },
      { income: 1580, Housing: 560, Food: 285, Transport: 110, Education: 95, Entertainment: 120, Shopping: 140, Utilities: 68, Healthcare: 35 },
      { income: 1600, Housing: 560, Food: 275, Transport: 102, Education: 90, Entertainment: 110, Shopping: 120, Utilities: 70, Healthcare: 25 },
      { income: 1640, Housing: 560, Food: 270, Transport: 98, Education: 85, Entertainment: 105, Shopping: 110, Utilities: 74, Healthcare: 30 },
      { income: 1680, Housing: 560, Food: 280, Transport: 105, Education: 80, Entertainment: 115, Shopping: 125, Utilities: 76, Healthcare: 32 },
    ],
  },
  {
    student: 'Priya Nair',
    rows: [
      { income: 1400, Housing: 460, Food: 210, Transport: 60, Education: 115, Entertainment: 58, Shopping: 48, Utilities: 56, Healthcare: 25 },
      { income: 1440, Housing: 460, Food: 205, Transport: 55, Education: 130, Entertainment: 52, Shopping: 42, Utilities: 58, Healthcare: 28 },
      { income: 1480, Housing: 460, Food: 198, Transport: 58, Education: 95, Entertainment: 50, Shopping: 45, Utilities: 54, Healthcare: 22 },
      { income: 1520, Housing: 460, Food: 202, Transport: 54, Education: 85, Entertainment: 55, Shopping: 40, Utilities: 56, Healthcare: 26 },
      { income: 1560, Housing: 460, Food: 195, Transport: 52, Education: 78, Entertainment: 48, Shopping: 38, Utilities: 58, Healthcare: 24 },
      { income: 1640, Housing: 460, Food: 208, Transport: 58, Education: 75, Entertainment: 62, Shopping: 52, Utilities: 60, Healthcare: 25 },
    ],
  },
];

export function createSampleDataset(): { records: FinanceRecord[]; meta: DatasetMeta } {
  const records: FinanceRecord[] = [];
  for (const seed of RAW_SEED) {
    seed.rows.forEach((row, index) => {
      const m = MONTHS[index];
      const expenses: Record<string, number> = {
        Housing: row.Housing,
        Food: row.Food,
        Transport: row.Transport,
        Education: row.Education,
        Entertainment: row.Entertainment,
        Shopping: row.Shopping,
        Utilities: row.Utilities,
        Healthcare: row.Healthcare,
      };
      const totalExpenses = Object.values(expenses).reduce((sum, v) => sum + v, 0);
      records.push({
        id: `${seed.student}-${m.key}`,
        student: seed.student,
        month: m.label,
        monthKey: m.key,
        income: row.income,
        expenses,
        totalExpenses,
        savings: row.income - totalExpenses,
      });
    });
  }

  return {
    records,
    meta: {
      name: 'Student Finance Sample Workbook',
      isSample: true,
      recordCount: records.length,
      students: RAW_SEED.map((s) => s.student),
      months: MONTHS,
      categories: SAMPLE_CATEGORIES,
      detectedFormat: 'sample',
      detectedCurrency: 'USD',
    },
  };
}
