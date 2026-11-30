import { AlertTriangle, X } from 'lucide-react';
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
  const pay = formatRupiah(calculateOvertimePay(entry.durationMinutes, hourlyRate));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-description"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-t-3xl border border-slate-200 bg-white p-5 sm:rounded-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="delete-modal-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Peringatan Hapus Lembur
              </h2>
              <p
                id="delete-modal-description"
                className="mt-1 text-sm leading-relaxed text-slate-600"
              >
                Apakah Anda yakin ingin menghapus catatan lembur ini? Data yang dihapus tidak bisa dikembalikan dan total uang lembur akan dihitung ulang.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup peringatan hapus"
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-sm">
          <p className="font-semibold text-slate-900">{dateInfo.fullText}</p>
          <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
            {typeLabel} <span aria-hidden="true">·</span> {formatDuration(entry.durationMinutes)}{' '}
            <span aria-hidden="true">·</span> <span className="font-semibold text-slate-900">{pay}</span>
          </p>
          {entry.note && <p className="mt-1 text-xs text-slate-500">Catatan: {entry.note}</p>}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onConfirmDelete(entry.id)}
            className="min-h-[44px] rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
          >
            Ya, Hapus Catatan
          </button>
        </div>
      </div>
    </div>
  );
}
