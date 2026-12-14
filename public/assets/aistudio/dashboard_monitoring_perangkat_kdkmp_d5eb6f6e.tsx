import React, { useState, useMemo, useRef } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import {
  Search,
  Upload,
  Download,
  AlertTriangle,
  CheckCircle2,
  Wrench,
  RefreshCw,
  HardDrive,
  ExternalLink,
  MessageSquare,
  Copy,
  Check,
  X,
  Sparkles,
  Send,
  Filter,
  Users,
  ShieldAlert,
  FileSpreadsheet,
  MapPin,
  Phone,
  Mail,
  Hash,
  Clock,
  ChevronRight,
  Info
} from 'lucide-react';

// Dataset Default 23 Entri Pengajuan Perangkat KDKMP
const INITIAL_DATA = [
  {
    id: 1,
    Timestamp: "14/12/2026 10:27:04",
    Email: "farahlaila17@gmail.com",
    Nama_Pemohon: "Farah Laila Romadhona",
    Nama_KDKMP: "KDKMP Gunungeleh",
    Nomor_WhatsApp: "085331791119",
    Lokasi_Alamat: "Desa Gunung Eleh, Kecamatan Kedungdung, Kabupaten Sampang.",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "EDC",
    Serial_Number_Lama: "D1V2970005652",
    Alasan_Pengajuan: "EDC tidak mau menyala",
    Link_Bukti: "https://drive.google.com/open?id=1-aPn2pgOxOv9yhp7G0egw7yQosB9jFLI"
  },
  {
    id: 2,
    Timestamp: "14/12/2026 10:28:14",
    Email: "sitiqurrotulainybuhar@gmail.com",
    Nama_Pemohon: "Siti Qurrotul Ainy Buhar",
    Nama_KDKMP: "KDKMP Besuki, Kec. Besuki, Kab. Situbondo",
    Nomor_WhatsApp: "089513850837",
    Lokasi_Alamat: "Jl. Raya Besuki- Situbondo, Desa Besuki, Kec. Besuki",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "Finger Print",
    Serial_Number_Lama: "0",
    Alasan_Pengajuan: "Belum pernah mendapatkan fingerprint di set alat kasir",
    Link_Bukti: "https://drive.google.com/open?id=1-pW3_ofFEko2hCv4_3zMsQhg41yQnDQC"
  },
  {
    id: 3,
    Timestamp: "14/12/2026 10:28:14",
    Email: "khoiruddinassajari@gmail.com",
    Nama_Pemohon: "MOH. RUDDIN",
    Nama_KDKMP: "Desa APAAN",
    Nomor_WhatsApp: "0856-0455-9953",
    Lokasi_Alamat: "Jl. Raden Praseno, Desa Apaan, Kec. Pangarengan, Kab. Sampang, Madura.",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "UPS",
    Serial_Number_Lama: "DFB10026030117600",
    Alasan_Pengajuan: "UPS Mati Total",
    Link_Bukti: "https://drive.google.com/open?id=1XlaBWKfHT88il7LvjkJ1YEyV3HDLfIo6"
  },
  {
    id: 4,
    Timestamp: "14/12/2026 10:32:18",
    Email: "rhizmanurfitria03@gmail.com",
    Nama_Pemohon: "Rhizma Nur Fitria",
    Nama_KDKMP: "KDKMP KEBONAGUNG PAKISAJI",
    Nomor_WhatsApp: "087758459233",
    Lokasi_Alamat: "Jalan Soneta RT 066 RW 014 Sono tengah Kebonagung Kecamatan Pakisaji Kabupaten Malang Jawa Timur",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "UPS",
    Serial_Number_Lama: "DFB10026030114970",
    Alasan_Pengajuan: "rusak tidak bisa nyala",
    Link_Bukti: "https://drive.google.com/open?id=1fwM7zYWEn2kZEJXHX2RE0ov0fP48mAVi"
  },
  {
    id: 5,
    Timestamp: "14/12/2026 10:36:49",
    Email: "melvareynaldiputri@gmail.com",
    Nama_Pemohon: "Melva Reynaldi Putri",
    Nama_KDKMP: "KDKMP Gunung Sari_Tajinan",
    Nomor_WhatsApp: "089615237227",
    Lokasi_Alamat: "Dusun Baran, RT 026 / RW 008, Desa Gunung Sari, Kecamatan Tajinan, Kabupaten Malang",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "UPS",
    Serial_Number_Lama: "DFB10026030115031",
    Alasan_Pengajuan: "Tidak bisa digunakan",
    Link_Bukti: "https://drive.google.com/open?id=1TZr1wrm-wX5eO3QBRFYhVRQsrA4dRWki"
  },
  {
    id: 6,
    Timestamp: "14/12/2026 10:37:06",
    Email: "ameliayohan@gmail.com",
    Nama_Pemohon: "Amelia Yohan Pravita",
    Nama_KDKMP: "KDKMP DESA KREBET",
    Nomor_WhatsApp: "085606327067",
    Lokasi_Alamat: "Jl. Tugu Hitam III RT 16 RW 04",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "Printer Receipt",
    Serial_Number_Lama: "FH0P5826030613515",
    Alasan_Pengajuan: "Printer ngeblok hitam",
    Link_Bukti: "https://drive.google.com/open?id=1zdsuQNH93Jw_K4CisYmblq02cR6LHnTM"
  },
  {
    id: 7,
    Timestamp: "14/12/2026 10:39:35",
    Email: "rhizmanurfitria03@gmail.com",
    Nama_Pemohon: "Rhizma Nur Fitria",
    Nama_KDKMP: "KDKMP KEBONAGUNG_PAKISAJI",
    Nomor_WhatsApp: "087758459233",
    Lokasi_Alamat: "Jalan Soneta RT 066 RW 014 Sonotengah Kebonagung Kecamatan Pakisaji Kabupaten Malang Jawa Timur",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "EDC",
    Serial_Number_Lama: "D1V2970015509",
    Alasan_Pengajuan: "RUSAK TIDAK BISA NYALA",
    Link_Bukti: "https://drive.google.com/open?id=1PdKsvCPHCaZov_nSf4fB4p-2Y6SCqUx3"
  },
  {
    id: 8,
    Timestamp: "14/12/2026 10:40:14",
    Email: "melvareynaldiputri@gmail.com",
    Nama_Pemohon: "Melva Reynaldi Putri",
    Nama_KDKMP: "KDKMP_Gunung Sari_Tajinan",
    Nomor_WhatsApp: "089615237227",
    Lokasi_Alamat: "Dusun Baran, RT 026 RW 009, Desa Gunung Sari, Kecamatan Tajinan, Kabupaten Malang",
    Jenis_Pengajuan: "Perbaikan Unit",
    Jenis_Perangkat: "Printer Barcode",
    Serial_Number_Lama: "28BEF32ED28 / SRT309263031002124",
    Alasan_Pengajuan: "Wifi tidak terkoneksi dengan monitor kasir dan monitor cctv",
    Link_Bukti: "https://drive.google.com/open?id=1Zli-ByX4dMbwDi5flqrCa75410BINxW_"
  },
  {
    id: 9,
    Timestamp: "14/12/2026 10:41:21",
    Email: "fahmisdf123@gmail.com",
    Nama_Pemohon: "Muhammad Fahmi",
    Nama_KDKMP: "KDMP SUMBEREJO PAGAK",
    Nomor_WhatsApp: "082231777881",
    Lokasi_Alamat: "Jl. Ganjaran No.rt-17, Bandarangin, Sumberrejo, Kec. Pagak",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "EDC",
    Serial_Number_Lama: "D1V2970013194",
    Alasan_Pengajuan: "UNIT TIDAK BISA",
    Link_Bukti: "https://drive.google.com/open?id=1k7X_sIGeAXCkHbHwVsCJLENen8K-Rys7"
  },
  {
    id: 10,
    Timestamp: "14/12/2026 10:43:03",
    Email: "alfafernando51@gmail.com",
    Nama_Pemohon: "UCOK ALFA FERNADO",
    Nama_KDKMP: "KDKMP SIDORAHAYU WAGIR",
    Nomor_WhatsApp: "081212549693",
    Lokasi_Alamat: "Jl. Bima RT 06 RW 01 Desa Sidorahayu Kec wagir Kab. Malang",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "UPS",
    Serial_Number_Lama: "DFB10026030115137",
    Alasan_Pengajuan: "TIDAK BERFUNGSI",
    Link_Bukti: "https://drive.google.com/open?id=1OyIZLuBDG9Us1dyx5hEdHCXTFIT7X56c"
  },
  {
    id: 11,
    Timestamp: "14/12/2026 10:43:39",
    Email: "fahmisdf123@gmail.com",
    Nama_Pemohon: "Muhammad Fahmi",
    Nama_KDKMP: "KDMP SUMBEREJO PAGAK",
    Nomor_WhatsApp: "082231777881",
    Lokasi_Alamat: "Jl. Ganjaran No.rt-17, Bandarangin, Sumberrejo, Kec. Pagak",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "UPS",
    Serial_Number_Lama: "DFB10026030115050",
    Alasan_Pengajuan: "UNIT TIDAK BISA",
    Link_Bukti: "https://drive.google.com/open?id=1mURkRy159N8zX-pK7LFOI5v6uiBPuz_q"
  },
  {
    id: 12,
    Timestamp: "14/12/2026 10:43:47",
    Email: "yogix129@gmail.com",
    Nama_Pemohon: "yogix edi saputro",
    Nama_KDKMP: "KDKMP GAJAHREJO GEDANGAN",
    Nomor_WhatsApp: "081515579522",
    Lokasi_Alamat: "dsn krajan , desa gajahrejo, kecamatan Gedangan",
    Jenis_Pengajuan: "Perbaikan Unit",
    Jenis_Perangkat: "Wifi Routher",
    Serial_Number_Lama: "N43ZB2026070100676",
    Alasan_Pengajuan: "terkadang tidak ada sinyal, di karenakan memakai kartu xl. di sini enak nya Telkomsel",
    Link_Bukti: "https://drive.google.com/open?id=18bEubxYNoaGPQaiwdobrdvdsFOEjxzMC"
  },
  {
    id: 13,
    Timestamp: "14/12/2026 10:44:46",
    Email: "juanarizqi20@gmail.com",
    Nama_Pemohon: "Juana Rizqi Salsa Billah",
    Nama_KDKMP: "KDKMP PRINGGODANI",
    Nomor_WhatsApp: "085232486430",
    Lokasi_Alamat: "Dusun Krajan RT 3 RW 1, Desa Pringgodani Kec. Bantur Kab. Malang Provinsi Jawa Timur",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "Printer Receipt",
    Serial_Number_Lama: "FH0P5826030613168",
    Alasan_Pengajuan: "Printer struk ngeblok setengah, sudah diupdate pribadi dengan software dan tutorial yang diberikan tetap sama saja",
    Link_Bukti: "https://drive.google.com/open?id=19Qgdy_bgN2hruAf3VQ_0Bhs7_5qwdO1F"
  },
  {
    id: 14,
    Timestamp: "14/12/2026 10:48:54",
    Email: "sofifantika@gmail.com",
    Nama_Pemohon: "Sofi Yulloh",
    Nama_KDKMP: "KDKMP BANJAREJO PAGELARAN",
    Nomor_WhatsApp: "085856014996",
    Lokasi_Alamat: "Jl Panglima Sudirman Sukorarum Banjarejo Pagelaran Malang",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "UPS",
    Serial_Number_Lama: "DFB10026030115116",
    Alasan_Pengajuan: "UPS Rusak",
    Link_Bukti: "https://drive.google.com/open?id=1EgwyyocmzM3bFyFzwOWUmxvQKCJt3zPb"
  },
  {
    id: 15,
    Timestamp: "14/12/2026 10:50:58",
    Email: "santianggraeni2706@gmail.com",
    Nama_Pemohon: "SANTI ANGGRAENI",
    Nama_KDKMP: "KDKMP TAWANGREJENI",
    Nomor_WhatsApp: "085604928040",
    Lokasi_Alamat: "DESA TAWANGREJENI RT 07/RW 07, KECAMATAN TUREN, KABUPATEN MALANG",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "Printer Receipt",
    Serial_Number_Lama: "FH0P5826030610528",
    Alasan_Pengajuan: "hasil printer ngeblock warna hitam",
    Link_Bukti: "https://drive.google.com/open?id=1piMqZi-VcjZdG71z4YxboDPuI1TeCKWN"
  },
  {
    id: 16,
    Timestamp: "14/12/2026 10:52:43",
    Email: "kartikashinta52@gmail.com",
    Nama_Pemohon: "Shinta Dwi Kartika",
    Nama_KDKMP: "Arjowinangun",
    Nomor_WhatsApp: "+62 821-3965-2019",
    Lokasi_Alamat: "Jl. Raya Arjowinangun, Kepuhpesantren RT2/RW2, Arjowinangun, Kec. Buluspesantren, Kabupaten Kebumen, Jawa Tengah 54391",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "Finger Print",
    Serial_Number_Lama: "AGF30026030902735",
    Alasan_Pengajuan: "Tidak dapat berfungsi dengan semestinya, sudah disaksikan babinsa dan ASR saat mau pembuatan akun berending tidak dapat buat akun",
    Link_Bukti: "https://drive.google.com/open?id=1nE-ZTQWh9MOOApDwbWLco7wXFXsbrr9P"
  },
  {
    id: 17,
    Timestamp: "14/12/2026 10:55:43",
    Email: "kartikashinta52@gmail.com",
    Nama_Pemohon: "Shinta Dwi Kartika",
    Nama_KDKMP: "Arjowinangun",
    Nomor_WhatsApp: "082139652019",
    Lokasi_Alamat: "Jl. Raya Arjowinangun, Kepuhpesantren RT2/RW2, Arjowinangun, Kec. Buluspesantren, Kabupaten Kebumen, Jawa Tengah 54391",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "Printer Receipt",
    Serial_Number_Lama: "FH0P5826030618511",
    Alasan_Pengajuan: "Hasil cetak printer blok sempaat melakukan perbaikan mandiri sesuai arahan ASR namun hasil tetap sama dan kabel printer struk kurang 1 yang terhubung cash drawer",
    Link_Bukti: "https://drive.google.com/open?id=1Kp6Jx4UJMRqUbuArnNhJCahjOe1YJgXb"
  },
  {
    id: 18,
    Timestamp: "14/12/2026 10:59:35",
    Email: "azzamshd100@gmail.com",
    Nama_Pemohon: "Azzam shidqie",
    Nama_KDKMP: "KDKMP SEDAYU TUREN",
    Nomor_WhatsApp: "089647596454",
    Lokasi_Alamat: "Jl. KOPRAL TAWI SEDAYU TUREN",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "UPS",
    Serial_Number_Lama: "DFB10026030115115",
    Alasan_Pengajuan: "UPS MATI TOTAL TIDAK BISA DIGUNAKAN DARI AWAL",
    Link_Bukti: "https://drive.google.com/open?id=1G26DYxHPHYZ1MhjAYrMuihk7z6uOPN2c"
  },
  {
    id: 19,
    Timestamp: "14/12/2026 11:05:35",
    Email: "kdkmptempehlor@gmail.com",
    Nama_Pemohon: "AXI HAQIQI IRFAN SUMARDI",
    Nama_KDKMP: "KDKMP TEMPEH LOR",
    Nomor_WhatsApp: "085649068026",
    Lokasi_Alamat: "DSN. BEDOK 1, RT 01/RW 05, TEMPEH LOR, TEMPEH, LUMAJANG",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "Printer Receipt",
    Serial_Number_Lama: "FH0P5826030617176",
    Alasan_Pengajuan: "PERANGKAT MENGALAMI KERUSAKAN, HASIL PRINT FULL BLOCK HITAM",
    Link_Bukti: "https://drive.google.com/open?id=1CY2_GBklbblMs7xXy6dWVKCrDJUH2SjW"
  },
  {
    id: 20,
    Timestamp: "14/12/2026 11:06:17",
    Email: "ksmobginrsms@gmail.com",
    Nama_Pemohon: "Adi Wibowo",
    Nama_KDKMP: "KDKMP Desa Rakit_Rakit",
    Nomor_WhatsApp: "087739109645",
    Lokasi_Alamat: "Desa Rakit Rt 002 Rw 003",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "Printer Receipt",
    Serial_Number_Lama: "FH0P5826030609171",
    Alasan_Pengajuan: "Mesin Printer receipt ngeblok hitam,sdah coba di benerin sesuai tutorial yang diberian namun hasilnya nihil.",
    Link_Bukti: "https://drive.google.com/open?id=12MAc6cCOHz2XPWQlE3tNgK_34BxnOC_U"
  },
  {
    id: 21,
    Timestamp: "14/12/2026 11:06:54",
    Email: "waniresikmalang@gmail.com",
    Nama_Pemohon: "Efita Tria Wardani",
    Nama_KDKMP: "KDKMP Talangagung",
    Nomor_WhatsApp: "089671644620",
    Lokasi_Alamat: "Jl. Raya Gn. Kawi, Talangagung, Kepanjen",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "UPS",
    Serial_Number_Lama: "DFB10026030116713",
    Alasan_Pengajuan: "Tidak bisa menyala sama sekali, sudah ganti IC di belakanh batery masih tidak bisa menyala",
    Link_Bukti: "https://drive.google.com/open?id=1oltVbLdeBMVzj8SmQ6Zb3hmRaRcxYw6L"
  },
  {
    id: 22,
    Timestamp: "14/12/2026 11:08:21",
    Email: "indahkony27@gmail.com",
    Nama_Pemohon: "Koni Indah Listiyaningsih",
    Nama_KDKMP: "Kel. Grobogan_Grobogan",
    Nomor_WhatsApp: "081225410130",
    Lokasi_Alamat: "Jln. Slamet Riyadi Rt 2 rw 5 kec. Grobogan kab. Grobogan",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "POS",
    Serial_Number_Lama: "E2V31N6007345",
    Alasan_Pengajuan: "Pos mati",
    Link_Bukti: "https://drive.google.com/open?id=1zk8x9NPjO9VTG1QY7QvrCXhWA3myWRJV"
  },
  {
    id: 23,
    Timestamp: "14/12/2026 11:08:22",
    Email: "fitriyaningsih123456@gmail.com",
    Nama_Pemohon: "Fitri Yaningsih",
    Nama_KDKMP: "KDKMP BULUPAYUNG",
    Nomor_WhatsApp: "081327143183",
    Lokasi_Alamat: "Jl. Bontos RT 2 RW5, DESA BULUPAYUNG, KEC. PATIMUAN, KAB. CILACAP",
    Jenis_Pengajuan: "Penggantian Unit",
    Jenis_Perangkat: "POS",
    Serial_Number_Lama: "E2V31S1055139",
    Alasan_Pengajuan: "Unit Pos Kasir Tidak menyala",
    Link_Bukti: "https://drive.google.com/open?id=1iDFU0mcAaJzUdo4zOgbGKCTfsYLtKy8B"
  }
];

