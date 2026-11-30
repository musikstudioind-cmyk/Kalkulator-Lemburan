import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCsvContent,
  buildSummaryShareText,
  calculateOvertimePay,
  calculatePeriodSummary,
  DEFAULT_HOURLY_RATE,
  formatDuration,
  formatDurationCompact,
  formatIndonesianDate,
  formatRupiah,
  getCutoffPeriodForDate,
  getCycleElapsedDays,
  getPeriodDays,
  isDateInPeriod,
  shiftCutoffPeriod,
  type OvertimeEntry,
} from './overtime';

test('getCutoffPeriodForDate resolves 16-15 cycle boundaries accurately', () => {
  const p15 = getCutoffPeriodForDate('2026-11-15');
  assert.equal(p15.startDateStr, '2026-10-16');
  assert.equal(p15.endDateStr, '2026-11-15');
  assert.equal(p15.label, '16 Oktober – 15 November 2026');
  assert.equal(p15.totalDaysInCycle, 31);

  const p16 = getCutoffPeriodForDate('2026-11-16');
  assert.equal(p16.startDateStr, '2026-11-16');
  assert.equal(p16.endDateStr, '2026-12-15');
  assert.equal(p16.label, '16 November – 15 Desember 2026');
  assert.equal(p16.totalDaysInCycle, 30);

  const p28 = getCutoffPeriodForDate('2026-11-28');
  assert.equal(p28.startDateStr, '2026-11-16');
  assert.equal(p28.endDateStr, '2026-12-15');
});

test('getCutoffPeriodForDate handles year boundary December-January', () => {
  const dec20 = getCutoffPeriodForDate('2026-12-20');
  assert.equal(dec20.startDateStr, '2026-12-16');
  assert.equal(dec20.endDateStr, '2027-01-15');
  assert.equal(dec20.label, '16 Desember 2026 – 15 Januari 2027');

  const jan05 = getCutoffPeriodForDate('2027-01-05');
  assert.equal(jan05.startDateStr, '2026-12-16');
  assert.equal(jan05.endDateStr, '2027-01-15');
});

test('shiftCutoffPeriod navigates across months and years', () => {
  const novDec = getCutoffPeriodForDate('2026-11-28');
  const next = shiftCutoffPeriod(novDec, 1);
  assert.equal(next.startDateStr, '2026-12-16');
  assert.equal(next.endDateStr, '2027-01-15');

  const prev = shiftCutoffPeriod(novDec, -1);
  assert.equal(prev.startDateStr, '2026-10-16');
  assert.equal(prev.endDateStr, '2026-11-15');
});

test('getPeriodDays generates exact sequence from 16th to 15th', () => {
  const novDec = getCutoffPeriodForDate('2026-11-28');
  const days = getPeriodDays(novDec);
  assert.equal(days.length, 30);
  assert.equal(days[0], '2026-11-16');
  assert.equal(days[14], '2026-11-30');
  assert.equal(days[15], '2026-12-01');
  assert.equal(days[29], '2026-12-15');
});

test('formatIndonesianDate formats day, date, month, year', () => {
  const parts = formatIndonesianDate('2026-11-28');
  assert.equal(parts.dayName, 'Sabtu');
  assert.equal(parts.day, 28);
  assert.equal(parts.monthName, 'November');
  assert.equal(parts.year, 2026);
  assert.equal(parts.fullText, 'Sabtu, 28 November 2026');
});

test('formatDuration handles 3 jam and 3 jam 30 menit cleanly', () => {
  assert.equal(formatDuration(180), '3 jam');
  assert.equal(formatDuration(210), '3 jam 30 menit');
  assert.equal(formatDuration(45), '45 menit');
  assert.equal(formatDuration(0), '0 jam');
  assert.equal(formatDurationCompact(210), '3j 30m');
  assert.equal(formatDurationCompact(180), '3j');
});

