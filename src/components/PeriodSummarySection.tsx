import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Pencil } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  buildSummaryShareText,
  calculateMultipliedMinutes,
  calculateOvertimePay,
  DEFAULT_HOURLY_RATE,
  formatDuration,
  formatDurationCompact,
  formatIndonesianDate,
  formatRupiah,
  getCycleElapsedDays,
  getPeriodDays,
  type PeriodSummary,
} from '../utils/overtime';

interface PeriodSummarySectionProps {
  summary: PeriodSummary;
  hourlyRate: number;
  onUpdateHourlyRate: (rate: number) => void;
  todayStr: string;
  selectedDateStr: string;
  isCurrentPeriod: boolean;
  onShiftPeriod: (delta: number) => void;
  onResetToCurrentPeriod: () => void;
  onSelectDateStr: (dateStr: string) => void;
}

export function PeriodSummarySection({
  summary,
  hourlyRate,
  onUpdateHourlyRate,
  todayStr,
  selectedDateStr,
  isCurrentPeriod,
  onShiftPeriod,
  onResetToCurrentPeriod,
  onSelectDateStr,
}: PeriodSummarySectionProps) {
  const [copied, setCopied] = useState(false);
  const [editingRate, setEditingRate] = useState(false);
  const [rateDraft, setRateDraft] = useState(String(hourlyRate));

  const { period } = summary;
  const periodDays = getPeriodDays(period);
  const elapsedDays = getCycleElapsedDays(period, todayStr);
  const progressPct = Math.min(100, Math.round((elapsedDays / period.totalDaysInCycle) * 100));

  const mundurPay = calculateOvertimePay(summary.mundurMinutes, hourlyRate, 'mundur');
  const majuPay = calculateOvertimePay(summary.majuMinutes, hourlyRate, 'maju');
  const liburPay = calculateOvertimePay(summary.liburMinutes, hourlyRate, 'libur');
  const totalPay = mundurPay + majuPay + liburPay;
  const totalMultipliedMinutes = calculateMultipliedMinutes(summary.totalMinutes);

  const handleSaveRate = () => {
    const parsed = Math.max(0, Math.round(Number(rateDraft) || 0));
    onUpdateHourlyRate(parsed);
    setRateDraft(String(parsed));
    setEditingRate(false);
  };

  const handleCopySummary = async () => {
    const text = buildSummaryShareText(summary, hourlyRate);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <motion.section
      id="rekap-periode"
      aria-labelledby="heading-rekap-periode"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors duration-300 dark:border-slate-800/90 dark:bg-[#0D1424]/95 sm:p-6"
    >
      {/* Period Switcher Header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 dark:border-slate-800/80">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
              Perhitungan Periode 16–15 ({period.totalDaysInCycle} Hari)
            </p>
            <h2
              id="heading-rekap-periode"
              className="font-display mt-0.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl"
            >
              {period.label}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-150 hover:-translate-y-0.5 hover:bg-slate-50 hover:text-slate-900 active:translate-y-0 dark:border-slate-700 dark:bg-[#111A2E] dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                <span className="text-emerald-800 dark:text-emerald-300">Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Salin Rekap</span>
              </>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 dark:bg-[#111A2E]">
            <button
              type="button"
              onClick={() => onShiftPeriod(-1)}
              aria-label="Periode 16–15 sebelumnya"
              className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-slate-700 transition-colors hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="px-2.5 font-mono text-xs font-medium text-slate-700 tabular-nums whitespace-nowrap dark:text-slate-200">
              {period.shortLabel}
            </span>
            <button
              type="button"
              onClick={() => onShiftPeriod(1)}
              aria-label="Periode 16–15 berikutnya"
              className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-slate-700 transition-colors hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {!isCurrentPeriod && (
            <button
              type="button"
              onClick={onResetToCurrentPeriod}
              className="min-h-[40px] whitespace-nowrap rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-300 dark:hover:bg-teal-900/70"
            >
              Kembali ke Periode Aktif
            </button>
          )}
        </div>
      </div>

      {/* Summary Metric Cards */}
      <div className="mt-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/75 p-4 transition-colors dark:border-emerald-500/30 dark:bg-gradient-to-br dark:from-emerald-950/75 dark:via-teal-950/45 dark:to-[#0E1729]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                Total Uang Lembur
              </p>
              <button
                type="button"
                onClick={() => {
                  setRateDraft(String(hourlyRate));
                  setEditingRate((prev) => !prev);
                }}
                className="inline-flex min-h-[28px] items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
              >
                <Pencil className="h-3 w-3" aria-hidden="true" />
                <span>Ubah Tarif</span>
              </button>
            </div>
            <motion.p
              key={totalPay}
              data-testid="total-pay-value"
              initial={{ opacity: 0.65, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="font-display mt-1 text-2xl font-bold tracking-tight text-emerald-950 tabular-nums dark:text-emerald-200"
            >
              {formatRupiah(totalPay)}
            </motion.p>
            <p className="mt-1 text-xs text-emerald-800 tabular-nums dark:text-emerald-300/85">
              Tarif {formatRupiah(hourlyRate)} / jam × 2 ({formatRupiah(hourlyRate * 2)} / jam){' '}
              <span aria-hidden="true">·</span> Semua jenis
            </p>
            <AnimatePresence initial={false}>
              {editingRate && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="mt-3 flex flex-wrap items-center gap-2 border-t border-emerald-200/70 pt-3 dark:border-emerald-500/25"
                >
                  <label htmlFor="hourly-rate-input" className="sr-only">
                    Tarif lembur per jam (Rp)
                  </label>
                  <input
                    id="hourly-rate-input"
                    type="number"
                    min={0}
                    step={500}
                    value={rateDraft}
                    onChange={(e) => setRateDraft(e.target.value)}
                    className="min-h-[38px] w-32 rounded-lg border border-emerald-300 bg-white px-2.5 font-mono text-xs text-slate-900 tabular-nums focus:border-emerald-700 focus:outline-none dark:border-emerald-500/40 dark:bg-[#0B1120] dark:text-slate-100 dark:focus:border-emerald-400"
                  />
                  <button
                    type="button"
                    onClick={handleSaveRate}
                    className="min-h-[38px] rounded-lg bg-emerald-800 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                  >
                    Simpan
                  </button>
                  {hourlyRate !== DEFAULT_HOURLY_RATE && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateHourlyRate(DEFAULT_HOURLY_RATE);
                        setRateDraft(String(DEFAULT_HOURLY_RATE));
                        setEditingRate(false);
                      }}
                      className="min-h-[38px] rounded-lg px-2.5 py-1 text-xs font-medium text-emerald-900 hover:bg-emerald-100 dark:text-emerald-200 dark:hover:bg-emerald-900/50"
                    >
                      Reset 33.500
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="rounded-xl border border-slate-200/70 bg-slate-50 p-4 transition-colors dark:border-slate-800 dark:bg-[#111A2E]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Jam Lembur &amp; Siklus
            </p>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Total Dikali 2 (×2)
                </p>
                <motion.p
                  key={totalMultipliedMinutes}
                  data-testid="total-multiplied-duration-value"
                  initial={{ opacity: 0.65, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display mt-0.5 text-base font-bold text-slate-900 tabular-nums dark:text-white sm:text-lg"
                >
                  {formatDuration(totalMultipliedMinutes)}
                </motion.p>
              </div>
              <div className="border-l border-slate-200 pl-3 dark:border-slate-700/80">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Jam Asli (tanpa ×2)
                </p>
                <motion.p
                  key={summary.totalMinutes}
                  data-testid="total-duration-value"
                  initial={{ opacity: 0.65, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display mt-0.5 text-base font-bold text-slate-700 tabular-nums dark:text-teal-200 sm:text-lg"
                >
                  {formatDuration(summary.totalMinutes)}
                </motion.p>
              </div>
            </div>
            <p className="mt-1.5 text-xs text-slate-600 tabular-nums dark:text-slate-400">
              {summary.uniqueDaysCount} hari lembur <span aria-hidden="true">·</span> {summary.totalCount} catatan{' '}
              <span aria-hidden="true">·</span> Hari ke-{elapsedDays}/{period.totalDaysInCycle}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <motion.div
                initial={false}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-slate-800 dark:bg-gradient-to-r dark:from-teal-400 dark:to-emerald-400"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/65 p-4 transition-colors dark:border-indigo-500/30 dark:bg-indigo-950/35">
            <p className="text-xs font-medium text-indigo-800 dark:text-indigo-300">Lembur Mundur</p>
            <motion.p
              key={summary.mundurMinutes}
              data-testid="mundur-duration-value"
              initial={{ opacity: 0.65, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              className="font-display mt-1 text-lg font-bold tracking-tight text-indigo-950 tabular-nums dark:text-indigo-100"
            >
              {formatDuration(summary.mundurMinutes)}
            </motion.p>
            <p className="mt-1 font-mono text-xs font-semibold text-indigo-900 tabular-nums dark:text-indigo-200">
              {formatRupiah(mundurPay)}
            </p>
            <p className="mt-0.5 text-[11px] text-indigo-700 tabular-nums dark:text-indigo-300/80">
              {summary.mundurCount} kali tercatat · Tarif 2×
            </p>
          </div>

          <div className="rounded-xl border border-teal-200/70 bg-teal-50/65 p-4 transition-colors dark:border-teal-500/30 dark:bg-teal-950/35">
            <p className="text-xs font-medium text-teal-800 dark:text-teal-300">Lembur Maju</p>
            <motion.p
              key={summary.majuMinutes}
              data-testid="maju-duration-value"
              initial={{ opacity: 0.65, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              className="font-display mt-1 text-lg font-bold tracking-tight text-teal-950 tabular-nums dark:text-teal-100"
            >
              {formatDuration(summary.majuMinutes)}
            </motion.p>
            <p className="mt-1 font-mono text-xs font-semibold text-teal-900 tabular-nums dark:text-teal-200">
              {formatRupiah(majuPay)}
            </p>
            <p className="mt-0.5 text-[11px] text-teal-700 tabular-nums dark:text-teal-300/80">
              {summary.majuCount} kali tercatat · Tarif 2×
            </p>
          </div>

          <div className="rounded-xl border border-amber-200/70 bg-amber-50/75 p-4 transition-colors dark:border-amber-500/30 dark:bg-amber-950/30">
            <p className="text-xs font-medium text-amber-900 dark:text-amber-300">Lembur Hari Libur</p>
            <motion.p
              key={summary.liburMinutes}
              data-testid="libur-duration-value"
              initial={{ opacity: 0.65, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              className="font-display mt-1 text-lg font-bold tracking-tight text-amber-950 tabular-nums dark:text-amber-100"
            >
              {formatDuration(summary.liburMinutes)}
            </motion.p>
            <p className="mt-1 font-mono text-xs font-semibold text-amber-950 tabular-nums dark:text-amber-200">
              {formatRupiah(liburPay)}
            </p>
            <p className="mt-0.5 text-[11px] text-amber-800 tabular-nums dark:text-amber-300/80">
              {summary.liburCount} kali tercatat · Tarif 2×
            </p>
          </div>
        </div>
      </div>

      {/* 30-Day 16–15 Grid */}
      <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800/80">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Kalender Harian ({period.totalDaysInCycle} Hari: Tgl 16–15)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ketuk tanggal untuk memilih / mengisi lembur
          </p>
        </div>

        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
          {periodDays.map((dateStr) => {
            const parts = formatIndonesianDate(dateStr);
            const dayData = summary.dailyMap[dateStr];
            const isSelected = dateStr === selectedDateStr;
            const isToday = dateStr === todayStr;
            const hasOvertime = Boolean(dayData && dayData.totalMinutes > 0);
            const showMonthTag = parts.day === 16 || parts.day === 1;

            return (
              <motion.button
                key={dateStr}
                type="button"
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.12 }}
                onClick={() => onSelectDateStr(dateStr)}
                aria-label={`${parts.fullText}${
                  hasOvertime ? `, lembur ${formatDuration(dayData.totalMinutes)}` : ', belum ada lembur'
                }`}
                aria-pressed={isSelected}
                className={`flex min-h-[60px] flex-col items-start justify-between rounded-xl border p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-teal-400 dark:bg-gradient-to-br dark:from-teal-400 dark:to-emerald-400 dark:text-slate-950'
                    : hasOvertime
                      ? 'border-teal-300 bg-teal-50/70 text-slate-900 hover:border-teal-500 dark:border-teal-500/45 dark:bg-teal-950/45 dark:text-teal-100 dark:hover:border-teal-400/70'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111A2E]/75 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800/80'
                }`}
              >
                <div className="flex w-full items-baseline justify-between gap-1">
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    {parts.day}
                    {showMonthTag ? ` ${parts.shortMonthName}` : ''}
                  </span>
                  <span
                    className={`text-[10px] ${
                      isSelected
                        ? 'text-slate-300 dark:text-slate-900/80'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {parts.shortDayName}
                  </span>
                </div>

                <div className="mt-1 w-full">
                  {hasOvertime ? (
                    <span
                      className={`font-mono text-[11px] font-semibold tabular-nums ${
                        isSelected
                          ? 'text-teal-300 dark:text-slate-950'
                          : 'text-teal-800 dark:text-teal-300'
                      }`}
                    >
                      {formatDurationCompact(dayData.totalMinutes)}
                    </span>
                  ) : isToday ? (
                    <span
                      className={`text-[10px] font-medium ${
                        isSelected
                          ? 'text-slate-300 dark:text-slate-900/85'
                          : 'text-slate-500 dark:text-teal-300'
                      }`}
                    >
                      Hari ini
                    </span>
                  ) : (
                    <span
                      className={`text-[10px] ${
                        isSelected
                          ? 'text-slate-400 dark:text-slate-900/60'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    >
                      —
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