const CHART_COLORS = ['#2563eb', '#0891b2', '#7c3aed', '#d97706', '#059669', '#dc2626', '#4f46e5'];
const PROBLEM_COLORS = ['#ef4444', '#1e293b', '#f59e0b', '#3b82f6', '#8b5cf6'];

// Helper kategorisasi pola masalah
function categorizeProblem(alasan = '', sn = '') {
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

// Helper deteksi troubleshooting mandiri gagal
function hasFailedTroubleshooting(alasan = '') {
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

// Helper format nomor WhatsApp ke 62...
function formatWhatsAppNumber(raw = '') {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  } else if (!digits.startsWith('62') && digits.length > 0) {
    digits = '62' + digits;
  }
  return digits;
}

// CSV Parser sederhana namun tangguh untuk tanda kutip
function parseCSV(text) {
  const rows = [];
  let row = [];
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

  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase());
  const findIdx = (keywords) =>
    headers.findIndex((h) => keywords.some((kw) => h.includes(kw)));

  const idxTime = findIdx(['timestamp', 'waktu']);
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

  return rows.slice(1).map((r, index) => ({
    id: index + 1,
    Timestamp: r[idxTime] || '-',
    Email: r[idxEmail] || '-',
    Nama_Pemohon: r[idxNama !== -1 ? idxNama : 2] || 'Tidak Diketahui',
    Nama_KDKMP: r[idxKdkmp !== -1 ? idxKdkmp : 3] || '-',
    Nomor_WhatsApp: r[idxWa !== -1 ? idxWa : 4] || '-',
    Lokasi_Alamat: r[idxLokasi !== -1 ? idxLokasi : 5] || '-',
    Jenis_Pengajuan: r[idxJenisPengajuan !== -1 ? idxJenisPengajuan : 6] || 'Penggantian Unit',
    Jenis_Perangkat: r[idxPerangkat !== -1 ? idxPerangkat : 7] || 'Lainnya',
    Serial_Number_Lama: r[idxSn !== -1 ? idxSn : 8] || '-',
    Alasan_Pengajuan: r[idxAlasan !== -1 ? idxAlasan : 9] || '-',
    Link_Bukti: r[idxBukti !== -1 ? idxBukti : 10] || ''
  }));
}

