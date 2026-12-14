import type { SubmissionRecord } from '../types';

export function categorizeProblem(alasan = '', sn = ''): string {
  const lower = alasan.toLowerCase();
  if (sn === '0' || !sn || lower.includes('belum pernah mendapatkan')) {
    return 'Belum Terima Unit (SN 0)';
  }
  if (lower.includes('blok') || lower.includes('block') || lower.includes('hitam')) {
    return 'Printer Ngeblok Hitam';
  }
  if (lower.includes('wifi') || lower.includes('sinyal') || lower.includes('terkoneksi')) {
    return 'Kendala Koneksi / Sinyal';
  }
  if (
    lower.includes('mati') ||
    lower.includes('nyala') ||
    lower.includes('tidak bisa') ||
    lower.includes('tidak berfungsi') ||
    lower.includes('rusak')
  ) {
    return 'Mati Total / Tidak Berfungsi';
  }
  return 'Kendala Teknis Lainnya';
}

export function hasFailedTroubleshooting(alasan = ''): boolean {
  const lower = alasan.toLowerCase();
  return (
    lower.includes('sudah') ||
    lower.includes('sdah') ||
    lower.includes('sempaat') ||
    lower.includes('tutorial') ||
    lower.includes('update') ||
    lower.includes('asr') ||
    lower.includes('ganti ic')
  );
}

export function formatWhatsAppNumber(raw = ''): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  } else if (!digits.startsWith('62') && digits.length > 0) {
    digits = '62' + digits;
  }
  return digits;
}

export function isSafeHttpUrl(rawUrl = ''): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getSubmitterKey(item: Pick<SubmissionRecord, 'Email' | 'Nama_Pemohon'>): string {
  return (item.Email && item.Email !== '-' ? item.Email : item.Nama_Pemohon)
    .toLowerCase()
    .trim();
}

export function mapRowsToSubmissions(rawRows: string[][]): SubmissionRecord[] {
  const rows = rawRows.filter((row) => row.some((cell) => String(cell ?? '').trim() !== ''));
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => String(h ?? '').toLowerCase().trim());
  const findIdx = (keywords: string[]) =>
    headers.findIndex((h) => keywords.some((kw) => h.includes(kw)));

  const idxTime = findIdx(['timestamp', 'waktu', 'tanggal']);
  const idxEmail = findIdx(['email']);
  const idxNama = findIdx(['pemohon', 'nama']);
  const idxKdkmp = findIdx(['kdkmp', 'kdmp', 'gerai']);
  const idxWa = findIdx(['whatsapp', 'wa', 'telepon', 'hp']);
  const idxLokasi = findIdx(['lokasi', 'alamat']);
  const idxJenisPengajuan = findIdx(['jenis pengajuan', 'jenis_pengajuan', 'pengajuan']);
  const idxPerangkat = findIdx(['perangkat', 'device']);
  const idxSn = findIdx(['serial', 'sn']);
  const idxAlasan = findIdx(['alasan', 'kendala', 'kerusakan']);
  const idxBukti = findIdx(['bukti', 'foto', 'video', 'drive', 'link']);

  const readCell = (row: string[], idx: number, fallbackIdx: number, fallbackVal: string) => {
    const targetIdx = idx !== -1 ? idx : fallbackIdx;
    const val = String(row[targetIdx] ?? '').trim();
    return val || fallbackVal;
  };

  return rows.slice(1).map((r, index) => ({
    id: index + 1,
    Timestamp: readCell(r, idxTime, 0, '-'),
    Email: readCell(r, idxEmail, 1, '-'),
    Nama_Pemohon: readCell(r, idxNama, 2, 'Tidak Diketahui'),
    Nama_KDKMP: readCell(r, idxKdkmp, 3, '-'),
    Nomor_WhatsApp: readCell(r, idxWa, 4, '-'),
    Lokasi_Alamat: readCell(r, idxLokasi, 5, '-'),
    Jenis_Pengajuan: readCell(r, idxJenisPengajuan, 6, 'Penggantian Unit'),
    Jenis_Perangkat: readCell(r, idxPerangkat, 7, 'Lainnya'),
    Serial_Number_Lama: readCell(r, idxSn, 8, '-'),
    Alasan_Pengajuan: readCell(r, idxAlasan, 9, '-'),
    Link_Bukti: readCell(r, idxBukti, 10, ''),
  }));
}

export function parseCSV(text: string): SubmissionRecord[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(current.trim());
      current = '';
    } else if ((char === '\n' || (char === '\r' && nextChar === '\n')) && !inQuotes) {
      if (char === '\r') i++;
      row.push(current.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      current = '';
    } else {
      current += char;
    }
  }
  if (current !== '' || row.length > 0) {
    row.push(current.trim());
    if (row.some((cell) => cell !== '')) rows.push(row);
  }

  return mapRowsToSubmissions(rows);
}

export function generateWhatsAppMessage(item: SubmissionRecord): string {
  const isSnZero = item.Serial_Number_Lama === '0' || !item.Serial_Number_Lama;
  const tindakLanjut = isSnZero
    ? 'verifikasi kelengkapan pengiriman awal set alat kasir'
    : item.Jenis_Pengajuan.toLowerCase().includes('penggantian')
      ? 'proses RMA / penggantian unit baru'
      : 'penjadwalan perbaikan & konfigurasi teknis';

  return `Halo Bapak/Ibu *${item.Nama_Pemohon}* dari *${item.Nama_KDKMP}*,

Kami dari Tim Operasional & Teknis KDKMP mengonfirmasi bahwa laporan pengajuan perangkat Anda telah kami terima dengan rincian berikut:
• *Jenis Pengajuan:* ${item.Jenis_Pengajuan}
• *Perangkat:* ${item.Jenis_Perangkat}
• *Serial Number Lama:* ${item.Serial_Number_Lama}
• *Kendala:* ${item.Alasan_Pengajuan}

Saat ini laporan Anda sedang dalam tahap *${tindakLanjut}*. Mohon pastikan unit lama dan kelengkapannya tetap tersimpan dengan baik hingga tim logistik/teknisi kami menghubungi lebih lanjut.

Terima kasih atas kerja samanya.`;
}

export function exportSubmissionsCSV(records: SubmissionRecord[]): void {
  const headers = [
    'No',
    'Timestamp',
    'Email',
    'Nama_Pemohon',
    'Nama_KDKMP',
    'Nomor_WhatsApp',
    'Lokasi_Alamat',
    'Jenis_Pengajuan',
    'Jenis_Perangkat',
    'Serial_Number_Lama',
    'Kategori_Masalah',
    'Alasan_Pengajuan',
    'Link_Bukti',
  ];
  const escapeCell = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csvRows = [
    headers.join(','),
    ...records.map((row, idx) =>
      [
        idx + 1,
        escapeCell(row.Timestamp),
        escapeCell(row.Email),
        escapeCell(row.Nama_Pemohon),
        escapeCell(row.Nama_KDKMP),
        escapeCell(row.Nomor_WhatsApp),
        escapeCell(row.Lokasi_Alamat),
        escapeCell(row.Jenis_Pengajuan),
        escapeCell(row.Jenis_Perangkat),
        escapeCell(row.Serial_Number_Lama),
        escapeCell(categorizeProblem(row.Alasan_Pengajuan, row.Serial_Number_Lama)),
        escapeCell(row.Alasan_Pengajuan),
        escapeCell(row.Link_Bukti),
      ].join(',')
    ),
  ];

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    `Laporan_Pengajuan_Perangkat_KDKMP_${new Date().toISOString().slice(0, 10)}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
