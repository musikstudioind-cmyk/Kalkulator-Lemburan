import { AlertTriangle, X } from 'lucide-react';
import { motion } from 'motion/react';
import {
  calculateOvertimePay,
  formatDuration,
  formatIndonesianDate,
  formatRupiah,
  getOvertimeTypeLabel,
  type OvertimeEntry,
} from '../utils/overtime';

interface DeleteConfirmModalProps {
  entry: OvertimeEntry;
  hourlyRate: number;
  onCancel: () => void;
  onConfirmDelete: (entryId: string) => void;
}

export function DeleteConfirmModal({
  entry,
  hourlyRate,
  onCancel,
  onConfirmDelete,
}: DeleteConfirmModalProps) {
  const dateInfo = formatIndonesianDate(entry.dateStr);
  const typeLabel = getOvertimeTypeLabel(entry.type);
  const pay = formatRupiah(calculateOvertimePay(entry.durationMinutes, hourlyRate, entry.type));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs dark:bg-black/70 sm:items-center sm:p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-description"
      onClick={onCancel}
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md rounded-t-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1424] sm:rounded-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="delete-modal-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                Peringatan Hapus Lembur
              </h2>
              <p
                id="delete-modal-description"
                className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300"
              >
                Apakah Anda yakin ingin menghapus catatan lembur ini? Data yang dihapus tidak bisa dikembalikan dan total uang lembur akan dihitung ulang.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup peringatan hapus"
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-sm dark:border dark:border-slate-800 dark:bg-[#111A2E]">
          <p className="font-semibold text-slate-900 dark:text-white">{dateInfo.fullText}</p>
          <p className="mt-0.5 text-xs text-slate-600 tabular-nums dark:text-slate-300">
            {typeLabel} <span aria-hidden="true">·</span> {formatDuration(entry.durationMinutes)}{' '}
            <span aria-hidden="true">·</span>{' '}
            <span className="font-semibold text-slate-900 dark:text-emerald-300">{pay}</span>
          </p>
          {entry.note && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Catatan: {entry.note}</p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111A2E] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onConfirmDelete(entry.id)}
            className="min-h-[44px] rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-400"
          >
            Ya, Hapus Catatan
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
