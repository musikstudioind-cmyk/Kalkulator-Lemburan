import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CalendarOff,
  Check,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  formatDuration,
  formatIndonesianDate,
  getCutoffPeriodForDate,
  type OvertimeEntry,
  type OvertimeType,
} from '../utils/overtime';

interface QuickLogPanelProps {
  todayStr: string;
  selectedDateStr: string;
  onSelectDateStr: (dateStr: string) => void;
  onQuickLog: (params: {
    dateStr: string;
    type: OvertimeType;
    durationMinutes: number;
    note: string;
  }) => void;
  lastActionFeedback: {
    entry: OvertimeEntry;
    message: string;
  } | null;
  onUndoLastAction: () => void;
}

const MUNDUR_PRESETS = [
  { label: 'Mundur 3 Jam', minutes: 180, detail: '3 jam (180 menit)' },
  { label: 'Mundur 3 Jam 30 Menit', minutes: 210, detail: '3 jam 30 menit (210 menit)' },
] as const;

const MAJU_PRESETS = [
  { label: 'Maju 1 Jam', minutes: 60 },
  { label: 'Maju 2 Jam', minutes: 120 },
  { label: 'Maju 3 Jam', minutes: 180 },
  { label: 'Maju 3 Jam 30 Menit', minutes: 210 },
] as const;

const LIBUR_PRESETS = [
  { label: 'Libur 4 Jam', minutes: 240 },
  { label: 'Libur 7 Jam', minutes: 420 },
  { label: 'Libur 8 Jam', minutes: 480 },
  { label: 'Libur 10 Jam', minutes: 600 },
] as const;

