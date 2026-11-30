export type OvertimeType = 'maju' | 'mundur' | 'libur';

export const DEFAULT_HOURLY_RATE = 33500;

export interface OvertimeEntry {
  id: string;
  dateStr: string; // YYYY-MM-DD
  type: OvertimeType;
  durationMinutes: number;
  note: string;
  createdAt: string; // ISO string
}

export interface CutoffPeriod {
  startDateStr: string; // YYYY-MM-16
  endDateStr: string;   // YYYY-MM-15
  label: string;        // e.g. "16 November 2026 – 15 Desember 2026"
  shortLabel: string;   // e.g. "16 Nov – 15 Des 2026"
  totalDaysInCycle: number;
}

export interface IndonesianDateParts {
  dayName: string;
  shortDayName: string;
  day: number;
  month: number;
  monthName: string;
  shortMonthName: string;
  year: number;
  fullText: string;  // "Sabtu, 28 November 2026"
  shortText: string; // "Sab, 28 Nov 2026"
}

export interface PeriodSummary {
  period: CutoffPeriod;
  totalMinutes: number;
  majuMinutes: number;
  mundurMinutes: number;
  liburMinutes: number;
  totalCount: number;
  majuCount: number;
  mundurCount: number;
  liburCount: number;
  uniqueDaysCount: number;
  periodEntries: OvertimeEntry[];
  dailyMap: Record<
    string,
    {
      totalMinutes: number;
      majuMinutes: number;
      mundurMinutes: number;
      liburMinutes: number;
      entries: OvertimeEntry[];
    }
  >;
}

export const DAY_NAMES = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
] as const;

export const SHORT_DAY_NAMES = [
  'Min',
  'Sen',
  'Sel',
  'Rab',
  'Kam',
  'Jum',
  'Sab',
] as const;

