import { Download } from 'lucide-react';

interface TopBarProps {
  onExportCsv: () => void;
  hasEntriesInPeriod: boolean;
}

export function TopBar({ onExportCsv, hasEntriesInPeriod }: TopBarProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#catat-cepat"
          className="font-display shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
        >
          Catat Lembur
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
        >
          <a
            href="#catat-cepat"
            className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4"
          >
            Catat Cepat
          </a>
          <a
            href="#rekap-periode"
            className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4"
          >
            Rekap 16–15
          </a>
          <a
            href="#riwayat-lembur"
            className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4"
          >
            Riwayat Harian
          </a>
        </nav>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onExportCsv}
            disabled={!hasEntriesInPeriod}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Unduh CSV</span>
          </button>
        </div>
      </div>
    </header>
  );
}
