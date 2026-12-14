export interface SubmissionRecord {
  id: number;
  Timestamp: string;
  Email: string;
  Nama_Pemohon: string;
  Nama_KDKMP: string;
  Nomor_WhatsApp: string;
  Lokasi_Alamat: string;
  Jenis_Pengajuan: string;
  Jenis_Perangkat: string;
  Serial_Number_Lama: string;
  Alasan_Pengajuan: string;
  Link_Bukti: string;
}

export type StatusTagFilter =
  | 'Semua'
  | 'Prioritas Troubleshooting Gagal'
  | 'SN Kosong / 0'
  | 'Multi-Unit Pemohon';

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface ToastNotification {
  msg: string;
  type: 'success' | 'error';
}

export interface LiveSheetConfig {
  spreadsheetId: string;
  spreadsheetTitle: string;
  sheetName: string;
  intervalSeconds: number;
  lastSyncedAt: string;
}
