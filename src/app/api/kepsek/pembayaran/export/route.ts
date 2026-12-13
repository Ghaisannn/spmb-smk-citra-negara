import { unauthorized } from "@/lib/admin-guard";
import { nomorRegistrasi } from "@/lib/biodata-schema";
import { PROGRAM_LAPORAN } from "@/lib/kepsek-config";
import { kepsekOnly } from "@/lib/kepsek-guard";
import { getSemuaBayar } from "@/lib/pembayaran-admin";
import type { ProgramKode } from "@/lib/program-data";

const LABEL = {
  lunas: "Lunas",
  menunggu: "Menunggu Verifikasi",
  belum: "Belum Bayar",
  ditolak: "Bukti Ditolak",
  lewat: "Lewat Batas",
} as const;

function cell(v: string) {
  const s = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!(await kepsekOnly())) return unauthorized();

  const { rows } = await getSemuaBayar();
  const header = ["No. Registrasi", "Nama", "Email", "Program", "Status Pembayaran", "Jumlah (Rp)", "Bank Pengirim", "Nama Pengirim", "Batas Bayar (WIB)", "Waktu Bukti Masuk"];
  const lines = rows.map((r) => [
    nomorRegistrasi(r.id),
    r.nama,
    r.email,
    r.program ? (PROGRAM_LAPORAN[r.program as ProgramKode]?.tampil ?? r.program) : "",
    LABEL[r.status],
    String(r.jumlah),
    r.bank,
    r.pengirim,
    r.batas ?? "Tanpa batas",
    r.paidAt ? new Date(r.paidAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }) : "",
  ]);

  const csv =
    "\uFEFFsep=;\r\n" +
    [header.map(cell).join(";"), ...lines.map((l) => l.map(cell).join(";"))].join("\r\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pembayaran-spmb-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}