import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarOff, Pencil, Search, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  calculateOvertimePay,
  formatClockTime,
  formatDurationMultiplierParts,
  formatIndonesianDate,
  formatRupiah,
  getOvertimeTypeLabel,
  type CutoffPeriod,
  type OvertimeEntry,
  type OvertimeType,
} from '../utils/overtime';

interface OvertimeHistoryListProps {
  entries: OvertimeEntry[];
  period: CutoffPeriod;
  hourlyRate: number;
  onEditEntry: (entry: OvertimeEntry) => void;
  onRequestDelete: (entry: OvertimeEntry) => void;
  onJumpToQuickLog: () => void;
}

type FilterMode = 'semua' | OvertimeType;

export function OvertimeHistoryList({
  entries,
  period,
  hourlyRate,
  onEditEntry,
  onRequestDelete,
  onJumpToQuickLog,
}: OvertimeHistoryListProps) {
  const [filterMode, setFilterMode] = useState<FilterMode>('semua');
  const [query, setQuery] = useState('');

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filterMode !== 'semua' && entry.type !== filterMode) return false;
      if (!q) return true;
      const dateInfo = formatIndonesianDate(entry.dateStr);
      const searchable = `${dateInfo.fullText} ${entry.note} ${getOvertimeTypeLabel(
        entry.type,
      )}`.toLowerCase();
      return searchable.includes(q);
    });
  }, [entries, filterMode, query]);

  return (
    <motion.section
      id="riwayat-lembur"
      aria-labelledby="heading-riwayat-lembur"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors duration-300 dark:border-slate-800/90 dark:bg-[#0D1424]/95 sm:p-6"
    >
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 dark:border-slate-800/80 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            id="heading-riwayat-lembur"
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl"
          >
            Riwayat Catatan Lembur
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Menampilkan catatan periode {period.label} <span aria-hidden="true">·</span>{' '}
            <span className="tabular-nums">{filteredEntries.length} catatan</span>
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div
            role="group"
            aria-label="Filter jenis lembur"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#111A2E]"
          >
            {(
              [
                { id: 'semua', label: 'Semua' },
                { id: 'mundur', label: 'Mundur' },
                { id: 'maju', label: 'Maju' },
                { id: 'libur', label: 'Hari Libur' },
              ] as const
            ).map((tab) => {
              const active = filterMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  aria-pressed={active}
                  className={`relative min-h-[36px] shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="history-filter-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      className="absolute inset-0 rounded-md bg-white shadow-xs dark:bg-slate-800"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Cari catatan atau tanggal lembur"
              placeholder="Cari hari, tanggal, catatan..."
              className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-teal-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:bg-[#0B1120] sm:w-60"
            />
          </div>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="py-12 text-center">
          <p className="font-display text-base font-semibold text-slate-800 dark:text-slate-100">
            Belum ada catatan lembur di periode ini
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Tekan tombol Lembur Mundur, Lembur Maju, atau Hari Libur di panel Catat Cepat untuk menyimpan lemburan pertama pada periode {period.shortLabel}.
          </p>
          <button
            type="button"
            onClick={onJumpToQuickLog}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300"
          >
            Catat Lembur Sekarang
          </button>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Tidak ada catatan lembur yang cocok dengan filter atau pencarian.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilterMode('semua');
              setQuery('');
            }}
            className="mt-3 min-h-[40px] rounded-lg border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-3 pr-4">Hari, Tanggal, Bulan, Tahun</th>
                  <th className="px-4 py-3">Jenis Lembur</th>
                  <th className="px-4 py-3 text-right">Durasi &amp; Uang Lembur</th>
                  <th className="px-4 py-3">Catatan &amp; Waktu Catat</th>
                  <th className="py-3 pl-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800/80">
                <AnimatePresence initial={false}>
                  {filteredEntries.map((entry) => {
                    const dateInfo = formatIndonesianDate(entry.dateStr);
                    const typeLabel = getOvertimeTypeLabel(entry.type);
                    const durParts = formatDurationMultiplierParts(entry.durationMinutes);
                    const payLabel = formatRupiah(
                      calculateOvertimePay(entry.durationMinutes, hourlyRate, entry.type),
                    );
                    const typeColorClass =
                      entry.type === 'mundur'
                        ? 'text-indigo-800 dark:text-indigo-300'
                        : entry.type === 'maju'
                          ? 'text-teal-800 dark:text-teal-300'
                          : 'text-amber-800 dark:text-amber-300';
                    return (
                      <motion.tr
                        key={entry.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="transition-colors hover:bg-slate-50/75 dark:hover:bg-slate-800/35"
                      >
                        <td className="py-3.5 pr-4 align-top">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {dateInfo.fullText}
                          </p>
                          <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                            {dateInfo.dayName} · Tgl {dateInfo.day} · {dateInfo.monthName} · {dateInfo.year}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${typeColorClass}`}>
                            {entry.type === 'mundur' ? (
                              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : entry.type === 'maju' ? (
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <CalendarOff className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{typeLabel}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right align-top whitespace-nowrap">
                          <p
                            className="font-mono font-semibold text-slate-900 tabular-nums dark:text-white"
                            aria-label={`${durParts.baseLabel}${durParts.multiplierText} (${durParts.multipliedLabel})`}
                          >
                            {durParts.baseLabel}
                            <sup className="ml-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                              {durParts.multiplierText}
                            </sup>
                          </p>
                          <p className="mt-0.5 font-mono text-xs tabular-nums">
                            <span className="text-slate-500 dark:text-slate-400">
                              {durParts.multipliedLabel} ·{' '}
                            </span>
                            <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                              {payLabel}
                            </span>
                          </p>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <p className="text-slate-700 dark:text-slate-200">
                            {entry.note ? (
                              entry.note
                            ) : (
                              <span className="text-slate-400 dark:text-slate-500">Tanpa catatan</span>
                            )}
                          </p>
                          <p className="mt-0.5 font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
                            Dicatat {formatClockTime(entry.createdAt)}
                          </p>
                        </td>
                        <td className="py-3.5 pl-4 text-right align-top">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEditEntry(entry)}
                              aria-label={`Ubah ${typeLabel} ${dateInfo.fullText}`}
                              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRequestDelete(entry)}
                              aria-label={`Hapus ${typeLabel} ${dateInfo.fullText}`}
                              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800/80 md:hidden">
            <AnimatePresence initial={false}>
              {filteredEntries.map((entry) => {
                const dateInfo = formatIndonesianDate(entry.dateStr);
                const typeLabel = getOvertimeTypeLabel(entry.type);
                const durParts = formatDurationMultiplierParts(entry.durationMinutes);
                const payLabel = formatRupiah(
                  calculateOvertimePay(entry.durationMinutes, hourlyRate, entry.type),
                );
                const typeColorClass =
                  entry.type === 'mundur'
                    ? 'text-indigo-800 dark:text-indigo-300'
                    : entry.type === 'maju'
                      ? 'text-teal-800 dark:text-teal-300'
                      : 'text-amber-800 dark:text-amber-300';
                return (
                  <motion.li
                    key={entry.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="py-4 first:pt-2 last:pb-0"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {dateInfo.fullText}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          <span className={`font-semibold ${typeColorClass}`}>{typeLabel}</span>{' '}
                          <span aria-hidden="true">·</span> Dicatat {formatClockTime(entry.createdAt)}
                        </p>
                        {entry.note && (
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                            {entry.note}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 text-right">
                        <p
                          className="font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-white"
                          aria-label={`${durParts.baseLabel}${durParts.multiplierText} (${durParts.multipliedLabel})`}
                        >
                          {durParts.baseLabel}
                          <sup className="ml-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            {durParts.multiplierText}
                          </sup>
                        </p>
                        <p className="mt-0.5 font-mono text-xs tabular-nums">
                          <span className="text-slate-500 dark:text-slate-400">
                            {durParts.multipliedLabel} ·{' '}
                          </span>
                          <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                            {payLabel}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="mt-2.5 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEditEntry(entry)}
                        aria-label={`Ubah ${typeLabel} ${dateInfo.fullText}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ubah</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDelete(entry)}
                        aria-label={`Hapus ${typeLabel} ${dateInfo.fullText}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-300 dark:hover:bg-rose-950/60"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </>
      )}
    </motion.section>
  );
}
