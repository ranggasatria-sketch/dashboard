import { useState, useMemo, useRef, useEffect, useCallback, type ChangeEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  Search,
  Upload,
  Download,
  AlertTriangle,
  CheckCircle2,
  Wrench,
  RefreshCw,
  HardDrive,
  X,
  Sparkles,
  ShieldAlert,
  FileSpreadsheet,
  ChevronRight,
  TableProperties,
} from 'lucide-react';
import { INITIAL_DATA } from './data/initialData';
import type {
  SubmissionRecord,
  StatusTagFilter,
  ChatMessage,
  ToastNotification,
  LiveSheetConfig,
} from './types';
import {
  categorizeProblem,
  hasFailedTroubleshooting,
  getSubmitterKey,
  parseCSV,
  generateWhatsAppMessage,
  exportSubmissionsCSV,
} from './utils/submissionHelpers';
import {
  initAuth,
  googleSignIn,
  getAccessToken,
  clearCachedToken,
  logoutGoogle,
} from './services/googleAuth';
import { fetchSheetSubmissions, SheetsAuthError } from './services/googleSheets';
import { ChartsSection } from './components/ChartsSection';
import { InsightsPanel } from './components/InsightsPanel';
import { DetailModal } from './components/DetailModal';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';
import { GoogleSheetsSyncModal } from './components/GoogleSheetsSyncModal';