export default function App() {
  const [data, setData] = useState(INITIAL_DATA);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDevice, setSelectedDevice] = useState('Semua');
  const [selectedSubmissionType, setSelectedSubmissionType] = useState('Semua');
  const [selectedStatusTag, setSelectedStatusTag] = useState('Semua');
  const [selectedItem, setSelectedItem] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [notification, setNotification] = useState(null);

  // State Asisten AI Drawer
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      text: 'Halo! Saya Asisten Analisis Data Perangkat KDKMP. Silakan tanyakan apa saja terkait 23 data pengajuan ini, misalnya:\n• "Rangkum semua kerusakan UPS di Kabupaten Malang"\n• "Buatkan daftar pengiriman unit pengganti beserta SN lama"\n• "Siapa saja yang mengalami masalah Printer Receipt ngeblok hitam?"'
    }
  ]);

  const fileInputRef = useRef(null);

  const showToast = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // Identifikasi pemohon multi-unit (berdasarkan email atau nama yang dinormalisasi)
  const multiUnitSubmitters = useMemo(() => {
    const counts = {};
    data.forEach((item) => {
      const key = (item.Email && item.Email !== '-' ? item.Email : item.Nama_Pemohon).toLowerCase().trim();
      counts[key] = (counts[key] || 0) + 1;
    });
    const multiKeys = new Set(Object.keys(counts).filter((k) => counts[k] > 1));
    return multiKeys;
  }, [data]);

  const isMultiUnit = (item) => {
    const key = (item.Email && item.Email !== '-' ? item.Email : item.Nama_Pemohon).toLowerCase().trim();
    return multiUnitSubmitters.has(key);
  };

  // KPI Metrics
  const kpiStats = useMemo(() => {
    const total = data.length;
    const penggantian = data.filter((d) =>
      d.Jenis_Pengajuan.toLowerCase().includes('penggantian')
    ).length;
    const perbaikan = data.filter((d) =>
      d.Jenis_Pengajuan.toLowerCase().includes('perbaikan')
    ).length;
    const snZero = data.filter(
      (d) => d.Serial_Number_Lama === '0' || d.Serial_Number_Lama.trim() === ''
    ).length;

    return {
      total,
      penggantian,
      penggantianPct: total ? ((penggantian / total) * 100).toFixed(1) : '0.0',
      perbaikan,
      perbaikanPct: total ? ((perbaikan / total) * 100).toFixed(1) : '0.0',
      snZero
    };
  }, [data]);

  // Data Grafik Perangkat
  const deviceChartData = useMemo(() => {
    const counts = {};
    data.forEach((item) => {
      const dev = item.Jenis_Perangkat || 'Lainnya';
      counts[dev] = (counts[dev] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, jumlah]) => ({ name, jumlah }))
      .sort((a, b) => b.jumlah - a.jumlah);
  }, [data]);

  // Data Grafik Pola Masalah
  const problemChartData = useMemo(() => {
    const counts = {};
    data.forEach((item) => {
      const cat = categorizeProblem(item.Alasan_Pengajuan, item.Serial_Number_Lama);
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [data]);

  // Insight & Anomali Otomatis
  const insights = useMemo(() => {
    const multiNames = Array.from(
      new Set(
        data
          .filter((d) => isMultiUnit(d))
          .map((d) => `${d.Nama_Pemohon} (${d.Nama_KDKMP.split(',')[0]})`)
      )
    );
    const failedTroubleshootingList = data.filter((d) =>
      hasFailedTroubleshooting(d.Alasan_Pengajuan)
    );
    const snZeroList = data.filter(
      (d) => d.Serial_Number_Lama === '0' || d.Serial_Number_Lama.trim() === ''
    );

    return {
      multiNames,
      failedTroubleshootingList,
      snZeroList
    };
  }, [data, multiUnitSubmitters]);

  // Daftar opsi unik Jenis Perangkat
  const deviceOptions = useMemo(() => {
    const set = new Set(data.map((d) => d.Jenis_Perangkat));
    return ['Semua', ...Array.from(set)];
  }, [data]);

  // Data Terfilter untuk Tabel
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        item.Nama_Pemohon.toLowerCase().includes(q) ||
        item.Nama_KDKMP.toLowerCase().includes(q) ||
        item.Serial_Number_Lama.toLowerCase().includes(q) ||
        item.Lokasi_Alamat.toLowerCase().includes(q) ||
        item.Alasan_Pengajuan.toLowerCase().includes(q);

      const matchesDevice =
        selectedDevice === 'Semua' || item.Jenis_Perangkat === selectedDevice;

      const matchesType =
        selectedSubmissionType === 'Semua' ||
        item.Jenis_Pengajuan === selectedSubmissionType;

      let matchesTag = true;
      if (selectedStatusTag === 'Prioritas Troubleshooting Gagal') {
        matchesTag = hasFailedTroubleshooting(item.Alasan_Pengajuan);
      } else if (selectedStatusTag === 'SN Kosong / 0') {
        matchesTag =
          item.Serial_Number_Lama === '0' || item.Serial_Number_Lama.trim() === '';
      } else if (selectedStatusTag === 'Multi-Unit Pemohon') {
        matchesTag = isMultiUnit(item);
      }

      return matchesSearch && matchesDevice && matchesType && matchesTag;
    });
  }, [data, searchQuery, selectedDevice, selectedSubmissionType, selectedStatusTag, multiUnitSubmitters]);

  // Handler Upload CSV
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = parseCSV(event.target.result);
        if (parsed.length === 0) {
          showToast('Format CSV tidak valid atau file kosong.', 'error');
          return;
        }
        setData(parsed);
        setSelectedDevice('Semua');
        setSelectedSubmissionType('Semua');
        setSelectedStatusTag('Semua');
        showToast(`Berhasil memuat ${parsed.length} data pengajuan dari CSV!`);
      } catch (err) {
        showToast('Gagal membaca file CSV.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Handler Export CSV
  const handleExportCSV = () => {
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
      'Link_Bukti'
    ];
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csvRows = [
      headers.join(','),
      ...filteredData.map((row, idx) =>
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
          escapeCell(row.Link_Bukti)
        ].join(',')
      )
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Laporan_Pengajuan_Perangkat_KDKMP_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Laporan (${filteredData.length} entri) berhasil diunduh!`);
  };

  // Generator Pesan WhatsApp
  const generateWhatsAppMessage = (item) => {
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
  };

  const handleCopyWaMessage = (item) => {
    const msg = generateWhatsAppMessage(item);
    navigator.clipboard.writeText(msg);
    setCopiedId(item.id);
    showToast('Pesan konfirmasi WhatsApp disalin ke clipboard!');
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Panggilan Gemini API untuk Asisten Analisis Data
  const handleSendAiQuery = async (customPrompt = null) => {
    const queryText = (customPrompt || aiInput).trim();
    if (!queryText || aiLoading) return;

    const updatedHistory = [...chatMessages, { role: 'user', text: queryText }];
    setChatMessages(updatedHistory);
    if (!customPrompt) setAiInput('');
    setAiLoading(true);

    const systemPrompt = `Anda adalah Asisten Analisis Data & Operasional Teknis KDKMP. Jawab pertanyaan pengguna secara akurat, terstruktur (gunakan poin/tabel Markdown bila perlu), dan ringkas dalam Bahasa Indonesia berdasarkan dataset pengajuan perangkat KDKMP yang diberikan. Jangan mengarang data di luar dataset.`;

    const datasetContext = JSON.stringify(data);
    const fullUserPrompt = `DATASET PENGAJUAN PERANGKAT KDKMP (${data.length} entri):\n${datasetContext}\n\nPERTANYAAN PENGGUNA:\n${queryText}`;

    const apiKey = "";
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

    const payload = {
      contents: [{ parts: [{ text: fullUserPrompt }] }],
      systemInstruction: {
        parts: [{ text: systemPrompt }]
      }
    };

    let responseText = null;
    const delays = [1000, 2000, 4000];

    for (let attempt = 0; attempt <= delays.length; attempt++) {
      try {
        const res = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        responseText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (responseText) break;
      } catch (err) {
        if (attempt < delays.length) {
          await new Promise((r) => setTimeout(r, delays[attempt]));
        }
      }
    }

    setAiLoading(false);
    if (responseText) {
      setChatMessages((prev) => [...prev, { role: 'assistant', text: responseText }]);
    } else {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Maaf, terjadi kendala koneksi saat menghubungi layanan AI. Silakan coba kirim ulang pertanyaan Anda.'
        }
      ]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all ${
            notification.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {notification.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          )}
          <span>{notification.msg}</span>
        </div>
      )}

      {/* Top Navigation Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-sm shrink-0">
                <HardDrive className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                    Dashboard Monitoring Pengajuan Perangkat KDKMP
                  </h1>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                    RMA & Perbaikan
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Pemantauan real-time klaim kerusakan, penggantian unit, dan verifikasi serial number gerai KDKMP
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 transition shadow-xs cursor-pointer"
              >
                <Upload className="w-4 h-4 text-slate-500" />
                <span>Upload CSV Baru</span>
              </button>

              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 transition shadow-xs cursor-pointer"
              >
                <Download className="w-4 h-4 text-slate-500" />
                <span>Export Laporan CSV</span>
              </button>

              <button
                onClick={() => setIsAiOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 transition shadow-sm cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Asisten AI Analisis Data</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* 4 Kartu Ringkasan KPI */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Pengajuan
              </span>
              <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{kpiStats.total}</span>
              <span className="text-xs font-medium text-slate-500">tiket laporan</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Seluruh formulir masuk yang tercatat di sistem
            </p>
          </div>

          <div
            onClick={() =>
              setSelectedSubmissionType(
                selectedSubmissionType === 'Penggantian Unit' ? 'Semua' : 'Penggantian Unit'
              )
            }
            className={`bg-white rounded-2xl p-5 border transition cursor-pointer ${
              selectedSubmissionType === 'Penggantian Unit'
                ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md'
                : 'border-slate-200/80 shadow-xs hover:shadow-md'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Penggantian Unit
              </span>
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <RefreshCw className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{kpiStats.penggantian}</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                {kpiStats.penggantianPct}%
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Klaim RMA / penggantian perangkat baru
            </p>
          </div>

          <div
            onClick={() =>
              setSelectedSubmissionType(
                selectedSubmissionType === 'Perbaikan Unit' ? 'Semua' : 'Perbaikan Unit'
              )
            }
            className={`bg-white rounded-2xl p-5 border transition cursor-pointer ${
              selectedSubmissionType === 'Perbaikan Unit'
                ? 'border-amber-500 ring-2 ring-amber-500/20 shadow-md'
                : 'border-slate-200/80 shadow-xs hover:shadow-md'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">
                Perbaikan Unit
              </span>
              <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                <Wrench className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{kpiStats.perbaikan}</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
                {kpiStats.perbaikanPct}%
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Kendala konfigurasi jaringan / konektivitas
            </p>
          </div>

          <div
            onClick={() =>
              setSelectedStatusTag(
                selectedStatusTag === 'SN Kosong / 0' ? 'Semua' : 'SN Kosong / 0'
              )
            }
            className={`bg-white rounded-2xl p-5 border transition cursor-pointer ${
              selectedStatusTag === 'SN Kosong / 0'
                ? 'border-rose-500 ring-2 ring-rose-500/20 shadow-md'
                : 'border-slate-200/80 shadow-xs hover:shadow-md'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                Belum Terima Unit (SN 0)
              </span>
              <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                <ShieldAlert className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{kpiStats.snZero}</span>
              <span className="text-xs font-medium text-rose-600">kasus verifikasi</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Unit tidak ada dalam paket awal (SN = 0)
            </p>
          </div>
        </section>

        {/* Visualisasi Grafik Interaktif */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Grafik Batang Per Jenis Perangkat */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Distribusi Pengajuan per Jenis Perangkat
                </h2>
                <p className="text-xs text-slate-500">
                  Klik pada batang grafik untuk memfilter tabel berdasarkan perangkat tersebut
                </p>
              </div>
              {selectedDevice !== 'Semua' && (
                <button
                  onClick={() => setSelectedDevice('Semua')}
                  className="self-start sm:self-auto text-xs font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  Reset Filter: {selectedDevice} ✕
                </button>
              )}
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={deviceChartData}
                  layout="vertical"
                  margin={{ top: 5, right: 25, left: 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={115}
                    tick={{ fontSize: 12, fill: '#334155', fontWeight: 500 }}
                  />
                  <Tooltip
                    cursor={{ fill: '#f1f5f9' }}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      fontSize: '13px'
                    }}
                    formatter={(value) => [`${value} Pengajuan`, 'Jumlah']}
                  />
                  <Bar
                    dataKey="jumlah"
                    radius={[0, 6, 6, 0]}
                    barSize={24}
                    onClick={(entry) => {
                      if (entry && entry.name) {
                        setSelectedDevice((prev) => (prev === entry.name ? 'Semua' : entry.name));
                      }
                    }}
                    className="cursor-pointer"
                  >
                    {deviceChartData.map((entry, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={
                          selectedDevice === 'Semua' || selectedDevice === entry.name
                            ? CHART_COLORS[idx % CHART_COLORS.length]
                            : '#cbd5e1'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Grafik Donut Pola Masalah Utama */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col">
            <div className="mb-2">
              <h2 className="text-base font-bold text-slate-900">
                Klasifikasi Pola Masalah Utama
              </h2>
              <p className="text-xs text-slate-500">
                Pengelompokan gejala teknis berdasarkan deskripsi laporan
              </p>
            </div>

            <div className="h-72 w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={problemChartData}
                    cx="50%"
                    cy="46%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {problemChartData.map((entry, index) => (
                      <Cell key={`pie-${index}`} fill={PROBLEM_COLORS[index % PROBLEM_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px'
                    }}
                    formatter={(value) => [`${value} Kasus`, 'Total']}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={54}
                    iconType="circle"
                    wrapperStyle={{ fontSize: '11px', lineHeight: '16px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Panel Insight & Anomali Otomatis */}
        <section className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-md">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="p-1.5 bg-amber-400/20 text-amber-300 rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Panel Insight & Deteksi Anomali Otomatis</h2>
              <p className="text-xs text-slate-300">
                Temuan penting hasil pemindaian otomatis untuk mempercepat keputusan tim teknis & logistik
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Insight 1: Multi-Unit Pemohon */}
            <div className="bg-white/10 backdrop-blur-xs border border-white/10 rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                    <Users className="w-4 h-4" />
                    Pemohon Multi-Unit ({insights.multiNames.length} Gerai)
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Terdapat pemohon yang mengajukan lebih dari 1 perangkat berbeda (bukan duplikat):{' '}
                  <strong className="text-white">
                    {insights.multiNames.join(', ') || 'Tidak ada'}
                  </strong>
                  . Disarankan pengiriman unit pengganti digabung dalam 1 paket logistik.
                </p>
              </div>
              <button
                onClick={() =>
                  setSelectedStatusTag(
                    selectedStatusTag === 'Multi-Unit Pemohon' ? 'Semua' : 'Multi-Unit Pemohon'
                  )
                }
                className="mt-3 self-start text-xs font-semibold text-sky-300 hover:text-sky-200 underline cursor-pointer"
              >
                {selectedStatusTag === 'Multi-Unit Pemohon'
                  ? 'Tampilkan Semua Data'
                  : 'Filter Pengajuan Multi-Unit →'}
              </button>
            </div>

            {/* Insight 2: Troubleshooting Mandiri Gagal */}
            <div className="bg-white/10 backdrop-blur-xs border border-white/10 rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                    <Wrench className="w-4 h-4" />
                    Prioritas Troubleshooting Gagal ({insights.failedTroubleshootingList.length} Kasus)
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Pemohon sudah melakukan update software, mengikuti tutorial, atau didampingi ASR/Babinsa namun unit tetap gagal berfungsi (dominan <strong>Printer Receipt ngeblok hitam</strong> & UPS). Layak langsung diproses RMA.
                </p>
              </div>
              <button
                onClick={() =>
                  setSelectedStatusTag(
                    selectedStatusTag === 'Prioritas Troubleshooting Gagal'
                      ? 'Semua'
                      : 'Prioritas Troubleshooting Gagal'
                  )
                }
                className="mt-3 self-start text-xs font-semibold text-amber-300 hover:text-amber-200 underline cursor-pointer"
              >
                {selectedStatusTag === 'Prioritas Troubleshooting Gagal'
                  ? 'Tampilkan Semua Data'
                  : 'Filter Prioritas RMA →'}
              </button>
            </div>

            {/* Insight 3: SN 0 / Belum Terima Unit */}
            <div className="bg-white/10 backdrop-blur-xs border border-white/10 rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                    <ShieldAlert className="w-4 h-4" />
                    Verifikasi Pengiriman Awal ({insights.snZeroList.length} Kasus)
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {insights.snZeroList.length > 0 ? (
                    <>
                      Laporan dari{' '}
                      <strong className="text-white">
                        {insights.snZeroList.map((i) => i.Nama_KDKMP).join(', ')}
                      </strong>{' '}
                      mencatat Serial Number <code className="bg-white/20 px-1 rounded">0</code> karena perangkat belum diterima saat pengiriman set kasir awal.
                    </>
                  ) : (
                    'Tidak ditemukan kasus dengan Serial Number 0.'
                  )}
                </p>
              </div>
              <button
                onClick={() =>
                  setSelectedStatusTag(
                    selectedStatusTag === 'SN Kosong / 0' ? 'Semua' : 'SN Kosong / 0'
                  )
                }
                className="mt-3 self-start text-xs font-semibold text-rose-300 hover:text-rose-200 underline cursor-pointer"
              >
                {selectedStatusTag === 'SN Kosong / 0'
                  ? 'Tampilkan Semua Data'
                  : 'Lihat Kasus SN 0 →'}
              </button>
            </div>
          </div>
        </section>

        {/* Filter & Tabel Data Interaktif */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          {/* Toolbar Pencarian & Filter */}
          <div className="p-4 sm:p-6 border-b border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Daftar Pengajuan Perangkat ({filteredData.length} dari {data.length} Entri)
                </h2>
                <p className="text-xs text-slate-500">
                  Klik pada baris atau tombol Detail untuk melihat bukti foto/video dan mengirim konfirmasi WhatsApp
                </p>
              </div>
              {(searchQuery ||
                selectedDevice !== 'Semua' ||
                selectedSubmissionType !== 'Semua' ||
                selectedStatusTag !== 'Semua') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDevice('Semua');
                    setSelectedSubmissionType('Semua');
                    setSelectedStatusTag('Semua');
                  }}
                  className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reset Semua Filter</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Input Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, KDKMP, SN, lokasi..."
                  className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                />
              </div>

              {/* Filter Jenis Perangkat */}
              <div className="relative">
                <select
                  value={selectedDevice}
                  onChange={(e) => setSelectedDevice(e.target.value)}
                  aria-label="Filter Jenis Perangkat"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                >
                  {deviceOptions.map((dev) => (
                    <option key={dev} value={dev}>
                      {dev === 'Semua' ? 'Semua Jenis Perangkat' : `Perangkat: ${dev}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter Jenis Pengajuan */}
              <div className="relative">
                <select
                  value={selectedSubmissionType}
                  onChange={(e) => setSelectedSubmissionType(e.target.value)}
                  aria-label="Filter Jenis Pengajuan"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                >
                  <option value="Semua">Semua Jenis Pengajuan</option>
                  <option value="Penggantian Unit">Penggantian Unit</option>
                  <option value="Perbaikan Unit">Perbaikan Unit</option>
                </select>
              </div>

              {/* Filter Tag Status */}
              <div className="relative">
                <select
                  value={selectedStatusTag}
                  onChange={(e) => setSelectedStatusTag(e.target.value)}
                  aria-label="Filter Tag Status"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                >
                  <option value="Semua">Semua Tag Status</option>
                  <option value="Prioritas Troubleshooting Gagal">Prioritas Troubleshooting Gagal</option>
                  <option value="SN Kosong / 0">SN Kosong / 0</option>
                  <option value="Multi-Unit Pemohon">Multi-Unit Pemohon</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tabel Responsif */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 w-12 text-center">No</th>
                  <th className="py-3.5 px-4">KDKMP & Pemohon</th>
                  <th className="py-3.5 px-4">Perangkat</th>
                  <th className="py-3.5 px-4">Jenis Pengajuan</th>
                  <th className="py-3.5 px-4">Serial Number</th>
                  <th className="py-3.5 px-4">Ringkasan Kendala</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-sm">
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-slate-500">
                      Tidak ada data pengajuan yang cocok dengan kriteria filter saat ini.
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item) => {
                    const isPenggantian = item.Jenis_Pengajuan.toLowerCase().includes('penggantian');
                    const isSnZero = item.Serial_Number_Lama === '0' || !item.Serial_Number_Lama;
                    const isPriority = hasFailedTroubleshooting(item.Alasan_Pengajuan);
                    const multi = isMultiUnit(item);

                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedItem(item)}
                        className="hover:bg-blue-50/40 transition cursor-pointer group"
                      >
                        <td className="py-3.5 px-4 text-center font-medium text-slate-500">
                          {item.id}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900 group-hover:text-blue-700 transition">
                            {item.Nama_KDKMP}
                          </div>
                          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span>{item.Nama_Pemohon}</span>
                            {multi && (
                              <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                Multi-Unit
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800">
                            {item.Jenis_Perangkat}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                              isPenggantian
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isPenggantian ? 'bg-blue-600' : 'bg-amber-600'
                              }`}
                            />
                            {item.Jenis_Pengajuan}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {isSnZero ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                              SN: 0 (Belum Ada)
                            </span>
                          ) : (
                            <code className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-1 rounded">
                              {item.Serial_Number_Lama}
                            </code>
                          )}
                        </td>
                        <td className="py-3.5 px-4 max-w-xs">
                          <p className="text-xs text-slate-700 line-clamp-2">
                            {item.Alasan_Pengajuan}
                          </p>
                          {isPriority && (
                            <span className="inline-block mt-1 text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded">
                              Prioritas: Troubleshooting Gagal
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedItem(item);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-blue-600 border border-blue-200 hover:bg-blue-600 hover:text-white transition cursor-pointer"
                          >
                            <span>Detail</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Modal Detail & Generator WhatsApp */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-200 flex items-center justify-between z-10">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-600 text-white">
                  Tiket #{selectedItem.id}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  {selectedItem.Nama_KDKMP}
                </h3>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              {/* Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-sm">
                <div className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">Nama Pemohon</div>
                    <div className="font-semibold text-slate-900">{selectedItem.Nama_Pemohon}</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">Waktu Laporan</div>
                    <div className="font-medium text-slate-800">{selectedItem.Timestamp}</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">Nomor WhatsApp</div>
                    <div className="font-semibold text-slate-900">{selectedItem.Nomor_WhatsApp}</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">Email</div>
                    <div className="font-medium text-slate-800 break-all">{selectedItem.Email}</div>
                  </div>
                </div>

                <div className="sm:col-span-2 flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">Alamat Lengkap</div>
                    <div className="font-medium text-slate-800">{selectedItem.Lokasi_Alamat}</div>
                  </div>
                </div>
              </div>

              {/* Detail Perangkat & Kendala */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Spesifikasi Perangkat & Keluhan
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl border border-slate-200 bg-white">
                    <div className="text-xs text-slate-500">Jenis Pengajuan</div>
                    <div className="font-bold text-blue-700 mt-0.5">{selectedItem.Jenis_Pengajuan}</div>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-white">
                    <div className="text-xs text-slate-500">Jenis Perangkat</div>
                    <div className="font-bold text-slate-900 mt-0.5">{selectedItem.Jenis_Perangkat}</div>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-white">
                    <div className="text-xs text-slate-500">Serial Number Lama</div>
                    <div className="font-mono text-xs font-bold text-slate-900 mt-1 break-all">
                      {selectedItem.Serial_Number_Lama}
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80">
                  <div className="text-xs font-semibold text-amber-800 mb-1">
                    Alasan / Deskripsi Kerusakan Lengkap:
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed">
                    {selectedItem.Alasan_Pengajuan}
                  </p>
                </div>

                {selectedItem.Link_Bukti && (
                  <div>
                    <a
                      href={selectedItem.Link_Bukti}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition shadow-xs"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Buka Bukti Foto/Video (Google Drive)</span>
                    </a>
                  </div>
                )}
              </div>

              {/* Generator Konfirmasi WhatsApp */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4" />
                    <span>Template Konfirmasi WhatsApp Otomatis</span>
                  </h4>
                  <button
                    onClick={() => handleCopyWaMessage(selectedItem)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition cursor-pointer"
                  >
                    {copiedId === selectedItem.id ? (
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

                <pre className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200 text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                  {generateWhatsAppMessage(selectedItem)}
                </pre>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                  <a
                    href={`https://wa.me/${formatWhatsAppNumber(
                      selectedItem.Nomor_WhatsApp
                    )}?text=${encodeURIComponent(generateWhatsAppMessage(selectedItem))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition shadow-sm"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Kirim Langsung via WhatsApp ({formatWhatsAppNumber(selectedItem.Nomor_WhatsApp)})</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Drawer Asisten AI Analisis Data */}
      {isAiOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
          onClick={() => setIsAiOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col border-l border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="px-5 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5" />
                <div>
                  <h3 className="text-sm sm:text-base font-bold">
                    Asisten AI Analisis Data KDKMP
                  </h3>
                  <p className="text-[11px] text-blue-100">
                    Menganalisis {data.length} data aktif secara real-time
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAiOpen(false)}
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Prompt Chips */}
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex gap-2 overflow-x-auto">
              {[
                'Rangkum kerusakan UPS di Malang',
                'Daftar Printer Receipt ngeblok hitam',
                'Rekap unit pengganti & SN lama'
              ].map((preset) => (
                <button
                  key={preset}
                  onClick={() => handleSendAiQuery(preset)}
                  disabled={aiLoading}
                  className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-slate-300 text-slate-700 hover:border-blue-500 hover:text-blue-600 transition cursor-pointer disabled:opacity-50"
                >
                  {preset}
                </button>
              ))}
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white rounded-br-sm shadow-xs'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {aiLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-4 py-3 text-xs text-slate-500 flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                    <span>Sedang menganalisis data pengajuan...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendAiQuery();
              }}
              className="p-4 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Tanyakan analisis kerusakan, lokasi, SN..."
                className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiInput.trim()}
                className="p-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}