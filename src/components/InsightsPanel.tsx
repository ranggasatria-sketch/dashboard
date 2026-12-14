import { AlertTriangle, Users, Wrench, ShieldAlert, ArrowRight } from 'lucide-react';
import type { StatusTagFilter, SubmissionRecord } from '../types';

interface InsightsPanelProps {
  multiNames: string[];
  failedTroubleshootingList: SubmissionRecord[];
  snZeroList: SubmissionRecord[];
  selectedStatusTag: StatusTagFilter;
  onToggleStatusTag: (tag: StatusTagFilter) => void;
}

export function InsightsPanel({
  multiNames,
  failedTroubleshootingList,
  snZeroList,
  selectedStatusTag,
  onToggleStatusTag,
}: InsightsPanelProps) {
  return (
    <section className="bg-slate-900 text-slate-100 rounded-xl p-6 border border-slate-800">
      <div className="flex items-start sm:items-center gap-3 pb-5 border-b border-slate-800">
        <div className="p-2 bg-amber-500/15 text-amber-300 rounded-lg shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-white">
            Insight & Deteksi Anomali Otomatis
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Temuan pemindaian otomatis untuk mempercepat triase teknis dan konsolidasi pengiriman logistik
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-800 pt-5 gap-6 md:gap-0">
        <div className="md:pr-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-300 mb-2">
              <Users className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">
                Pemohon Multi-Unit ({multiNames.length} Gerai)
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Pemohon yang mengajukan lebih dari 1 perangkat berbeda:{' '}
              <strong className="text-white font-semibold">
                {multiNames.length > 0 ? multiNames.join(', ') : 'Tidak ada'}
              </strong>
              . Disarankan menggabungkan pengiriman unit pengganti dalam 1 paket logistik.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onToggleStatusTag(
                selectedStatusTag === 'Multi-Unit Pemohon' ? 'Semua' : 'Multi-Unit Pemohon'
              )
            }
            className="self-start inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:text-sky-200 transition cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded"
          >
            <span>
              {selectedStatusTag === 'Multi-Unit Pemohon'
                ? 'Tampilkan Semua Data'
                : 'Filter Pengajuan Multi-Unit'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="pt-5 md:pt-0 md:px-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 mb-2">
              <Wrench className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">
                Prioritas Troubleshooting Gagal ({failedTroubleshootingList.length} Kasus)
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Pemohon sudah melakukan update software, mengikuti tutorial, atau didampingi
              ASR/Babinsa namun unit tetap gagal berfungsi (dominan{' '}
              <strong className="text-white font-semibold">Printer Receipt ngeblok hitam</strong>{' '}
              dan UPS). Layak langsung diproses RMA.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onToggleStatusTag(
                selectedStatusTag === 'Prioritas Troubleshooting Gagal'
                  ? 'Semua'
                  : 'Prioritas Troubleshooting Gagal'
              )
            }
            className="self-start inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 transition cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
          >
            <span>
              {selectedStatusTag === 'Prioritas Troubleshooting Gagal'
                ? 'Tampilkan Semua Data'
                : 'Filter Prioritas RMA'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="pt-5 md:pt-0 md:pl-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-300 mb-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">
                Verifikasi Pengiriman Awal ({snZeroList.length} Kasus)
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {snZeroList.length > 0 ? (
                <>
                  Laporan dari{' '}
                  <strong className="text-white font-semibold">
                    {snZeroList.map((i) => i.Nama_KDKMP).join(', ')}
                  </strong>{' '}
                  mencatat Serial Number <code className="font-mono bg-white/10 px-1.5 py-0.5 rounded text-white">0</code> karena perangkat belum diterima saat pengiriman set kasir awal.
                </>
              ) : (
                'Tidak ditemukan kasus dengan Serial Number 0 pada dataset aktif.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onToggleStatusTag(
                selectedStatusTag === 'SN Kosong / 0' ? 'Semua' : 'SN Kosong / 0'
              )
            }
            className="self-start inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300 hover:text-rose-200 transition cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 rounded"
          >
            <span>
              {selectedStatusTag === 'SN Kosong / 0'
                ? 'Tampilkan Semua Data'
                : 'Lihat Kasus SN 0'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