export default function App() {
  const [data, setData] = useState<SubmissionRecord[]>(INITIAL_DATA);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDevice, setSelectedDevice] = useState('Semua');
  const [selectedSubmissionType, setSelectedSubmissionType] = useState('Semua');
  const [selectedStatusTag, setSelectedStatusTag] = useState<StatusTagFilter>('Semua');
  const [selectedItem, setSelectedItem] = useState<SubmissionRecord | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [notification, setNotification] = useState<ToastNotification | null>(null);

  const [isAiOpen, setIsAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text:
        'Halo! Saya Asisten Analisis Data Perangkat KDKMP. Silakan tanyakan apa saja terkait data pengajuan aktif ini, misalnya:\n' +
        '• "Rangkum semua kerusakan UPS di Kabupaten Malang"\n' +
        '• "Buatkan daftar pengiriman unit pengganti beserta SN lama"\n' +
        '• "Siapa saja yang mengalami masalah Printer Receipt ngeblok hitam?"',
    },
  ]);

  const [needsAuth, setNeedsAuth] = useState(true);
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState(false);
  const [liveSheetConfig, setLiveSheetConfig] = useState<LiveSheetConfig | null>(null);
  const [isSyncingSheet, setIsSyncingSheet] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3500);
  }, []);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user) => {
        setGoogleUser(user);
        setNeedsAuth(false);
      },
      () => {
        setGoogleUser(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  const syncLiveSheet = useCallback(
    async (
      spreadsheetId: string,
      spreadsheetTitle: string,
      sheetName: string,
      intervalSeconds: number,
      silent = false
    ) => {
      const token = getAccessToken();
      if (!token) {
        setNeedsAuth(true);
        if (!silent) {
          throw new Error('Silakan masuk dengan Google terlebih dahulu.');
        }
        return;
      }

      setIsSyncingSheet(true);
      try {
        const records = await fetchSheetSubmissions(spreadsheetId, sheetName, token);
        if (records.length === 0) {
          throw new Error(
            `Tab "${sheetName}" kosong atau tidak memiliki baris data di bawah header.`
          );
        }
        const nowTime = new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
        setData(records);
        setLiveSheetConfig({
          spreadsheetId,
          spreadsheetTitle,
          sheetName,
          intervalSeconds,
          lastSyncedAt: nowTime,
        });
        if (!silent) {
          showToast(
            `Berhasil sinkronisasi ${records.length} entri live dari "${spreadsheetTitle}".`
          );
        }
      } catch (err) {
        if (err instanceof SheetsAuthError) {
          clearCachedToken();
          setNeedsAuth(true);
          showToast(
            'Sesi Google Sheets berakhir. Silakan masuk kembali untuk melanjutkan live sync.',
            'error'
          );
        }
        if (!silent) {
          throw err;
        }
      } finally {
        setIsSyncingSheet(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (!liveSheetConfig || liveSheetConfig.intervalSeconds <= 0 || needsAuth) {
      return;
    }

    const timer = window.setInterval(() => {
      void syncLiveSheet(
        liveSheetConfig.spreadsheetId,
        liveSheetConfig.spreadsheetTitle,
        liveSheetConfig.sheetName,
        liveSheetConfig.intervalSeconds,
        true
      );
    }, liveSheetConfig.intervalSeconds * 1000);

    return () => window.clearInterval(timer);
  }, [liveSheetConfig, needsAuth, syncLiveSheet]);

  const handleGoogleLogin = async (): Promise<string | null> => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setNeedsAuth(false);
        showToast('Berhasil terhubung dengan akun Google.');
        return result.accessToken;
      }
      return null;
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Gagal masuk dengan Google.',
        'error'
      );
      return null;
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogout = async () => {
    await logoutGoogle();
    setGoogleUser(null);
    setNeedsAuth(true);
    setLiveSheetConfig(null);
    showToast('Koneksi akun Google diputuskan.');
  };

  const handleConnectSheet = async (
    spreadsheetId: string,
    spreadsheetTitle: string,
    sheetName: string,
    intervalSeconds: number
  ) => {
    await syncLiveSheet(spreadsheetId, spreadsheetTitle, sheetName, intervalSeconds, false);
  };

  const handleDisconnectSheet = () => {
    setLiveSheetConfig(null);
    setData(INITIAL_DATA);
    showToast('Koneksi live Google Sheets diputuskan. Kembali ke data bawaan.');
  };

  const multiUnitSubmitters = useMemo(() => {
    const counts: Record<string, number> = {};
    data.forEach((item) => {
      const key = getSubmitterKey(item);
      counts[key] = (counts[key] || 0) + 1;
    });
    return new Set(Object.keys(counts).filter((k) => counts[k] > 1));
  }, [data]);

  const isMultiUnit = (item: SubmissionRecord) =>
    multiUnitSubmitters.has(getSubmitterKey(item));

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
      snZero,
    };
  }, [data]);

  const deviceChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    data.forEach((item) => {
      const dev = item.Jenis_Perangkat || 'Lainnya';
      counts[dev] = (counts[dev] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, jumlah]) => ({ name, jumlah }))
      .sort((a, b) => b.jumlah - a.jumlah);
  }, [data]);

  const problemChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    data.forEach((item) => {
      const cat = categorizeProblem(item.Alasan_Pengajuan, item.Serial_Number_Lama);
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [data]);

  const insights = useMemo(() => {
    const multiNames = Array.from(
      new Set(
        data
          .filter((d) => multiUnitSubmitters.has(getSubmitterKey(d)))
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
      snZeroList,
    };
  }, [data, multiUnitSubmitters]);

  const deviceOptions = useMemo(() => {
    const set = new Set(data.map((d) => d.Jenis_Perangkat));
    return ['Semua', ...Array.from(set)];
  }, [data]);

  const filteredData = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return data.filter((item) => {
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
        matchesTag = multiUnitSubmitters.has(getSubmitterKey(item));
      }

      return matchesSearch && matchesDevice && matchesType && matchesTag;
    });
  }, [
    data,
    searchQuery,
    selectedDevice,
    selectedSubmissionType,
    selectedStatusTag,
    multiUnitSubmitters,
  ]);

  const hasActiveFilters = Boolean(
    searchQuery ||
      selectedDevice !== 'Semua' ||
      selectedSubmissionType !== 'Semua' ||
      selectedStatusTag !== 'Semua'
  );

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedDevice('Semua');
    setSelectedSubmissionType('Semua');
    setSelectedStatusTag('Semua');
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const result = typeof event.target?.result === 'string' ? event.target.result : '';
        const parsed = parseCSV(result);
        if (parsed.length === 0) {
          showToast('Format CSV tidak valid atau file kosong.', 'error');
          return;
        }
        setLiveSheetConfig(null);
        setData(parsed);
        resetAllFilters();
        showToast(`Berhasil memuat ${parsed.length} data pengajuan dari CSV.`);
      } catch {
        showToast('Gagal membaca file CSV.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportCSV = () => {
    exportSubmissionsCSV(filteredData);
    showToast(`Laporan (${filteredData.length} entri) berhasil diunduh.`);
  };

  const handleCopyWaMessage = (item: SubmissionRecord) => {
    const msg = generateWhatsAppMessage(item);
    navigator.clipboard.writeText(msg);
    setCopiedId(item.id);
    showToast('Pesan konfirmasi WhatsApp disalin ke clipboard.');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleSendAiQuery = async (customPrompt?: string) => {
    const queryText = (customPrompt ?? aiInput).trim();
    if (!queryText || aiLoading) return;

    const updatedHistory: ChatMessage[] = [...chatMessages, { role: 'user', text: queryText }];
    setChatMessages(updatedHistory);
    if (!customPrompt) setAiInput('');
    setAiLoading(true);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: queryText,
          history: chatMessages,
          dataset: data,
        }),
      });

      const payload = (await response.json()) as { answer?: string; error?: string };

      if (!response.ok || !payload.answer) {
        const errMsg =
          payload.error ||
          'Terjadi kendala saat menghubungi layanan analisis AI. Silakan coba lagi.';
        setChatMessages((prev) => [
          ...prev,
          { role: 'assistant', text: `Gagal memproses analisis: ${errMsg}` },
        ]);
      } else {
        setChatMessages((prev) => [...prev, { role: 'assistant', text: payload.answer! }]);
      }
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Maaf, koneksi ke server analisis terputus. Silakan periksa jaringan Anda dan coba kembali.',
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {notification && (
        <div
          role="status"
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

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 bg-blue-600 text-white rounded-lg shrink-0">
              <HardDrive className="w-4 h-4" />
            </div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate whitespace-nowrap">
              Monitoring Perangkat KDKMP
            </h1>
          </div>

          <nav
            aria-label="Navigasi bagian dashboard"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#ringkasan"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Ringkasan
            </a>
            <a
              href="#analitik"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Analitik
            </a>
            <a
              href="#anomali"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Anomali
            </a>
            <a
              href="#daftar-pengajuan"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Daftar Tiket
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsAiOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Asisten AI Analisis Data</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
              <span>RMA &amp; Perbaikan</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{data.length} Entri Terdata</span>
              {liveSheetConfig && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                    <span
                      className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"
                      aria-hidden="true"
                    />
                    <span>
                      Live Google Sheets: {liveSheetConfig.spreadsheetTitle} ({liveSheetConfig.sheetName})
                    </span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    Sync {liveSheetConfig.lastSyncedAt}
                  </span>
                </>
              )}
            </div>
            <p className="text-sm text-slate-600 max-w-2xl">
              Pemantauan real-time klaim kerusakan, penggantian unit, dan verifikasi serial
              number perangkat kasir gerai KDKMP.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {liveSheetConfig && (
              <button
                type="button"
                disabled={isSyncingSheet}
                onClick={() =>
                  void syncLiveSheet(
                    liveSheetConfig.spreadsheetId,
                    liveSheetConfig.spreadsheetTitle,
                    liveSheetConfig.sheetName,
                    liveSheetConfig.intervalSeconds,
                    false
                  )
                }
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isSyncingSheet ? 'animate-spin' : ''}`}
                />
                <span>Sync Sekarang</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsSheetsModalOpen(true)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                liveSheetConfig
                  ? 'bg-white text-emerald-700 border border-emerald-300 hover:bg-emerald-50'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              <TableProperties className="w-4 h-4 shrink-0" />
              <span>
                {liveSheetConfig ? 'Atur Live Sheets' : 'Hubungkan Google Sheets'}
              </span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 transition cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Upload className="w-4 h-4 text-slate-500" />
              <span>Upload CSV Baru</span>
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 transition cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span>Export Laporan CSV</span>
            </button>
          </div>
        </section>

        <section id="ringkasan" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-5 border border-slate-200 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Total Pengajuan</span>
              <FileSpreadsheet className="w-4 h-4 text-slate-500 shrink-0" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900 tabular-nums">
                {kpiStats.total}
              </span>
              <span className="text-xs text-slate-500">tiket laporan</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Seluruh formulir masuk yang tercatat di sistem
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setSelectedSubmissionType(
                selectedSubmissionType === 'Penggantian Unit' ? 'Semua' : 'Penggantian Unit'
              )
            }
            className={`text-left bg-white rounded-xl p-5 border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              selectedSubmissionType === 'Penggantian Unit'
                ? 'border-blue-600 ring-2 ring-blue-600/15'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-blue-700">Penggantian Unit</span>
              <RefreshCw className="w-4 h-4 text-blue-600 shrink-0" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900 tabular-nums">
                {kpiStats.penggantian}
              </span>
              <span className="text-xs font-semibold text-blue-700 tabular-nums">
                · {kpiStats.penggantianPct}%
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Klaim RMA / penggantian perangkat baru
            </p>
          </button>

          <button
            type="button"
            onClick={() =>
              setSelectedSubmissionType(
                selectedSubmissionType === 'Perbaikan Unit' ? 'Semua' : 'Perbaikan Unit'
              )
            }
            className={`text-left bg-white rounded-xl p-5 border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
              selectedSubmissionType === 'Perbaikan Unit'
                ? 'border-amber-600 ring-2 ring-amber-600/15'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-700">Perbaikan Unit</span>
              <Wrench className="w-4 h-4 text-amber-600 shrink-0" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900 tabular-nums">
                {kpiStats.perbaikan}
              </span>
              <span className="text-xs font-semibold text-amber-700 tabular-nums">
                · {kpiStats.perbaikanPct}%
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Kendala konfigurasi jaringan / konektivitas
            </p>
          </button>

          <button
            type="button"
            onClick={() =>
              setSelectedStatusTag(
                selectedStatusTag === 'SN Kosong / 0' ? 'Semua' : 'SN Kosong / 0'
              )
            }
            className={`text-left bg-white rounded-xl p-5 border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 ${
              selectedStatusTag === 'SN Kosong / 0'
                ? 'border-rose-600 ring-2 ring-rose-600/15'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-700">
                Belum Terima Unit (SN 0)
              </span>
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900 tabular-nums">
                {kpiStats.snZero}
              </span>
              <span className="text-xs font-medium text-rose-700">kasus verifikasi</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Unit tidak ada dalam paket awal (SN = 0)
            </p>
          </button>
        </section>

        <div id="analitik">
          <ChartsSection
            deviceChartData={deviceChartData}
            problemChartData={problemChartData}
            selectedDevice={selectedDevice}
            onSelectDevice={setSelectedDevice}
          />
        </div>

        <div id="anomali">
          <InsightsPanel
            multiNames={insights.multiNames}
            failedTroubleshootingList={insights.failedTroubleshootingList}
            snZeroList={insights.snZeroList}
            selectedStatusTag={selectedStatusTag}
            onToggleStatusTag={setSelectedStatusTag}
          />
        </div>

        <section
          id="daftar-pengajuan"
          className="bg-white rounded-xl border border-slate-200 overflow-hidden"
        >
          <div className="p-5 sm:p-6 border-b border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900 tabular-nums">
                  Daftar Pengajuan Perangkat ({filteredData.length} dari {data.length} Entri)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Klik baris atau tombol Detail untuk melihat bukti foto/video dan mengirim
                  konfirmasi WhatsApp
                </p>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reset Semua Filter</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, KDKMP, SN, lokasi..."
                  aria-label="Cari pengajuan"
                  className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition"
                />
              </div>

              <select
                value={selectedDevice}
                onChange={(e) => setSelectedDevice(e.target.value)}
                aria-label="Filter Jenis Perangkat"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition cursor-pointer"
              >
                {deviceOptions.map((dev) => (
                  <option key={dev} value={dev}>
                    {dev === 'Semua' ? 'Semua Jenis Perangkat' : `Perangkat: ${dev}`}
                  </option>
                ))}
              </select>

              <select
                value={selectedSubmissionType}
                onChange={(e) => setSelectedSubmissionType(e.target.value)}
                aria-label="Filter Jenis Pengajuan"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition cursor-pointer"
              >
                <option value="Semua">Semua Jenis Pengajuan</option>
                <option value="Penggantian Unit">Penggantian Unit</option>
                <option value="Perbaikan Unit">Perbaikan Unit</option>
              </select>

              <select
                value={selectedStatusTag}
                onChange={(e) => setSelectedStatusTag(e.target.value as StatusTagFilter)}
                aria-label="Filter Tag Status"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition cursor-pointer"
              >
                <option value="Semua">Semua Tag Status</option>
                <option value="Prioritas Troubleshooting Gagal">
                  Prioritas Troubleshooting Gagal
                </option>
                <option value="SN Kosong / 0">SN Kosong / 0</option>
                <option value="Multi-Unit Pemohon">Multi-Unit Pemohon</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 w-12 text-center">No</th>
                  <th className="py-3 px-4">KDKMP &amp; Pemohon</th>
                  <th className="py-3 px-4">Perangkat</th>
                  <th className="py-3 px-4">Jenis Pengajuan</th>
                  <th className="py-3 px-4">Serial Number</th>
                  <th className="py-3 px-4">Ringkasan Kendala</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 px-4 text-center">
                      <p className="text-sm font-medium text-slate-700">
                        Tidak ada data pengajuan yang cocok dengan filter saat ini.
                      </p>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={resetAllFilters}
                          className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                        >
                          Reset Semua Filter
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item) => {
                    const isPenggantian = item.Jenis_Pengajuan.toLowerCase().includes(
                      'penggantian'
                    );
                    const isSnZero =
                      item.Serial_Number_Lama === '0' || !item.Serial_Number_Lama;
                    const isPriority = hasFailedTroubleshooting(item.Alasan_Pengajuan);
                    const multi = isMultiUnit(item);

                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedItem(item)}
                        className="hover:bg-blue-50/40 transition-colors cursor-pointer group"
                      >
                        <td className="py-3 px-4 text-center font-mono tabular-nums text-xs text-slate-500">
                          {item.id}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                            {item.Nama_KDKMP}
                          </div>
                          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span>{item.Nama_Pemohon}</span>
                            {multi && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-indigo-700">
                                  Multi-Unit
                                </span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-medium text-slate-800">
                          {item.Jenis_Perangkat}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                              isPenggantian ? 'text-blue-700' : 'text-amber-700'
                            }`}
                          >
                            {isPenggantian ? (
                              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <Wrench className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span>{item.Jenis_Pengajuan}</span>
                          </span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {isSnZero ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 font-mono tabular-nums">
                              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                              <span>SN: 0 (Belum Ada)</span>
                            </span>
                          ) : (
                            <code className="text-xs font-mono tabular-nums text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                              {item.Serial_Number_Lama}
                            </code>
                          )}
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed">
                            {item.Alasan_Pengajuan}
                          </p>
                          {isPriority && (
                            <div className="mt-1 text-[11px] font-semibold text-amber-700">
                              Prioritas · Troubleshooting Gagal
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedItem(item);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-blue-700 border border-blue-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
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

      <DetailModal
        item={selectedItem}
        copiedId={copiedId}
        onClose={() => setSelectedItem(null)}
        onCopyWaMessage={handleCopyWaMessage}
      />

      <AiAssistantDrawer
        isOpen={isAiOpen}
        datasetCount={data.length}
        messages={chatMessages}
        inputValue={aiInput}
        isLoading={aiLoading}
        onClose={() => setIsAiOpen(false)}
        onInputChange={setAiInput}
        onSendQuery={handleSendAiQuery}
      />

      <GoogleSheetsSyncModal
        isOpen={isSheetsModalOpen}
        needsAuth={needsAuth}
        isLoggingIn={isLoggingIn}
        googleUser={googleUser}
        activeConfig={liveSheetConfig}
        onClose={() => setIsSheetsModalOpen(false)}
        onGoogleLogin={handleGoogleLogin}
        onGoogleLogout={handleGoogleLogout}
        onRequireReauth={() => setNeedsAuth(true)}
        onConnectSheet={handleConnectSheet}
        onDisconnectSheet={handleDisconnectSheet}
      />
    </div>
  );
}
