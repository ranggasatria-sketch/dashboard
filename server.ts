import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

interface SubmissionPayloadItem {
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

interface AnalyzeRequestBody {
  query?: unknown;
  history?: unknown;
  dataset?: unknown;
}

const SYSTEM_INSTRUCTION =
  "Anda adalah Asisten Analisis Data & Operasional Teknis KDKMP. " +
  "Jawab pertanyaan pengguna secara akurat, terstruktur (gunakan poin atau tabel Markdown ringkas bila sesuai), " +
  "dan padat dalam Bahasa Indonesia berdasarkan dataset pengajuan perangkat KDKMP yang diberikan. " +
  "Jangan mengarang data, nomor seri, nama pemohon, atau gerai di luar dataset yang diberikan. " +
  "Jika informasi tidak ditemukan dalam dataset, nyatakan dengan jelas.";

async function generateWithRetry(
  prompt: string,
  maxRetries = 2
): Promise<string> {
  const delays = [800, 1800];
  let lastError: unknown = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });
      const text = response.text?.trim();
      if (text) {
        return text;
      }
      throw new Error("Empty response from model");
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
      }
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.post("/api/analyze", async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            "GEMINI_API_KEY belum dikonfigurasi pada server. Silakan atur melalui panel Settings > Secrets.",
        });
        return;
      }

      const body = (req.body ?? {}) as AnalyzeRequestBody;
      const query = typeof body.query === "string" ? body.query.trim() : "";

      if (!query) {
        res.status(400).json({ error: "Pertanyaan tidak boleh kosong." });
        return;
      }

      if (query.length > 2000) {
        res
          .status(400)
          .json({ error: "Pertanyaan terlalu panjang (maksimal 2000 karakter)." });
        return;
      }

      if (!Array.isArray(body.dataset)) {
        res.status(400).json({ error: "Dataset pengajuan tidak valid." });
        return;
      }

      const sanitizedDataset = (body.dataset as SubmissionPayloadItem[])
        .slice(0, 500)
        .map((item) => ({
          id: Number(item?.id) || 0,
          Timestamp: String(item?.Timestamp ?? "-"),
          Email: String(item?.Email ?? "-"),
          Nama_Pemohon: String(item?.Nama_Pemohon ?? "-"),
          Nama_KDKMP: String(item?.Nama_KDKMP ?? "-"),
          Nomor_WhatsApp: String(item?.Nomor_WhatsApp ?? "-"),
          Lokasi_Alamat: String(item?.Lokasi_Alamat ?? "-"),
          Jenis_Pengajuan: String(item?.Jenis_Pengajuan ?? "-"),
          Jenis_Perangkat: String(item?.Jenis_Perangkat ?? "-"),
          Serial_Number_Lama: String(item?.Serial_Number_Lama ?? "-"),
          Alasan_Pengajuan: String(item?.Alasan_Pengajuan ?? "-"),
        }));

      const conversationContext = Array.isArray(body.history)
        ? (body.history as Array<{ role?: unknown; text?: unknown }>)
            .slice(-6)
            .filter(
              (m) =>
                (m?.role === "user" || m?.role === "assistant") &&
                typeof m?.text === "string"
            )
            .map(
              (m) =>
                `${m.role === "user" ? "Pengguna" : "Asisten"}: ${String(m.text).slice(0, 800)}`
            )
            .join("\n")
        : "";

      const fullPrompt = [
        `DATASET PENGAJUAN PERANGKAT KDKMP (${sanitizedDataset.length} entri):`,
        JSON.stringify(sanitizedDataset),
        conversationContext ? `\nRIWAYAT PERCAKAPAN TERKINI:\n${conversationContext}` : "",
        `\nPERTANYAAN PENGGUNA:\n${query}`,
      ]
        .filter(Boolean)
        .join("\n");

      const answer = await generateWithRetry(fullPrompt);
      res.json({ answer });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Terjadi kesalahan saat menganalisis data.";
      const status =
        typeof (error as { status?: unknown })?.status === "number"
          ? ((error as { status: number }).status)
          : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
