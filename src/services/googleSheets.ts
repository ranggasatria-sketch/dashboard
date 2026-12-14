import type { SubmissionRecord } from '../types';
import { mapRowsToSubmissions } from '../utils/submissionHelpers';

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  sheets: string[];
}

export class SheetsAuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }

  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

export async function fetchSpreadsheetMetadata(
  spreadsheetId: string,
  accessToken: string
): Promise<SpreadsheetMetadata> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}?fields=properties.title,sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    const errPayload = (await res.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    const msg =
      errPayload?.error?.message ||
      `Gagal membaca metadata spreadsheet (HTTP ${res.status}).`;
    if (res.status === 401 || res.status === 403) {
      throw new SheetsAuthError(msg, res.status);
    }
    throw new Error(msg);
  }

  const json = (await res.json()) as {
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string } }>;
  };

  const title = json.properties?.title || 'Spreadsheet Tanpa Judul';
  const sheets = (json.sheets ?? [])
    .map((s) => s.properties?.title)
    .filter((t): t is string => Boolean(t));

  if (sheets.length === 0) {
    throw new Error('Spreadsheet ini tidak memiliki tab sheet.');
  }

  return { spreadsheetId, title, sheets };
}

export async function fetchSheetSubmissions(
  spreadsheetId: string,
  sheetName: string,
  accessToken: string
): Promise<SubmissionRecord[]> {
  const escapedTab = `'${sheetName.replace(/'/g, "''")}'`;
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(escapedTab)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    const errPayload = (await res.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    const msg =
      errPayload?.error?.message ||
      `Gagal mengambil data sheet "${sheetName}" (HTTP ${res.status}).`;
    if (res.status === 401 || res.status === 403) {
      throw new SheetsAuthError(msg, res.status);
    }
    throw new Error(msg);
  }

  const json = (await res.json()) as { values?: unknown[][] };
  const rawValues = Array.isArray(json.values) ? json.values : [];
  const normalizedRows = rawValues.map((row) =>
    Array.isArray(row) ? row.map((cell) => String(cell ?? '')) : []
  );

  return mapRowsToSubmissions(normalizedRows);
}
