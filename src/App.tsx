import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarRange, Clock, ListChecks, Moon, Sun } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { EditEntryModal } from './components/EditEntryModal';
import { OvertimeHistoryList } from './components/OvertimeHistoryList';
import { OvertimeToast, playNotificationFeedback } from './components/OvertimeToast';
import { PeriodSummarySection } from './components/PeriodSummarySection';
import { QuickLogPanel } from './components/QuickLogPanel';
import { TopBar } from './components/TopBar';
import {
  buildCsvContent,
  calculateOvertimePay,
  calculatePeriodSummary,
  formatDuration,
  formatIndonesianDate,
  formatRupiah,
  getCutoffPeriodForDate,
  getOvertimeTypeLabel,
  shiftCutoffPeriod,
  toDateStr,
  type CutoffPeriod,
  type OvertimeEntry,
  type OvertimeType,
} from './utils/overtime';
import {
  generateEntryId,
  loadEntries,
  loadHourlyRate,
  loadThemeMode,
  saveEntries,
  saveHourlyRate,
  saveThemeMode,
  type ThemeMode,
} from './utils/storage';

export default function App() {
  const [todayStr] = useState(() => toDateStr(new Date()));
  const [entries, setEntries] = useState<OvertimeEntry[]>(() => loadEntries());
  const [hourlyRate, setHourlyRate] = useState<number>(() => loadHourlyRate());
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemeMode());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(todayStr);
  const [activePeriod, setActivePeriod] = useState<CutoffPeriod>(() =>
    getCutoffPeriodForDate(todayStr),
  );
  const [editingEntry, setEditingEntry] = useState<OvertimeEntry | null>(null);
  const [deletingEntry, setDeletingEntry] = useState<OvertimeEntry | null>(null);
  const [lastActionFeedback, setLastActionFeedback] = useState<{
    entry: OvertimeEntry;
    message: string;
  } | null>(null);
  const [toastNotification, setToastNotification] = useState<{
    id: number;
    entry: OvertimeEntry;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const currentPeriod = useMemo(() => getCutoffPeriodForDate(todayStr), [todayStr]);
  const isCurrentPeriod = activePeriod.startDateStr === currentPeriod.startDateStr;
  const todayFormatted = useMemo(() => formatIndonesianDate(todayStr).fullText, [todayStr]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveThemeMode(theme);
  }, [theme]);

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  useEffect(() => {
    saveHourlyRate(hourlyRate);
  }, [hourlyRate]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const summary = useMemo(
    () => calculatePeriodSummary(entries, activePeriod),
    [entries, activePeriod],
  );

  const handleSelectDateStr = (nextDateStr: string) => {
    setSelectedDateStr(nextDateStr);
    const targetPeriod = getCutoffPeriodForDate(nextDateStr);
    if (targetPeriod.startDateStr !== activePeriod.startDateStr) {
      setActivePeriod(targetPeriod);
    }
  };

  const triggerNotification = (entry: OvertimeEntry) => {
    playNotificationFeedback();
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastNotification({ id: Date.now(), entry });
    toastTimerRef.current = window.setTimeout(() => {
      setToastNotification(null);
      toastTimerRef.current = null;
    }, 5000);
  };

  const handleQuickLog = ({
    dateStr,
    type,
    durationMinutes,
    note,
  }: {
    dateStr: string;
    type: OvertimeType;
    durationMinutes: number;
    note: string;
  }) => {
    const newEntry: OvertimeEntry = {
      id: generateEntryId(),
      dateStr,
      type,
      durationMinutes,
      note,
      createdAt: new Date().toISOString(),
    };

    setEntries((prev) => [newEntry, ...prev]);

    const targetPeriod = getCutoffPeriodForDate(dateStr);
    setActivePeriod(targetPeriod);

    const jenisLabel = getOvertimeTypeLabel(type);
    const payLabel = formatRupiah(calculateOvertimePay(durationMinutes, hourlyRate, type));
    setLastActionFeedback({
      entry: newEntry,
      message: `Tersimpan: ${jenisLabel} ${formatDuration(durationMinutes)} (${payLabel})`,
    });
    triggerNotification(newEntry);
  };

  const handleUndoLastAction = () => {
    const targetId = toastNotification?.entry.id ?? lastActionFeedback?.entry.id;
    if (!targetId) return;
    setEntries((prev) => prev.filter((item) => item.id !== targetId));
    setLastActionFeedback(null);
    setToastNotification(null);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  };

  const handleConfirmDeleteEntry = (entryId: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== entryId));
    setDeletingEntry(null);
    if (lastActionFeedback?.entry.id === entryId) {
      setLastActionFeedback(null);
    }
    if (toastNotification?.entry.id === entryId) {
      setToastNotification(null);
    }
  };

  const handleSaveEditedEntry = (updated: OvertimeEntry) => {
    setEntries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    setEditingEntry(null);
    setActivePeriod(getCutoffPeriodForDate(updated.dateStr));
  };

  const handleShiftPeriod = (delta: number) => {
    setActivePeriod((prev) => shiftCutoffPeriod(prev, delta));
  };

  const handleResetToCurrentPeriod = () => {
    setActivePeriod(currentPeriod);
  };

  const handleExportCsv = () => {
    const csv = buildCsvContent(summary, hourlyRate);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rekap-lembur-${activePeriod.startDateStr}-sd-${activePeriod.endDateStr}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleJumpToQuickLog = () => {
    document.getElementById('catat-cepat')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-slate-50 pb-20 text-slate-900 transition-colors duration-300 dark:bg-[#070B14] dark:text-slate-100 md:pb-12">
        {/* Ambient Midnight Glow Backdrop (Dark Mode) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden opacity-0 transition-opacity duration-500 dark:opacity-100"
        >
          <div className="absolute -top-40 -left-32 h-[460px] w-[460px] rounded-full bg-teal-500/12 blur-3xl" />
          <div className="absolute -top-24 right-0 h-[420px] w-[420px] rounded-full bg-indigo-500/14 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-[340px] w-[520px] rounded-full bg-emerald-500/8 blur-3xl" />
        </div>

        <TopBar
          onExportCsv={handleExportCsv}
          hasEntriesInPeriod={summary.periodEntries.length > 0}
        />

        <OvertimeToast
          notification={toastNotification}
          hourlyRate={hourlyRate}
          onUndo={handleUndoLastAction}
          onDismiss={() => setToastNotification(null)}
        />

        <main className="relative z-10 mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          {/* Workspace Toolbar: Today Context + Light/Dark Theme Switch */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
              Hari ini: <span className="font-semibold text-slate-800 dark:text-slate-200">{todayFormatted}</span>
              <span aria-hidden="true"> · </span>
              Siklus aktif {currentPeriod.shortLabel}
            </p>

            <div
              role="group"
              aria-label="Pilih tema tampilan"
              className="inline-flex items-center rounded-xl border border-slate-200/90 bg-white p-1 shadow-xs transition-colors dark:border-slate-800 dark:bg-[#0D1424]"
            >
              <button
                type="button"
                data-testid="theme-light-btn"
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
                className={`relative inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  theme === 'light'
                    ? 'text-slate-900'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {theme === 'light' && (
                  <motion.span
                    layoutId="theme-pill-indicator"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-slate-100"
                    aria-hidden="true"
                  />
                )}
                <Sun className="relative z-10 h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                <span className="relative z-10">Mode Terang</span>
              </button>

              <button
                type="button"
                data-testid="theme-dark-btn"
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`relative inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  theme === 'dark'
                    ? 'text-teal-200'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {theme === 'dark' && (
                  <motion.span
                    layoutId="theme-pill-indicator"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-lg border border-teal-500/35 bg-gradient-to-r from-indigo-950/90 to-teal-950/90"
                    aria-hidden="true"
                  />
                )}
                <Moon className="relative z-10 h-3.5 w-3.5 text-indigo-400 dark:text-teal-300" aria-hidden="true" />
                <span className="relative z-10">Mode Gelap</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <QuickLogPanel
                todayStr={todayStr}
                selectedDateStr={selectedDateStr}
                onSelectDateStr={handleSelectDateStr}
                onQuickLog={handleQuickLog}
                lastActionFeedback={lastActionFeedback}
                onUndoLastAction={handleUndoLastAction}
              />
            </div>

            <div className="lg:col-span-7">
              <PeriodSummarySection
                summary={summary}
                hourlyRate={hourlyRate}
                onUpdateHourlyRate={setHourlyRate}
                todayStr={todayStr}
                selectedDateStr={selectedDateStr}
                isCurrentPeriod={isCurrentPeriod}
                onShiftPeriod={handleShiftPeriod}
                onResetToCurrentPeriod={handleResetToCurrentPeriod}
                onSelectDateStr={handleSelectDateStr}
              />
            </div>
          </div>

          <OvertimeHistoryList
            entries={summary.periodEntries}
            period={activePeriod}
            hourlyRate={hourlyRate}
            onEditEntry={(entry) => setEditingEntry(entry)}
            onRequestDelete={(entry) => setDeletingEntry(entry)}
            onJumpToQuickLog={handleJumpToQuickLog}
          />
        </main>

        {/* Mobile Bottom Thumb Navigation (<= 64px = 7.6% of 844px viewport) */}
        <nav
          aria-label="Navigasi seluler"
          className="fixed right-0 bottom-0 left-0 z-40 grid h-16 grid-cols-3 border-t border-slate-200 bg-white/95 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-[#0B1120]/95 md:hidden"
        >
          <a
            href="#catat-cepat"
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <Clock className="h-5 w-5" aria-hidden="true" />
            <span>Catat</span>
          </a>
          <a
            href="#rekap-periode"
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <CalendarRange className="h-5 w-5" aria-hidden="true" />
            <span>Rekap 16–15</span>
          </a>
          <a
            href="#riwayat-lembur"
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <ListChecks className="h-5 w-5" aria-hidden="true" />
            <span>Riwayat</span>
          </a>
        </nav>

        <AnimatePresence>
          {editingEntry && (
            <EditEntryModal
              key={editingEntry.id}
              entry={editingEntry}
              onClose={() => setEditingEntry(null)}
              onSave={handleSaveEditedEntry}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {deletingEntry && (
            <DeleteConfirmModal
              key={deletingEntry.id}
              entry={deletingEntry}
              hourlyRate={hourlyRate}
              onCancel={() => setDeletingEntry(null)}
              onConfirmDelete={handleConfirmDeleteEntry}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
