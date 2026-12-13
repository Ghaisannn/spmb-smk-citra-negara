import pool from "@/lib/db";
import type { RowDataPacket } from "mysql2";
import { todayWib } from "./admin-config";
import { getBatasGlobal } from "./batas-bayar";
import { parseWib, tambahHari } from "./batas-config";
import { BIAYA_PENDAFTARAN } from "./pembayaran-config";

export type StatusGabung = "lunas" | "menunggu" | "belum" | "ditolak" | "lewat";

export type BayarRow = {
  id: number;
  nama: string;
  email: string;
  program: string;
  status: StatusGabung;
  jumlah: number;
  bank: string;
  pengirim: string;
  paidAt: string | null;
  verifiedAt: string | null;
  catatan: string;
  batas: string | null;
  khusus: boolean;
};

const URUTAN: Record<StatusGabung, number> = {
  lewat: 0, belum: 1, ditolak: 2, menunggu: 3, lunas: 4,
};

const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);

// Semua siswa aktif yang formulirnya sudah terkirim (merekalah yang wajib bayar).
export async function getSemuaBayar() {
  const batasGlobal = await getBatasGlobal();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT u.id, u.nama, u.email, pp.program,
            pay.status AS pay_status, pay.jumlah, pay.bank_pengirim, pay.nama_pengirim,
            pay.paid_at, pay.verified_at, pay.catatan,
            bb.batas AS batas_khusus
     FROM users u
     JOIN biodata b ON b.user_id = u.id AND b.status = 'terkirim'
     LEFT JOIN pilihan_program pp ON pp.user_id = u.id
     LEFT JOIN pembayaran pay ON pay.user_id = u.id
     LEFT JOIN batas_bayar_siswa bb ON bb.user_id = u.id
     WHERE u.role = 'calon_siswa' AND u.status = 'aktif'
     ORDER BY b.submitted_at DESC, u.id DESC`
  );

  const now = Date.now();
  const out: BayarRow[] = rows.map((r) => {
    const khusus = (r.batas_khusus as string | null) ?? null;
    const batas = khusus ?? batasGlobal;
    const epoch = batas ? parseWib(batas) : null;
    const lewatBatas = epoch !== null && now > epoch;
    const raw = (r.pay_status ?? "belum_bayar") as string;

    let status: StatusGabung;
    if (raw === "lunas") status = "lunas";
    else if (raw === "menunggu_verifikasi") status = "menunggu";
    else if (lewatBatas) status = "lewat";
    else status = raw === "ditolak" ? "ditolak" : "belum";

    return {
      id: r.id,
      nama: r.nama,
      email: r.email,
      program: r.program ?? "",
      status,
      jumlah: r.jumlah === null || r.jumlah === undefined ? BIAYA_PENDAFTARAN : Number(r.jumlah),
      bank: r.bank_pengirim ?? "",
      pengirim: r.nama_pengirim ?? "",
      paidAt: iso(r.paid_at),
      verifiedAt: iso(r.verified_at),
      catatan: r.catatan ?? "",
      batas,
      khusus: khusus !== null,
    };
  });

  out.sort((a, b) => URUTAN[a.status] - URUTAN[b.status]);
  return { rows: out, batasGlobal };
}

export function ringkasBayar(rows: BayarRow[]) {
  const n = (s: StatusGabung) => rows.filter((r) => r.status === s).length;
  const sum = (s: StatusGabung) =>
    rows.filter((r) => r.status === s).reduce((a, r) => a + r.jumlah, 0);
  return {
    total: rows.length,
    lunas: n("lunas"),
    menunggu: n("menunggu"),
    belum: n("belum"),
    ditolak: n("ditolak"),
    lewat: n("lewat"),
    dana: sum("lunas"),
    danaMenunggu: sum("menunggu"),
    potensi: rows.length * BIAYA_PENDAFTARAN,
  };
}

// Pembayaran lunas per hari selama beberapa hari terakhir.
export async function getTrenBayar(days = 14) {
  const akhir = todayWib();
  const awal = tambahHari(akhir, -(days - 1));

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT DATE_FORMAT(verified_at, '%Y-%m-%d') AS d, COUNT(*) AS n, COALESCE(SUM(jumlah), 0) AS s
     FROM pembayaran
     WHERE status = 'lunas' AND verified_at IS NOT NULL
       AND verified_at >= ?
     GROUP BY DATE_FORMAT(verified_at, '%Y-%m-%d')`,
    [`${awal} 00:00:00`]
  );
  const map = new Map(rows.map((r) => [r.d as string, { n: Number(r.n), s: Number(r.s) }]));

  const labels: string[] = [];
  const jumlah: number[] = [];
  const dana: number[] = [];
  for (let i = 0; i < days; i++) {
    const d = tambahHari(awal, i);
    labels.push(
      new Date(`${d}T00:00:00Z`).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      })
    );
    jumlah.push(map.get(d)?.n ?? 0);
    dana.push(map.get(d)?.s ?? 0);
  }
  return { labels, jumlah, dana };
}