export const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function toDateStr(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateStr(dateStr: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    throw new Error(`Format tanggal tidak valid: ${dateStr}`);
  }
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

export function makeDateStr(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function toNoonDate(dateStr: string): Date {
  const { year, month, day } = parseDateStr(dateStr);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function formatIndonesianDate(dateStr: string): IndonesianDateParts {
  const { year, month, day } = parseDateStr(dateStr);
  const dt = new Date(year, month - 1, day, 12, 0, 0, 0);
  const weekdayIdx = dt.getDay();
  const dayName = DAY_NAMES[weekdayIdx];
  const shortDayName = SHORT_DAY_NAMES[weekdayIdx];
  const monthName = MONTH_NAMES[month - 1];
  const shortMonthName = SHORT_MONTH_NAMES[month - 1];

  return {
    dayName,
    shortDayName,
    day,
    month,
    monthName,
    shortMonthName,
    year,
    fullText: `${dayName}, ${day} ${monthName} ${year}`,
    shortText: `${shortDayName}, ${day} ${shortMonthName} ${year}`,
  };
}

export function getCutoffPeriodForDate(dateStr: string): CutoffPeriod {
  const { year, month, day } = parseDateStr(dateStr);

  let startYear = year;
  let startMonth = month;
  let endYear = year;
  let endMonth = month;

  if (day >= 16) {
    if (month === 12) {
      endYear = year + 1;
      endMonth = 1;
    } else {
      endMonth = month + 1;
    }
  } else {
    if (month === 1) {
      startYear = year - 1;
      startMonth = 12;
    } else {
      startMonth = month - 1;
    }
  }

  const startDateStr = makeDateStr(startYear, startMonth, 16);
  const endDateStr = makeDateStr(endYear, endMonth, 15);

  const startNoon = toNoonDate(startDateStr);
  const endNoon = toNoonDate(endDateStr);
  const totalDaysInCycle =
    Math.round((endNoon.getTime() - startNoon.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  const startMonthFull = MONTH_NAMES[startMonth - 1];
  const endMonthFull = MONTH_NAMES[endMonth - 1];
  const startMonthShort = SHORT_MONTH_NAMES[startMonth - 1];
  const endMonthShort = SHORT_MONTH_NAMES[endMonth - 1];

  const label =
    startYear === endYear
      ? `16 ${startMonthFull} – 15 ${endMonthFull} ${endYear}`
      : `16 ${startMonthFull} ${startYear} – 15 ${endMonthFull} ${endYear}`;

  const shortLabel =
    startYear === endYear
      ? `16 ${startMonthShort} – 15 ${endMonthShort} ${endYear}`
      : `16 ${startMonthShort} ${startYear} – 15 ${endMonthShort} ${endYear}`;

  return {
    startDateStr,
    endDateStr,
    label,
    shortLabel,
    totalDaysInCycle,
  };
}

export function shiftCutoffPeriod(period: CutoffPeriod, deltaMonths: number): CutoffPeriod {
  const { year, month } = parseDateStr(period.startDateStr);
  const totalMonths = year * 12 + (month - 1) + deltaMonths;
  const nextYear = Math.floor(totalMonths / 12);
  const nextMonth = (totalMonths % 12 + 12) % 12 + 1;
  return getCutoffPeriodForDate(makeDateStr(nextYear, nextMonth, 16));
}

export function isDateInPeriod(dateStr: string, period: CutoffPeriod): boolean {
  return dateStr >= period.startDateStr && dateStr <= period.endDateStr;
}

export function getPeriodDays(period: CutoffPeriod): string[] {
  const days: string[] = [];
  const cursor = toNoonDate(period.startDateStr);
  const end = toNoonDate(period.endDateStr);
  while (cursor.getTime() <= end.getTime()) {
    days.push(toDateStr(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export function getCycleElapsedDays(period: CutoffPeriod, todayStr: string): number {
  if (todayStr < period.startDateStr) return 0;
  if (todayStr > period.endDateStr) return period.totalDaysInCycle;
  const startNoon = toNoonDate(period.startDateStr);
  const todayNoon = toNoonDate(todayStr);
  return Math.round((todayNoon.getTime() - startNoon.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0 && m === 0) return '0 jam';
  if (h > 0 && m > 0) return `${h} jam ${m} menit`;
  if (h > 0) return `${h} jam`;
  return `${m} menit`;
}

export function formatDurationCompact(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0 && m === 0) return '0j';
  if (h > 0 && m > 0) return `${h}j ${m}m`;
  if (h > 0) return `${h}j`;
  return `${m}m`;
}

export function formatClockTime(isoString: string): string {
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return '--:--';
  return `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`;
}

export const OVERTIME_PAY_MULTIPLIER = 2;

export function getOvertimePayMultiplier(_type: OvertimeType): number {
  return OVERTIME_PAY_MULTIPLIER;
}

export function calculateMultipliedMinutes(
  durationMinutes: number,
  multiplier: number = OVERTIME_PAY_MULTIPLIER,
): number {
  return Math.max(0, Math.round(durationMinutes)) * Math.max(1, multiplier);
}

export interface DurationMultiplierDisplay {
  baseLabel: string;
  multiplierText: string;
  multipliedLabel: string;
}

export function formatDurationMultiplierParts(
  durationMinutes: number,
  multiplier: number = OVERTIME_PAY_MULTIPLIER,
): DurationMultiplierDisplay {
  const safe = Math.max(0, Math.round(durationMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;

  let baseLabel: string;
  if (h > 0 && m === 0) {
    baseLabel = `${h}×`;
  } else if (h > 0) {
    baseLabel = `${h}j ${m}m ×`;
  } else {
    baseLabel = `${m}m ×`;
  }

  return {
    baseLabel,
    multiplierText: String(multiplier),
    multipliedLabel: formatDuration(calculateMultipliedMinutes(safe, multiplier)),
  };
}

export function calculateOvertimePay(
  durationMinutes: number,
  hourlyRate: number = DEFAULT_HOURLY_RATE,
  type: OvertimeType = 'mundur',
): number {
  const safeMinutes = Math.max(0, durationMinutes);
  const safeRate = Math.max(0, hourlyRate);
  const multiplier = getOvertimePayMultiplier(type);
  return Math.round((safeMinutes / 60) * safeRate * multiplier);
}

export function calculatePeriodTotalPay(
  summary: Pick<PeriodSummary, 'mundurMinutes' | 'majuMinutes' | 'liburMinutes'>,
  hourlyRate: number = DEFAULT_HOURLY_RATE,
): number {
  return (
    calculateOvertimePay(summary.mundurMinutes, hourlyRate, 'mundur') +
    calculateOvertimePay(summary.majuMinutes, hourlyRate, 'maju') +
    calculateOvertimePay(summary.liburMinutes, hourlyRate, 'libur')
  );
}

export function formatRupiah(amount: number): string {
  const rounded = Math.round(Math.max(0, amount));
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp ${formatted}`;
}

export function calculatePeriodSummary(
  entries: OvertimeEntry[],
  period: CutoffPeriod,
): PeriodSummary {
  const periodEntries = entries
    .filter((entry) => isDateInPeriod(entry.dateStr, period))
    .sort((a, b) => {
      if (a.dateStr !== b.dateStr) {
        return b.dateStr.localeCompare(a.dateStr);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });

  let totalMinutes = 0;
  let majuMinutes = 0;
  let mundurMinutes = 0;
  let liburMinutes = 0;
  let majuCount = 0;
  let mundurCount = 0;
  let liburCount = 0;

  const dailyMap: PeriodSummary['dailyMap'] = {};

  for (const entry of periodEntries) {
    totalMinutes += entry.durationMinutes;
    if (entry.type === 'maju') {
      majuMinutes += entry.durationMinutes;
      majuCount += 1;
    } else if (entry.type === 'mundur') {
      mundurMinutes += entry.durationMinutes;
      mundurCount += 1;
    } else {
      liburMinutes += entry.durationMinutes;
      liburCount += 1;
    }

    if (!dailyMap[entry.dateStr]) {
      dailyMap[entry.dateStr] = {
        totalMinutes: 0,
        majuMinutes: 0,
        mundurMinutes: 0,
        liburMinutes: 0,
        entries: [],
      };
    }

    dailyMap[entry.dateStr].totalMinutes += entry.durationMinutes;
    if (entry.type === 'maju') {
      dailyMap[entry.dateStr].majuMinutes += entry.durationMinutes;
    } else if (entry.type === 'mundur') {
      dailyMap[entry.dateStr].mundurMinutes += entry.durationMinutes;
    } else {
      dailyMap[entry.dateStr].liburMinutes += entry.durationMinutes;
    }
    dailyMap[entry.dateStr].entries.push(entry);
  }

  return {
    period,
    totalMinutes,
    majuMinutes,
    mundurMinutes,
    liburMinutes,
    totalCount: periodEntries.length,
    majuCount,
    mundurCount,
    liburCount,
    uniqueDaysCount: Object.keys(dailyMap).length,
    periodEntries,
    dailyMap,
  };
}

export function getOvertimeTypeLabel(type: OvertimeType): string {
  if (type === 'maju') return 'Lembur Maju';
  if (type === 'mundur') return 'Lembur Mundur';
  return 'Lembur Hari Libur';
}

export function buildSummaryShareText(
  summary: PeriodSummary,
  hourlyRate: number = DEFAULT_HOURLY_RATE,
): string {
  const mundurPay = calculateOvertimePay(summary.mundurMinutes, hourlyRate, 'mundur');
  const majuPay = calculateOvertimePay(summary.majuMinutes, hourlyRate, 'maju');
  const liburPay = calculateOvertimePay(summary.liburMinutes, hourlyRate, 'libur');
  const totalPay = mundurPay + majuPay + liburPay;

  const multipliedTotalMinutes = calculateMultipliedMinutes(summary.totalMinutes);

  const lines: string[] = [
    `REKAP LEMBUR KERJA`,
    `Periode: ${summary.period.label} (${summary.period.totalDaysInCycle} hari)`,
    `Tarif Lembur: ${formatRupiah(hourlyRate)} / jam × 2 (${formatRupiah(hourlyRate * OVERTIME_PAY_MULTIPLIER)} / jam · Semua jenis)`,
    `Total Jam Asli (1×): ${formatDuration(summary.totalMinutes)} (${summary.uniqueDaysCount} hari / ${summary.totalCount} catatan)`,
    `Total Jam Dikali 2 (2×): ${formatDuration(multipliedTotalMinutes)}`,
    `Total Uang Lembur: ${formatRupiah(totalPay)}`,
    `- Lembur Mundur (2×): ${formatDuration(summary.mundurMinutes)} (${summary.mundurCount}x) = ${formatRupiah(mundurPay)}`,
    `- Lembur Maju (2×): ${formatDuration(summary.majuMinutes)} (${summary.majuCount}x) = ${formatRupiah(majuPay)}`,
    `- Lembur Hari Libur (2×): ${formatDuration(summary.liburMinutes)} (${summary.liburCount}x) = ${formatRupiah(liburPay)}`,
    ``,
    `Rincian Harian:`,
  ];

  if (summary.periodEntries.length === 0) {
    lines.push('(Belum ada catatan lembur pada periode ini)');
  } else {
    const ordered = [...summary.periodEntries].sort((a, b) => a.dateStr.localeCompare(b.dateStr));
    for (const entry of ordered) {
      const d = formatIndonesianDate(entry.dateStr);
      const jenis = getOvertimeTypeLabel(entry.type);
      const pay = formatRupiah(calculateOvertimePay(entry.durationMinutes, hourlyRate, entry.type));
      const notePart = entry.note ? ` — ${entry.note}` : '';
      lines.push(`• ${d.fullText}: ${jenis} (${formatDuration(entry.durationMinutes)} · ${pay})${notePart}`);
    }
  }

  return lines.join('\n');
}

export function buildCsvContent(
  summary: PeriodSummary,
  hourlyRate: number = DEFAULT_HOURLY_RATE,
): string {
  const header = [
    'Tanggal',
    'Hari',
    'Bulan',
    'Tahun',
    'Jenis Lembur',
    'Durasi (Menit)',
    'Durasi',
    'Uang Lembur (Rp)',
    'Catatan',
    'Waktu Catat',
  ];
  const ordered = [...summary.periodEntries].sort((a, b) => a.dateStr.localeCompare(b.dateStr));

  const escapeCell = (val: string | number) => {
    const str = String(val);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = ordered.map((entry) => {
    const d = formatIndonesianDate(entry.dateStr);
    const pay = calculateOvertimePay(entry.durationMinutes, hourlyRate, entry.type);
    return [
      entry.dateStr,
      d.dayName,
      d.monthName,
      d.year,
      getOvertimeTypeLabel(entry.type),
      entry.durationMinutes,
      formatDuration(entry.durationMinutes),
      pay,
      entry.note || '-',
      formatClockTime(entry.createdAt),
    ]
      .map(escapeCell)
      .join(',');
  });

  return [header.join(','), ...rows].join('\n');
}