test('calculatePeriodSummary aggregates only entries inside 16-15 cutoff', () => {
  const period = getCutoffPeriodForDate('2026-11-28'); // 2026-11-16 to 2026-12-15
  const entries: OvertimeEntry[] = [
    {
      id: '1',
      dateStr: '2026-11-15', // previous period -> excluded
      type: 'mundur',
      durationMinutes: 180,
      note: 'Periode lama',
      createdAt: '2026-11-15T17:00:00.000Z',
    },
    {
      id: '2',
      dateStr: '2026-11-16', // included
      type: 'mundur',
      durationMinutes: 180,
      note: 'Awal periode',
      createdAt: '2026-11-16T20:00:00.000Z',
    },
    {
      id: '3',
      dateStr: '2026-11-28', // included
      type: 'mundur',
      durationMinutes: 210,
      note: 'Mundur 3.5 jam',
      createdAt: '2026-11-28T21:30:00.000Z',
    },
    {
      id: '4',
      dateStr: '2026-11-28', // same day, Lembur Maju -> included
      type: 'maju',
      durationMinutes: 120,
      note: 'Masuk awal',
      createdAt: '2026-11-28T06:00:00.000Z',
    },
    {
      id: '4b',
      dateStr: '2026-11-29', // Sunday holiday overtime -> included
      type: 'libur',
      durationMinutes: 480,
      note: 'Masuk hari Minggu',
      createdAt: '2026-11-29T08:00:00.000Z',
    },
    {
      id: '5',
      dateStr: '2026-12-16', // next period -> excluded
      type: 'maju',
      durationMinutes: 60,
      note: 'Periode baru',
      createdAt: '2026-12-16T06:00:00.000Z',
    },
  ];

  const summary = calculatePeriodSummary(entries, period);
  assert.equal(summary.totalCount, 4);
  assert.equal(summary.totalMinutes, 990); // 180 + 210 + 120 + 480 = 16 jam 30 menit
  assert.equal(summary.mundurMinutes, 390);
  assert.equal(summary.mundurCount, 2);
  assert.equal(summary.majuMinutes, 120);
  assert.equal(summary.majuCount, 1);
  assert.equal(summary.liburMinutes, 480);
  assert.equal(summary.liburCount, 1);
  assert.equal(summary.uniqueDaysCount, 3); // 16 Nov, 28 Nov, 29 Nov
  assert.equal(isDateInPeriod('2026-12-15', period), true);
  assert.equal(isDateInPeriod('2026-12-16', period), false);
  assert.equal(getCycleElapsedDays(period, '2026-11-28'), 13);

  const shareText = buildSummaryShareText(summary);
  assert.ok(shareText.includes('16 jam 30 menit'));
  assert.ok(shareText.includes('Lembur Hari Libur: 8 jam'));
  assert.ok(shareText.includes('Rp 552.750'));
  assert.ok(shareText.includes('Sabtu, 28 November 2026'));

  const csv = buildCsvContent(summary);
  assert.ok(csv.includes('Tanggal,Hari,Bulan,Tahun,Jenis Lembur,Durasi (Menit),Durasi,Uang Lembur (Rp)'));
  assert.ok(csv.includes('2026-11-28,Sabtu,November,2026,Lembur Mundur,210,3 jam 30 menit,117250'));
  assert.ok(csv.includes('2026-11-29,Minggu,November,2026,Lembur Hari Libur,480,8 jam,268000'));
});

test('calculateOvertimePay and formatRupiah compute 33.500/hour accurately across all types', () => {
  assert.equal(DEFAULT_HOURLY_RATE, 33500);
  assert.equal(calculateOvertimePay(180), 100500); // 3 jam
  assert.equal(calculateOvertimePay(210), 117250); // 3 jam 30 menit
  assert.equal(calculateOvertimePay(480), 268000); // 8 jam
  assert.equal(calculateOvertimePay(990), 552750); // 16 jam 30 menit
  assert.equal(formatRupiah(33500), 'Rp 33.500');
  assert.equal(formatRupiah(552750), 'Rp 552.750');
});
