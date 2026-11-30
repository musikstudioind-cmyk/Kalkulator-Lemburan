import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarRange, Clock, ListChecks } from 'lucide-react';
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
  saveEntries,
  saveHourlyRate,
} from './utils/storage';

export default function App() {
  const [todayStr] = useState(() => toDateStr(new Date()));
  const [entries, setEntries] = useState<OvertimeEntry[]>(() => loadEntries());
  const [hourlyRate, setHourlyRate] = useState<number>(() => loadHourlyRate());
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
    const payLabel = formatRupiah(calculateOvertimePay(durationMinutes, hourlyRate));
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
    <div className="min-h-screen bg-slate-50 pb-20 text-slate-900 md:pb-12">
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

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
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
        className="fixed right-0 bottom-0 left-0 z-40 grid h-16 grid-cols-3 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        <a
          href="#catat-cepat"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-slate-900"
        >
          <Clock className="h-5 w-5" aria-hidden="true" />
          <span>Catat</span>
        </a>
        <a
          href="#rekap-periode"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-slate-900"
        >
          <CalendarRange className="h-5 w-5" aria-hidden="true" />
          <span>Rekap 16–15</span>
        </a>
        <a
          href="#riwayat-lembur"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-slate-900"
        >
          <ListChecks className="h-5 w-5" aria-hidden="true" />
          <span>Riwayat</span>
        </a>
      </nav>

      {editingEntry && (
        <EditEntryModal
          entry={editingEntry}
          onClose={() => setEditingEntry(null)}
          onSave={handleSaveEditedEntry}
        />
      )}

      {deletingEntry && (
        <DeleteConfirmModal
          entry={deletingEntry}
          hourlyRate={hourlyRate}
          onCancel={() => setDeletingEntry(null)}
          onConfirmDelete={handleConfirmDeleteEntry}
        />
      )}
    </div>
  );
}