export function QuickLogPanel({
  todayStr,
  selectedDateStr,
  onSelectDateStr,
  onQuickLog,
  lastActionFeedback,
  onUndoLastAction,
}: QuickLogPanelProps) {
  const [note, setNote] = useState('');
  const [showCustomMaju, setShowCustomMaju] = useState(false);
  const [showCustomMundur, setShowCustomMundur] = useState(false);
  const [showCustomLibur, setShowCustomLibur] = useState(false);
  const [customMajuHours, setCustomMajuHours] = useState('1');
  const [customMajuMinutes, setCustomMajuMinutes] = useState('30');
  const [customMundurHours, setCustomMundurHours] = useState('2');
  const [customMundurMinutes, setCustomMundurMinutes] = useState('0');
  const [customLiburHours, setCustomLiburHours] = useState('5');
  const [customLiburMinutes, setCustomLiburMinutes] = useState('0');
  const [validationError, setValidationError] = useState<string | null>(null);

  const selectedDateInfo = formatIndonesianDate(selectedDateStr);
  const selectedPeriod = getCutoffPeriodForDate(selectedDateStr);
  const isTodaySelected = selectedDateStr === todayStr;

  const handlePresetTap = (type: OvertimeType, durationMinutes: number) => {
    setValidationError(null);
    onQuickLog({
      dateStr: selectedDateStr,
      type,
      durationMinutes,
      note: note.trim(),
    });
    setNote('');
  };

  const handleCustomSubmit = (type: OvertimeType) => {
    const hRaw =
      type === 'maju'
        ? customMajuHours
        : type === 'mundur'
          ? customMundurHours
          : customLiburHours;
    const mRaw =
      type === 'maju'
        ? customMajuMinutes
        : type === 'mundur'
          ? customMundurMinutes
          : customLiburMinutes;
    const hours = Math.max(0, Math.floor(Number(hRaw) || 0));
    const minutes = Math.max(0, Math.floor(Number(mRaw) || 0));
    const totalMinutes = hours * 60 + minutes;

    if (totalMinutes <= 0 || totalMinutes > 1440) {
      setValidationError('Masukkan durasi lembur antara 1 menit hingga 24 jam.');
      return;
    }

    setValidationError(null);
    onQuickLog({
      dateStr: selectedDateStr,
      type,
      durationMinutes: totalMinutes,
      note: note.trim(),
    });
    setNote('');
    if (type === 'maju') setShowCustomMaju(false);
    if (type === 'mundur') setShowCustomMundur(false);
    if (type === 'libur') setShowCustomLibur(false);
  };

  return (
    <motion.section
      id="catat-cepat"
      aria-labelledby="heading-catat-cepat"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors duration-300 dark:border-slate-800/90 dark:bg-[#0D1424]/95 sm:p-6"
    >
      <div className="border-b border-slate-100 pb-3.5 dark:border-slate-800/80">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1
            id="heading-catat-cepat"
            className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
          >
            Catat Lembur Cepat
          </h1>
          <span className="font-mono text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap dark:text-slate-400">
            Siklus {selectedPeriod.shortLabel}
          </span>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Tekan sekali untuk langsung mencatat &amp; menyimpan lembur ke periode 16–15.
        </p>
      </div>

      <AnimatePresence initial={false}>
        {lastActionFeedback && (
          <motion.div
            key={lastActionFeedback.entry.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-200/70 bg-emerald-50 px-3.5 py-2.5 dark:border-emerald-500/30 dark:bg-emerald-950/50"
          >
            <div className="flex min-w-0 items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
              <div className="min-w-0 text-xs leading-snug text-emerald-950 dark:text-emerald-100">
                <p className="font-semibold">{lastActionFeedback.message}</p>
                <p className="text-emerald-800 dark:text-emerald-300">
                  {formatIndonesianDate(lastActionFeedback.entry.dateStr).fullText}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onUndoLastAction}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-900/50 dark:text-emerald-100 dark:hover:bg-emerald-800/60"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Batalkan</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tanggal, Hari, Bulan, Tahun Selector */}
      <div className="mt-4 space-y-3.5">
        <div className="rounded-xl border border-slate-200/70 bg-slate-50 p-3.5 transition-colors dark:border-slate-800 dark:bg-[#111A2E]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="tanggal-lembur-input"
              className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              <CalendarDays className="h-4 w-4 shrink-0 text-slate-500 dark:text-teal-300" aria-hidden="true" />
              <span>Tanggal Lembur (Hari, Tgl, Bulan, Tahun)</span>
            </label>
            {!isTodaySelected && (
              <button
                type="button"
                onClick={() => onSelectDateStr(todayStr)}
                className="min-h-[32px] whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-teal-700 dark:text-teal-300 dark:hover:bg-teal-950/60"
              >
                Hari Ini
              </button>
            )}
          </div>

          <div className="mt-2 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                {selectedDateInfo.fullText}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {selectedDateInfo.dayName} <span aria-hidden="true">·</span> Tgl {selectedDateInfo.day}{' '}
                <span aria-hidden="true">·</span> {selectedDateInfo.monthName}{' '}
                <span aria-hidden="true">·</span> {selectedDateInfo.year}
                {isTodaySelected ? ' · Hari ini' : ''}
              </p>
            </div>
            <input
              id="tanggal-lembur-input"
              type="date"
              value={selectedDateStr}
              onChange={(e) => {
                if (e.target.value) {
                  onSelectDateStr(e.target.value);
                }
              }}
              className="min-h-[44px] w-full shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums transition-colors focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-100 dark:focus:border-teal-400 dark:focus:ring-teal-400/20 sm:w-auto"
            />
          </div>
        </div>

        {/* Catatan Opsional */}
        <div>
          <label
            htmlFor="catatan-lembur-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Keterangan / Catatan (opsional)
          </label>
          <input
            id="catatan-lembur-input"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Contoh: Kejar target produksi, tutup shift malam"
            maxLength={120}
            className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-400/20"
          />
        </div>
      </div>

      {/* Opsi 1: Lembur Mundur */}
      <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800/80">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4 shrink-0 text-indigo-700 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="font-display whitespace-nowrap text-base font-bold text-slate-900 dark:text-white">
              Lembur Mundur
            </h2>
          </div>
          <span className="whitespace-nowrap text-xs font-medium text-indigo-800 dark:text-indigo-300">
            Tarif 2× · 1x tekan
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {MUNDUR_PRESETS.map((preset) => (
            <motion.button
              key={preset.minutes}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => handlePresetTap('mundur', preset.minutes)}
              className="flex min-h-[60px] w-full flex-col items-start justify-center rounded-xl border border-indigo-200 bg-indigo-50/75 px-4 py-2.5 text-left transition-colors duration-150 hover:border-indigo-400 hover:bg-indigo-100/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:border-indigo-500/35 dark:bg-indigo-950/45 dark:hover:border-indigo-400/70 dark:hover:bg-indigo-900/50 dark:focus-visible:outline-indigo-400"
            >
              <span className="font-display whitespace-nowrap text-sm font-bold text-indigo-950 dark:text-indigo-100">
                {preset.label}
              </span>
              <span className="mt-0.5 font-mono text-xs text-indigo-700 tabular-nums dark:text-indigo-300">
                {preset.detail}
              </span>
            </motion.button>
          ))}
        </div>

        <div className="mt-2">
          <button
            type="button"
            onClick={() => setShowCustomMundur((prev) => !prev)}
            aria-expanded={showCustomMundur}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          >
            {showCustomMundur ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>Atur jam lembur mundur lainnya</span>
          </button>

          <AnimatePresence initial={false}>
            {showCustomMundur && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="mt-2 flex flex-wrap items-end gap-3 rounded-xl bg-slate-50 p-3.5 dark:bg-[#111A2E]"
              >
                <div>
                  <label
                    htmlFor="custom-mundur-jam"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Jam
                  </label>
                  <input
                    id="custom-mundur-jam"
                    type="number"
                    min={0}
                    max={24}
                    value={customMundurHours}
                    onChange={(e) => setCustomMundurHours(e.target.value)}
                    className="mt-1 min-h-[44px] w-20 rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums focus:border-indigo-700 focus:outline-none dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-100 dark:focus:border-indigo-400"
                  />
                </div>
                <div>
                  <label
                    htmlFor="custom-mundur-menit"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Menit
                  </label>
                  <input
                    id="custom-mundur-menit"
                    type="number"
                    min={0}
                    max={59}
                    value={customMundurMinutes}
                    onChange={(e) => setCustomMundurMinutes(e.target.value)}
                    className="mt-1 min-h-[44px] w-20 rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums focus:border-indigo-700 focus:outline-none dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-100 dark:focus:border-indigo-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleCustomSubmit('mundur')}
                  className="min-h-[44px] whitespace-nowrap rounded-lg bg-indigo-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-800 active:scale-[0.98] dark:bg-indigo-500 dark:text-white dark:hover:bg-indigo-400"
                >
                  Simpan Lembur Mundur
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Opsi 2: Lembur Maju */}
      <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800/80">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ArrowRight className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <h2 className="font-display whitespace-nowrap text-base font-bold text-slate-900 dark:text-white">
              Lembur Maju
            </h2>
          </div>
          <span className="whitespace-nowrap text-xs font-medium text-teal-800 dark:text-teal-300">
            Tarif 2× · 1x tekan
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          {MAJU_PRESETS.map((preset) => (
            <motion.button
              key={preset.minutes}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => handlePresetTap('maju', preset.minutes)}
              className="flex min-h-[56px] w-full flex-col items-start justify-center rounded-xl border border-teal-200 bg-teal-50/75 px-3.5 py-2.5 text-left transition-colors duration-150 hover:border-teal-400 hover:bg-teal-100/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:border-teal-500/35 dark:bg-teal-950/45 dark:hover:border-teal-400/70 dark:hover:bg-teal-900/50 dark:focus-visible:outline-teal-400"
            >
              <span className="font-display text-sm font-bold text-teal-950 dark:text-teal-100">
                {preset.label}
              </span>
              <span className="mt-0.5 font-mono text-xs text-teal-800 tabular-nums dark:text-teal-300">
                {formatDuration(preset.minutes)}
              </span>
            </motion.button>
          ))}
        </div>

        <div className="mt-2">
          <button
            type="button"
            onClick={() => setShowCustomMaju((prev) => !prev)}
            aria-expanded={showCustomMaju}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          >
            {showCustomMaju ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>Atur jam lembur maju lainnya</span>
          </button>

          <AnimatePresence initial={false}>
            {showCustomMaju && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="mt-2 flex flex-wrap items-end gap-3 rounded-xl bg-slate-50 p-3.5 dark:bg-[#111A2E]"
              >
                <div>
                  <label
                    htmlFor="custom-maju-jam"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Jam
                  </label>
                  <input
                    id="custom-maju-jam"
                    type="number"
                    min={0}
                    max={24}
                    value={customMajuHours}
                    onChange={(e) => setCustomMajuHours(e.target.value)}
                    className="mt-1 min-h-[44px] w-20 rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-100 dark:focus:border-teal-400"
                  />
                </div>
                <div>
                  <label
                    htmlFor="custom-maju-menit"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Menit
                  </label>
                  <input
                    id="custom-maju-menit"
                    type="number"
                    min={0}
                    max={59}
                    value={customMajuMinutes}
                    onChange={(e) => setCustomMajuMinutes(e.target.value)}
                    className="mt-1 min-h-[44px] w-20 rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-100 dark:focus:border-teal-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleCustomSubmit('maju')}
                  className="min-h-[44px] whitespace-nowrap rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 active:scale-[0.98] dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                >
                  Simpan Lembur Maju
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Opsi 3: Lembur Hari Libur */}
      <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800/80">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarOff className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <h2 className="font-display whitespace-nowrap text-base font-bold text-slate-900 dark:text-white">
              Lembur Hari Libur
            </h2>
          </div>
          <span className="whitespace-nowrap text-xs font-medium text-amber-800 dark:text-amber-300">
            Tarif 2× · 1x tekan
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          {LIBUR_PRESETS.map((preset) => (
            <motion.button
              key={preset.minutes}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => handlePresetTap('libur', preset.minutes)}
              className="flex min-h-[56px] w-full flex-col items-start justify-center rounded-xl border border-amber-200 bg-amber-50/75 px-3.5 py-2.5 text-left transition-colors duration-150 hover:border-amber-400 hover:bg-amber-100/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 dark:border-amber-500/35 dark:bg-amber-950/40 dark:hover:border-amber-400/70 dark:hover:bg-amber-900/45 dark:focus-visible:outline-amber-400"
            >
              <span className="font-display text-sm font-bold text-amber-950 dark:text-amber-100">
                {preset.label}
              </span>
              <span className="mt-0.5 font-mono text-xs text-amber-800 tabular-nums dark:text-amber-300">
                {formatDuration(preset.minutes)}
              </span>
            </motion.button>
          ))}
        </div>

        <div className="mt-2">
          <button
            type="button"
            onClick={() => setShowCustomLibur((prev) => !prev)}
            aria-expanded={showCustomLibur}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          >
            {showCustomLibur ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>Atur jam lembur hari libur lainnya</span>
          </button>

          <AnimatePresence initial={false}>
            {showCustomLibur && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="mt-2 flex flex-wrap items-end gap-3 rounded-xl bg-slate-50 p-3.5 dark:bg-[#111A2E]"
              >
                <div>
                  <label
                    htmlFor="custom-libur-jam"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Jam
                  </label>
                  <input
                    id="custom-libur-jam"
                    type="number"
                    min={0}
                    max={24}
                    value={customLiburHours}
                    onChange={(e) => setCustomLiburHours(e.target.value)}
                    className="mt-1 min-h-[44px] w-20 rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums focus:border-amber-700 focus:outline-none dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-100 dark:focus:border-amber-400"
                  />
                </div>
                <div>
                  <label
                    htmlFor="custom-libur-menit"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Menit
                  </label>
                  <input
                    id="custom-libur-menit"
                    type="number"
                    min={0}
                    max={59}
                    value={customLiburMinutes}
                    onChange={(e) => setCustomLiburMinutes(e.target.value)}
                    className="mt-1 min-h-[44px] w-20 rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums focus:border-amber-700 focus:outline-none dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-100 dark:focus:border-amber-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleCustomSubmit('libur')}
                  className="min-h-[44px] whitespace-nowrap rounded-lg bg-amber-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-800 active:scale-[0.98] dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                >
                  Simpan Lembur Hari Libur
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {validationError && (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-200"
        >
          {validationError}
        </p>
      )}
    </motion.section>
  );
}
