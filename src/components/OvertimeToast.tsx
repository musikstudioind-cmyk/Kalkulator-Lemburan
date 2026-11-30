import { BellRing, RotateCcw, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  calculateOvertimePay,
  formatDuration,
  formatIndonesianDate,
  formatRupiah,
  getOvertimeTypeLabel,
  type OvertimeEntry,
} from '../utils/overtime';

interface OvertimeToastProps {
  notification: {
    id: number;
    entry: OvertimeEntry;
  } | null;
  hourlyRate: number;
  onUndo: () => void;
  onDismiss: () => void;
}

export function playNotificationFeedback(): void {
  if (typeof window === 'undefined') return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(35);
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now); // D5
    gain1.gain.setValueAtTime(0.06, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.15);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, now + 0.08); // A5
    gain2.gain.setValueAtTime(0.06, now + 0.08);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.08);
    osc2.stop(now + 0.29);

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 400);
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

export function OvertimeToast({ notification, hourlyRate, onUndo, onDismiss }: OvertimeToastProps) {
  return (
    <div
      aria-live="assertive"
      aria-atomic="true"
      className="pointer-events-none fixed top-3 right-3 left-3 z-50 flex justify-center sm:top-20 sm:right-6 sm:left-auto sm:justify-end"
    >
      <AnimatePresence>
        {notification && (
          <motion.div
            key={notification.id}
            data-testid="overtime-toast"
            role="status"
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900/95 p-4 text-white shadow-xl backdrop-blur-md dark:border-emerald-500/35 dark:bg-[#0D1628]/95 dark:shadow-2xl dark:shadow-emerald-950/30"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                  <BellRing className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-emerald-300">
                    Notifikasi · Lembur Tercatat
                  </p>
                  <p className="font-display mt-0.5 text-sm font-bold text-white">
                    {getOvertimeTypeLabel(notification.entry.type)} —{' '}
                    {formatDuration(notification.entry.durationMinutes)}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-300 tabular-nums">
                    {formatIndonesianDate(notification.entry.dateStr).fullText}{' '}
                    <span aria-hidden="true">·</span>{' '}
                    <span className="font-semibold text-emerald-300">
                      {formatRupiah(
                        calculateOvertimePay(
                          notification.entry.durationMinutes,
                          hourlyRate,
                          notification.entry.type,
                        ),
                      )}
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onDismiss}
                aria-label="Tutup notifikasi"
                className="flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-800 pt-2.5">
              <button
                type="button"
                onClick={onUndo}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-100 transition-colors hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Batalkan Catatan</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
