import { jsPDF } from 'jspdf';
import { CurrencyCode, DashboardAnalytics } from '../types/finance';
import { formatCurrency, formatPercent } from './analytics';

export type CardOrientation = 'portrait' | 'landscape';

interface ExportOptions {
  analytics: DashboardAnalytics;
  selectedStudent: string;
  selectedMonth: string;
  currency: CurrencyCode;
  datasetName: string;
  orientation: CardOrientation;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) {
        const last = lines[lines.length - 1];
        lines[lines.length - 1] = last.length > 3 ? `${last.slice(0, -1).trim()}…` : last;
        return lines;
      }
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function renderSummaryCanvas(options: ExportOptions): HTMLCanvasElement {
  const { analytics, selectedStudent, selectedMonth, currency, datasetName, orientation } = options;
  const scale = 2;
  const W = orientation === 'portrait' ? 1080 : 1440;
  const H = orientation === 'portrait' ? 1380 : 960;

  const canvas = document.createElement('canvas');
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  // Canvas background
  ctx.fillStyle = '#F6F8FA';
  ctx.fillRect(0, 0, W, H);

  // Subtle top deep emerald editorial rule
  ctx.fillStyle = '#0F766E';
  ctx.fillRect(0, 0, W, 10);

  const pad = orientation === 'portrait' ? 60 : 56;
  const innerW = W - pad * 2;

  // Header band
  let y = orientation === 'portrait' ? 62 : 52;
  ctx.fillStyle = '#0F766E';
  ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MoneyStory  ·  Personal Finance Coach', pad, y);

  const generatedStr = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  ctx.fillStyle = '#64748B';
  ctx.font = '500 15px "DM Sans", system-ui, sans-serif';
  const dateWidth = ctx.measureText(generatedStr).width;
  ctx.fillText(generatedStr, W - pad - dateWidth, y);

  y += orientation === 'portrait' ? 48 : 42;
  ctx.fillStyle = '#0F172A';
  ctx.font = orientation === 'portrait' ? '700 42px "Plus Jakarta Sans", system-ui, sans-serif' : '700 36px "Plus Jakarta Sans", system-ui, sans-serif';
  const titleLines = wrapTextLines(ctx, analytics.story.headline, innerW, 2);
  for (const line of titleLines) {
    ctx.fillText(line, pad, y);
    y += orientation === 'portrait' ? 50 : 42;
  }

  const scopeMeta = `${selectedStudent === 'ALL' ? `All Students (${analytics.studentCount})` : selectedStudent}  ·  ${selectedMonth === 'ALL' ? `All Months (${analytics.monthCount})` : selectedMonth}  ·  ${analytics.story.healthLabel}`;
  ctx.fillStyle = '#475569';
  ctx.font = '500 17px "DM Sans", system-ui, sans-serif';
  ctx.fillText(scopeMeta, pad, y);
  y += 32;

  // Divider
  ctx.strokeStyle = '#DCE2E9';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad, y);
  ctx.lineTo(W - pad, y);
  ctx.stroke();
  y += 28;

  // 4 KPI Cards Row
  const kpiGap = 18;
  const kpiW = (innerW - kpiGap * 3) / 4;
  const kpiH = orientation === 'portrait' ? 124 : 112;
  const kpis = [
    {
      label: 'Total Income',
      value: formatCurrency(analytics.totalIncome, currency),
      sub: `${analytics.recordCount} record${analytics.recordCount === 1 ? '' : 's'}`,
      color: '#0F172A',
    },
    {
      label: 'Total Expenses',
      value: formatCurrency(analytics.totalExpenses, currency),
      sub: `${analytics.totalIncome > 0 ? ((analytics.totalExpenses / analytics.totalIncome) * 100).toFixed(1) : '0.0'}% of income`,
      color: '#B91C1C',
    },
    {
      label: 'Net Savings',
      value: formatCurrency(analytics.totalSavings, currency),
      sub: analytics.totalSavings >= 0 ? 'Cash surplus' : 'Cash deficit',
      color: analytics.totalSavings >= 0 ? '#0F766E' : '#B91C1C',
    },
    {
      label: 'Savings Rate',
      value: formatPercent(analytics.savingsRate),
      sub: analytics.savingsRate >= 20 ? 'Meets 20% target' : 'Target: 20%+',
      color: analytics.savingsRate >= 20 ? '#0F766E' : analytics.savingsRate >= 0 ? '#B45309' : '#B91C1C',
    },
  ];

  kpis.forEach((k, i) => {
    const x = pad + i * (kpiW + kpiGap);
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, x, y, kpiW, kpiH, 10);
    ctx.fill();
    ctx.strokeStyle = '#E2E6EC';
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '500 14px "DM Sans", system-ui, sans-serif';
    ctx.fillText(k.label, x + 20, y + 32);

    ctx.fillStyle = k.color;
    ctx.font = '600 30px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(k.value, x + 20, y + (orientation === 'portrait' ? 76 : 69));

    ctx.fillStyle = '#64748B';
    ctx.font = '400 13px "DM Sans", system-ui, sans-serif';
    ctx.fillText(k.sub, x + 20, y + (orientation === 'portrait' ? 104 : 96));
  });

  y += kpiH + 28;

  if (orientation === 'portrait') {
    // Story Card Block
    const storyH = 384;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, pad, y, innerW, storyH, 12);
    ctx.fill();
    ctx.strokeStyle = '#E2E6EC';
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('My Money Story', pad + 28, y + 40);

    const sections = [analytics.story.context, analytics.story.insight, analytics.story.action];
    let sy = y + 78;
    sections.forEach((sec, idx) => {
      if (idx > 0) {
        ctx.strokeStyle = '#EEF2F6';
        ctx.beginPath();
        ctx.moveTo(pad + 28, sy - 14);
        ctx.lineTo(W - pad - 28, sy - 14);
        ctx.stroke();
      }
      ctx.fillStyle = '#0F766E';
      ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(`0${idx + 1}.  ${sec.title}`, pad + 28, sy + 4);

      ctx.fillStyle = '#334155';
      ctx.font = '400 15px "DM Sans", system-ui, sans-serif';
      const lines = wrapTextLines(ctx, sec.body, innerW - 56, 3);
      let ly = sy + 28;
      for (const l of lines) {
        ctx.fillText(l, pad + 28, ly);
        ly += 22;
      }
      sy += 102;
    });

    y += storyH + 24;

    // Top Categories Block
    const catH = 264;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, pad, y, innerW, catH, 12);
    ctx.fill();
    ctx.strokeStyle = '#E2E6EC';
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Top Spending Categories', pad + 28, y + 38);

    const topCats = analytics.categories.slice(0, 5);
    let cy = y + 72;
    const barMaxW = innerW - 320;
    topCats.forEach((cat) => {
      ctx.fillStyle = '#1E293B';
      ctx.font = '500 15px "DM Sans", system-ui, sans-serif';
      ctx.fillText(cat.name, pad + 28, cy + 4);

      // Track
      const bx = pad + 180;
      ctx.fillStyle = '#EEF2F6';
      drawRoundedRect(ctx, bx, cy - 8, barMaxW, 14, 7);
      ctx.fill();

      // Fill
      const fw = Math.max(8, (cat.shareOfExpenses / 100) * barMaxW);
      ctx.fillStyle = cat.color;
      drawRoundedRect(ctx, bx, cy - 8, fw, 14, 7);
      ctx.fill();

      // Value
      ctx.fillStyle = '#0F172A';
      ctx.font = '500 14px "JetBrains Mono", ui-monospace, monospace';
      const valText = `${formatCurrency(cat.amount, currency)} (${cat.shareOfExpenses.toFixed(1)}%)`;
      const tw = ctx.measureText(valText).width;
      ctx.fillText(valText, W - pad - 28 - tw, cy + 4);

      cy += 38;
    });

    y += catH + 24;

    // 3 Actionable Saving Tips
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Three Actionable Saving Tips', pad, y + 18);
    y += 34;

    const tipGap = 16;
    const tipW = (innerW - tipGap * 2) / 3;
    const tipH = 224;
    analytics.tips.slice(0, 3).forEach((tip, idx) => {
      const tx = pad + idx * (tipW + tipGap);
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, tx, y, tipW, tipH, 10);
      ctx.fill();
      ctx.strokeStyle = '#E2E6EC';
      ctx.stroke();

      ctx.fillStyle = '#0F766E';
      ctx.font = '600 13px "DM Sans", system-ui, sans-serif';
      ctx.fillText(`${tip.priorityLabel}  ·  ${tip.category}`, tx + 20, y + 30);

      ctx.fillStyle = '#0F172A';
      ctx.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
      const titleL = wrapTextLines(ctx, tip.title, tipW - 40, 2);
      let tly = y + 58;
      titleL.forEach((l) => {
        ctx.fillText(l, tx + 20, tly);
        tly += 22;
      });

      ctx.fillStyle = '#475569';
      ctx.font = '400 13.5px "DM Sans", system-ui, sans-serif';
      const stepL = wrapTextLines(ctx, tip.actionStep, tipW - 40, 3);
      let sly = y + 112;
      stepL.forEach((l) => {
        ctx.fillText(l, tx + 20, sly);
        sly += 19;
      });

      ctx.fillStyle = '#0F766E';
      ctx.font = '600 15px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(`Est. +${formatCurrency(tip.monthlyImpact, currency)}/mo`, tx + 20, y + tipH - 22);
    });
  } else {
    // Landscape: 2-column middle + 3 tips bottom
    const colGap = 24;
    const leftW = Math.round(innerW * 0.58);
    const rightW = innerW - leftW - colGap;
    const midH = 382;

    // Left: Money Story
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, pad, y, leftW, midH, 12);
    ctx.fill();
    ctx.strokeStyle = '#E2E6EC';
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 21px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('My Money Story', pad + 26, y + 38);

    const sections = [analytics.story.context, analytics.story.insight, analytics.story.action];
    let sy = y + 74;
    sections.forEach((sec, idx) => {
      if (idx > 0) {
        ctx.strokeStyle = '#EEF2F6';
        ctx.beginPath();
        ctx.moveTo(pad + 26, sy - 14);
        ctx.lineTo(pad + leftW - 26, sy - 14);
        ctx.stroke();
      }
      ctx.fillStyle = '#0F766E';
      ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(`0${idx + 1}.  ${sec.title}`, pad + 26, sy + 2);

      ctx.fillStyle = '#334155';
      ctx.font = '400 14.5px "DM Sans", system-ui, sans-serif';
      const lines = wrapTextLines(ctx, sec.body, leftW - 52, 3);
      let ly = sy + 26;
      lines.forEach((l) => {
        ctx.fillText(l, pad + 26, ly);
        ly += 21;
      });
      sy += 102;
    });

    // Right: Spending Categories
    const rx = pad + leftW + colGap;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, rx, y, rightW, midH, 12);
    ctx.fill();
    ctx.strokeStyle = '#E2E6EC';
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 21px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Spending Breakdown', rx + 26, y + 38);

    const topCats = analytics.categories.slice(0, 6);
    let cy = y + 76;
    const barW = rightW - 52;
    topCats.forEach((cat) => {
      ctx.fillStyle = '#1E293B';
      ctx.font = '500 14px "DM Sans", system-ui, sans-serif';
      ctx.fillText(cat.name, rx + 26, cy);

      ctx.fillStyle = '#0F172A';
      ctx.font = '500 13.5px "JetBrains Mono", ui-monospace, monospace';
      const vt = `${formatCurrency(cat.amount, currency)} (${cat.shareOfExpenses.toFixed(1)}%)`;
      ctx.fillText(vt, rx + rightW - 26 - ctx.measureText(vt).width, cy);

      ctx.fillStyle = '#EEF2F6';
      drawRoundedRect(ctx, rx + 26, cy + 9, barW, 10, 5);
      ctx.fill();

      ctx.fillStyle = cat.color;
      drawRoundedRect(ctx, rx + 26, cy + 9, Math.max(6, (cat.shareOfExpenses / 100) * barW), 10, 5);
      ctx.fill();

      cy += 48;
    });

    y += midH + 24;

    // 3 Actionable Tips Row
    const tipGap = 18;
    const tipW = (innerW - tipGap * 2) / 3;
    const tipH = 190;
    analytics.tips.slice(0, 3).forEach((tip, idx) => {
      const tx = pad + idx * (tipW + tipGap);
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, tx, y, tipW, tipH, 10);
      ctx.fill();
      ctx.strokeStyle = '#E2E6EC';
      ctx.stroke();

      ctx.fillStyle = '#0F766E';
      ctx.font = '600 12.5px "DM Sans", system-ui, sans-serif';
      ctx.fillText(`${tip.priorityLabel}  ·  ${tip.category}`, tx + 22, y + 28);

      ctx.fillStyle = '#0F172A';
      ctx.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(tip.title, tx + 22, y + 58);

      ctx.fillStyle = '#475569';
      ctx.font = '400 13.5px "DM Sans", system-ui, sans-serif';
      const stepL = wrapTextLines(ctx, tip.actionStep, tipW - 44, 3);
      let sly = y + 86;
      stepL.forEach((l) => {
        ctx.fillText(l, tx + 22, sly);
        sly += 19;
      });

      ctx.fillStyle = '#0F766E';
      ctx.font = '600 14.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(
        `Est. +${formatCurrency(tip.monthlyImpact, currency)}/mo  (+${formatCurrency(tip.annualImpact, currency)}/yr)`,
        tx + 22,
        y + tipH - 22
      );
    });
  }

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = '400 13px "DM Sans", system-ui, sans-serif';
  ctx.fillText(`Source: ${datasetName}`, pad, H - 30);
  const tag = 'MoneyStory Summary Card';
  ctx.fillText(tag, W - pad - ctx.measureText(tag).width, H - 30);

  return canvas;
}

function makeFilename(selectedStudent: string, selectedMonth: string, ext: string): string {
  const s = selectedStudent === 'ALL' ? 'all-students' : selectedStudent.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const m = selectedMonth === 'ALL' ? 'all-months' : selectedMonth.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return `moneystory-${s}-${m}.${ext}`;
}

export async function downloadSummaryCardPNG(options: ExportOptions): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const canvas = renderSummaryCanvas(options);
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = makeFilename(options.selectedStudent, options.selectedMonth, 'png');
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export async function downloadSummaryCardPDF(options: ExportOptions): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const canvas = renderSummaryCanvas(options);
  const imgData = canvas.toDataURL('image/png');
  const isPortrait = options.orientation === 'portrait';
  const pdf = new jsPDF({
    orientation: isPortrait ? 'portrait' : 'landscape',
    unit: 'px',
    format: isPortrait ? [1080, 1380] : [1440, 960],
  });
  pdf.addImage(imgData, 'PNG', 0, 0, isPortrait ? 1080 : 1440, isPortrait ? 1380 : 960);
  pdf.save(makeFilename(options.selectedStudent, options.selectedMonth, 'pdf'));
}
