import { useEffect } from 'react';
import {
  X,
  Users,
  Clock,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  MessageSquare,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';
import type { SubmissionRecord } from '../types';
import {
  formatWhatsAppNumber,
  generateWhatsAppMessage,
  isSafeHttpUrl,
} from '../utils/submissionHelpers';

interface DetailModalProps {
  item: SubmissionRecord | null;
  copiedId: number | null;
  onClose: () => void;
  onCopyWaMessage: (item: SubmissionRecord) => void;
}

export function DetailModal({
  item,
  copiedId,
  onClose,
  onCopyWaMessage,
}: DetailModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const waMessage = generateWhatsAppMessage(item);
  const formattedWa = formatWhatsAppNumber(item.Nomor_WhatsApp);
  const safeEvidenceUrl = isSafeHttpUrl(item.Link_Bukti) ? item.Link_Bukti.trim() : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div
        className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 z-10">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-mono tabular-nums text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md shrink-0">
              #{item.id}
            </span>
            <h3
              id="detail-modal-title"
              className="text-base sm:text-lg font-semibold text-slate-900 truncate"
            >
              {item.Nama_KDKMP}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail tiket"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6 border-b border-slate-200 text-sm">
            <div className="flex items-start gap-2.5">
              <Users className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-xs text-slate-500">Nama Pemohon</div>
                <div className="font-semibold text-slate-900 mt-0.5">{item.Nama_Pemohon}</div>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-xs text-slate-500">Waktu Laporan</div>
                <div className="font-mono tabular-nums text-xs font-medium text-slate-800 mt-1">
                  {item.Timestamp}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-xs text-slate-500">Nomor WhatsApp</div>
                <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                  {item.Nomor_WhatsApp}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs text-slate-500">Email</div>
                <div className="font-medium text-slate-800 break-all mt-0.5">{item.Email}</div>
              </div>
            </div>

            <div className="sm:col-span-2 flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-xs text-slate-500">Alamat Lengkap</div>
                <div className="font-medium text-slate-800 mt-0.5 leading-relaxed">
                  {item.Lokasi_Alamat}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-semibold text-slate-500">
              Spesifikasi Perangkat & Keluhan
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
              <div>
                <div className="text-xs text-slate-500">Jenis Pengajuan</div>
                <div className="font-semibold text-blue-700 mt-0.5 text-sm">
                  {item.Jenis_Pengajuan}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Jenis Perangkat</div>
                <div className="font-semibold text-slate-900 mt-0.5 text-sm">
                  {item.Jenis_Perangkat}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Serial Number Lama</div>
                <div className="font-mono tabular-nums text-xs font-semibold text-slate-900 mt-1 break-all">
                  {item.Serial_Number_Lama}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-amber-50/70 border border-amber-200">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 mb-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Alasan / Deskripsi Kerusakan Lengkap</span>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">{item.Alasan_Pengajuan}</p>
            </div>

            {safeEvidenceUrl && (
              <div>
                <a
                  href={safeEvidenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Buka Bukti Foto/Video (Google Drive)</span>
                </a>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-5 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>Template Konfirmasi WhatsApp Otomatis</span>
              </h4>
              <button
                type="button"
                onClick={() => onCopyWaMessage(item)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Teks</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 rounded-lg bg-emerald-50/50 border border-emerald-200 text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
              {waMessage}
            </pre>

            {formattedWa && (
              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                <a
                  href={`https://wa.me/${formattedWa}?text=${encodeURIComponent(waMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Kirim Langsung via WhatsApp ({formattedWa})</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
