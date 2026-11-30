import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { formatIndonesianDate, type OvertimeEntry, type OvertimeType } from '../utils/overtime';

interface EditEntryModalProps {
  entry: OvertimeEntry;
  onClose: () => void;
  onSave: (updated: OvertimeEntry) => void;
}

export function EditEntryModal({ entry, onClose, onSave }: EditEntryModalProps) {
  const [dateStr, setDateStr] = useState(entry.dateStr);
  const [type, setType] = useState<OvertimeType>(entry.type);
  const [hours, setHours] = useState(String(Math.floor(entry.durationMinutes / 60)));
  const [minutes, setMinutes] = useState(String(entry.durationMinutes % 60));
  const [note, setNote] = useState(entry.note);
  const [error, setError] = useState<string | null>(null);

  const dateInfo = formatIndonesianDate(dateStr);

  const applyPreset = (totalMinutes: number) => {
    setHours(String(Math.floor(totalMinutes / 60)));
    setMinutes(String(totalMinutes % 60));
    setError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const h = Math.max(0, Math.floor(Number(hours) || 0));
    const m = Math.max(0, Math.floor(Number(minutes) || 0));
    const durationMinutes = h * 60 + m;

    if (!dateStr) {
      setError('Tanggal lembur wajib diisi.');
      return;
    }
    if (durationMinutes <= 0 || durationMinutes > 1440) {
      setError('Durasi lembur harus antara 1 menit hingga 24 jam.');
      return;
    }

    onSave({
      ...entry,
      dateStr,
      type,
      durationMinutes,
      note: note.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl border border-slate-200 bg-white p-5 sm:rounded-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" aria-hidden="true" />
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3.5">
          <h2 id="edit-modal-title" className="font-display text-lg font-bold text-slate-900">
            Ubah Catatan Lembur
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela ubah catatan"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="edit-date-input" className="block text-xs font-semibold text-slate-700">
              Tanggal ({dateInfo.fullText})
            </label>
            <input
              id="edit-date-input"
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700">Jenis Lembur</span>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setType('mundur')}
                className={`min-h-[40px] rounded-md px-2 text-xs font-semibold transition-colors ${
                  type === 'mundur'
                    ? 'bg-white text-indigo-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Mundur
              </button>
              <button
                type="button"
                onClick={() => setType('maju')}
                className={`min-h-[40px] rounded-md px-2 text-xs font-semibold transition-colors ${
                  type === 'maju'
                    ? 'bg-white text-teal-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Maju
              </button>
              <button
                type="button"
                onClick={() => setType('libur')}
                className={`min-h-[40px] rounded-md px-2 text-xs font-semibold transition-colors ${
                  type === 'libur'
                    ? 'bg-white text-amber-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Hari Libur
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Durasi</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applyPreset(180)}
                  className="min-h-[32px] rounded-md px-2 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                >
                  3 Jam
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(210)}
                  className="min-h-[32px] rounded-md px-2 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                >
                  3j 30m
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(480)}
                  className="min-h-[32px] rounded-md px-2 text-xs font-medium text-amber-800 hover:bg-amber-50"
                >
                  8 Jam
                </button>
              </div>
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="edit-hours-input" className="block text-xs text-slate-500">
                  Jam
                </label>
                <input
                  id="edit-hours-input"
                  type="number"
                  min={0}
                  max={24}
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums focus:border-teal-700 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="edit-minutes-input" className="block text-xs text-slate-500">
                  Menit
                </label>
                <input
                  id="edit-minutes-input"
                  type="number"
                  min={0}
                  max={59}
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums focus:border-teal-700 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="edit-note-input" className="block text-xs font-semibold text-slate-700">
              Catatan
            </label>
            <input
              id="edit-note-input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={120}
              placeholder="Catatan pekerjaan (opsional)"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
