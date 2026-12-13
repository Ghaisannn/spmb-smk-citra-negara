import { hariTanggal } from "./admin-config";

const POLA = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})$/;

// "YYYY-MM-DD HH:MM" (WIB) -> epoch ms
export function parseWib(s: string): number {
  const m = POLA.exec(s);
  if (!m) return NaN;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4] - 7, +m[5]);
}

// Menerima "YYYY-MM-DDTHH:MM" atau "YYYY-MM-DD HH:MM", hasilnya "YYYY-MM-DD HH:MM" atau null.
export function normalizeBatas(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const m = POLA.exec(v.trim());
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (
    y < 2020 || y > 2100 ||
    dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d ||
    h > 23 || mi > 59
  ) {
    return null;
  }
  return `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}`;
}

// "Jumat, 20 Maret 2026 • 23.59 WIB"
export function formatBatasLabel(s: string) {
  const [tgl, jam] = s.split(" ");
  return `${hariTanggal(tgl)} • ${jam.replace(":", ".")} WIB`;
}

export function splitBatas(s: string | null) {
  if (!s) return { tanggal: "", jam: "23:59" };
  const [tanggal, jam] = s.split(" ");
  return { tanggal, jam };
}

export function tambahHari(iso: string, n: number) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + n)).toISOString().slice(0, 10);
}

export function sisaLabel(ms: number) {
  if (ms <= 0) return "sudah lewat";
  const m = Math.floor(ms / 60000);
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const mi = m % 60;
  if (d > 0) return `${d} hari ${h} jam`;
  if (h > 0) return `${h} jam ${mi} menit`;
  if (m >= 1) return `${m} menit`;
  return "kurang dari 1 menit";
}