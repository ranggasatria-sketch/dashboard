import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  X,
  RefreshCw,
  TableProperties,
  CheckCircle2,
  AlertTriangle,
  LogOut,
  Unplug,
} from 'lucide-react';
import type { LiveSheetConfig } from '../types';
import {
  extractSpreadsheetId,
  fetchSpreadsheetMetadata,
  SheetsAuthError,
} from '../services/googleSheets';
import { getAccessToken, clearCachedToken } from '../services/googleAuth';

interface GoogleSheetsSyncModalProps {
  isOpen: boolean;
  needsAuth: boolean;
  isLoggingIn: boolean;
  googleUser: User | null;
  activeConfig: LiveSheetConfig | null;
  onClose: () => void;
  onGoogleLogin: () => Promise<string | null>;
  onGoogleLogout: () => Promise<void>;
  onRequireReauth: () => void;
  onConnectSheet: (
    spreadsheetId: string,
    spreadsheetTitle: string,
    sheetName: string,
    intervalSeconds: number
  ) => Promise<void>;
  onDisconnectSheet: () => void;
}

const PREF_STORAGE_KEY = 'kdkmp_live_sheet_prefs';

export function GoogleSheetsSyncModal({
  isOpen,
  needsAuth,
  isLoggingIn,
  googleUser,
  activeConfig,
  onClose,
  onGoogleLogin,
  onGoogleLogout,
  onRequireReauth,
  onConnectSheet,
  onDisconnectSheet,
}: GoogleSheetsSyncModalProps) {
  const [sheetInput, setSheetInput] = useState('');
  const [sheetTitle, setSheetTitle] = useState('');
  const [availableTabs, setAvailableTabs] = useState<string[]>([]);
  const [selectedTab, setSelectedTab] = useState('');
  const [intervalSeconds, setIntervalSeconds] = useState<number>(30);
  const [isLoadingMeta, setIsLoadingMeta] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (activeConfig) {
      setSheetInput(activeConfig.spreadsheetId);
      setSheetTitle(activeConfig.spreadsheetTitle);
      setSelectedTab(activeConfig.sheetName);
      setIntervalSeconds(activeConfig.intervalSeconds);
      if (!availableTabs.includes(activeConfig.sheetName)) {
        setAvailableTabs([activeConfig.sheetName]);
      }
    } else {
      try {
        const saved = localStorage.getItem(PREF_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as {
            spreadsheetId?: string;
            intervalSeconds?: number;
          };
          if (parsed.spreadsheetId) setSheetInput(parsed.spreadsheetId);
          if (typeof parsed.intervalSeconds === 'number') {
            setIntervalSeconds(parsed.intervalSeconds);
          }
        }
      } catch {
        // Ignore storage read errors
      }
    }
  }, [isOpen, activeConfig]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFetchMetadata = async () => {
    setErrorMsg(null);
    const id = extractSpreadsheetId(sheetInput);
    if (!id) {
      setErrorMsg(
        'Link atau ID Google Spreadsheet tidak valid. Tempelkan URL lengkap Google Sheets atau ID spreadsheet.'
      );
      return;
    }

    const token = getAccessToken();
    if (!token) {
      onRequireReauth();
      setErrorMsg('Sesi akses Google telah berakhir. Silakan masuk kembali dengan Google.');
      return;
    }

    setIsLoadingMeta(true);
    try {
      const meta = await fetchSpreadsheetMetadata(id, token);
      setSheetTitle(meta.title);
      setAvailableTabs(meta.sheets);
      setSelectedTab((prev) =>
        prev && meta.sheets.includes(prev) ? prev : meta.sheets[0]
      );
    } catch (err) {
      if (err instanceof SheetsAuthError) {
        clearCachedToken();
        onRequireReauth();
        setErrorMsg(
          'Akses Google Sheets ditolak atau kedaluwarsa. Silakan masuk ulang dengan akun Google.'
        );
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : 'Gagal membaca metadata spreadsheet.'
        );
      }
    } finally {
      setIsLoadingMeta(false);
    }
  };

  const handleSubmitConnect = async () => {
    setErrorMsg(null);
    const id = extractSpreadsheetId(sheetInput);
    if (!id) {
      setErrorMsg('Link atau ID Google Spreadsheet belum valid.');
      return;
    }
    if (!selectedTab) {
      setErrorMsg('Muat daftar tab terlebih dahulu lalu pilih nama tab sheet.');
      return;
    }

    setIsSyncing(true);
    try {
      try {
        localStorage.setItem(
          PREF_STORAGE_KEY,
          JSON.stringify({ spreadsheetId: id, intervalSeconds })
        );
      } catch {
        // Ignore storage errors
      }
      await onConnectSheet(
        id,
        sheetTitle || 'Google Spreadsheet',
        selectedTab,
        intervalSeconds
      );
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal menyinkronkan data dari Google Sheets.'
      );
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheets-modal-title"
    >
      <div
        className="bg-white rounded-xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg shrink-0">
              <TableProperties className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3
                id="sheets-modal-title"
                className="text-base font-semibold text-slate-900 truncate"
              >
                Koneksi Live Google Sheets
              </h3>
              <p className="text-xs text-slate-500">
                Sinkronkan dashboard langsung dari spreadsheet Anda
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan Google Sheets"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {needsAuth ? (
            <div className="py-4 space-y-4 text-center">
              <p className="text-sm text-slate-600 leading-relaxed">
                Masuk dengan akun Google yang memiliki akses baca ke Google Spreadsheet
                pengajuan perangkat KDKMP Anda.
              </p>
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={onGoogleLogin}
                  disabled={isLoggingIn}
                  className="inline-flex items-center gap-3 px-5 py-2.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-medium text-sm shadow-xs transition cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <svg
                    className="w-5 h-5 shrink-0"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                  <span>
                    {isLoggingIn ? 'Menghubungkan...' : 'Sign in with Google'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-slate-700 truncate">
                    Masuk sebagai{' '}
                    <strong className="text-slate-900">
                      {googleUser?.email || googleUser?.displayName || 'Akun Google'}
                    </strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onGoogleLogout}
                  className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar</span>
                </button>
              </div>

              <div>
                <label
                  htmlFor="spreadsheet-url-input"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  URL atau ID Google Spreadsheet
                </label>
                <div className="flex gap-2">
                  <input
                    id="spreadsheet-url-input"
                    type="text"
                    value={sheetInput}
                    onChange={(e) => setSheetInput(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    className="flex-1 min-w-0 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition"
                  />
                  <button
                    type="button"
                    onClick={handleFetchMetadata}
                    disabled={isLoadingMeta || !sheetInput.trim()}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isLoadingMeta ? 'Memuat...' : 'Muat Tab'}
                  </button>
                </div>
              </div>

              {sheetTitle && (
                <div className="text-xs text-slate-600">
                  Spreadsheet terdeteksi:{' '}
                  <strong className="text-slate-900">{sheetTitle}</strong>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="sheet-tab-select"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Pilih Tab Sheet
                  </label>
                  <select
                    id="sheet-tab-select"
                    value={selectedTab}
                    onChange={(e) => setSelectedTab(e.target.value)}
                    disabled={availableTabs.length === 0}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white disabled:opacity-50 transition"
                  >
                    {availableTabs.length === 0 ? (
                      <option value="">Klik Muat Tab dulu</option>
                    ) : (
                      availableTabs.map((tab) => (
                        <option key={tab} value={tab}>
                          {tab}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sync-interval-select"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Interval Auto-Sync Live
                  </label>
                  <select
                    id="sync-interval-select"
                    value={intervalSeconds}
                    onChange={(e) => setIntervalSeconds(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition"
                  >
                    <option value={15}>Setiap 15 detik</option>
                    <option value={30}>Setiap 30 detik</option>
                    <option value={60}>Setiap 60 detik</option>
                    <option value={0}>Manual saja</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
                {activeConfig ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDisconnectSheet();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Unplug className="w-3.5 h-3.5" />
                    <span>Putuskan Koneksi Live</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitConnect}
                    disabled={isSyncing || !selectedTab}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`}
                    />
                    <span>
                      {isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Live'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
