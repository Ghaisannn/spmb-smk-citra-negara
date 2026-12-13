import pool from "@/lib/db";
import { adminOnly, bad, serverError, unauthorized } from "@/lib/admin-guard";
import { getBatasGlobal } from "@/lib/batas-bayar";
import { formatBatasLabel, normalizeBatas, parseWib } from "@/lib/batas-config";
import { notifyMany } from "@/lib/notifikasi";
import { NOTIF_HREF } from "@/lib/notifikasi-config";
import type { RowDataPacket } from "mysql2";

async function idsBelumBayar(): Promise<number[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT u.id FROM users u
     JOIN biodata b ON b.user_id = u.id AND b.status = 'terkirim'
     LEFT JOIN pembayaran p ON p.user_id = u.id
     WHERE u.role = 'calon_siswa' AND u.status = 'aktif'
       AND (p.status IS NULL OR p.status IN ('belum_bayar', 'ditolak'))`
  );
  return rows.map((r) => r.id as number);
}

function masaDepan(v: unknown) {
  const b = normalizeBatas(v);
  if (!b) return { err: "Format tanggal atau jam tidak valid." as const };
  if (parseWib(b) <= Date.now()) return { err: "Batas pembayaran harus di masa depan." as const };
  return { batas: b };
}

/* Batas umum: atur atau hapus */
export async function PUT(request: Request) {
  if (!(await adminOnly())) return unauthorized();
  try {
    const body = await request.json();

    if (body.batas === null) {
      await pool.execute("DELETE FROM pengaturan WHERE kunci = 'batas_bayar'");
      return Response.json({ message: "Batas pembayaran umum dihapus. Siswa dapat membayar tanpa batas waktu." });
    }

    const v = masaDepan(body.batas);
    if ("err" in v) return bad(v.err ?? "Batas tidak valid.");

    const sebelum = await getBatasGlobal();
    await pool.execute(
      `INSERT INTO pengaturan (kunci, nilai) VALUES ('batas_bayar', ?)
       ON DUPLICATE KEY UPDATE nilai = VALUES(nilai)`,
      [v.batas]
    );

    let n = 0;
    if (sebelum !== v.batas) {
      const ids = await idsBelumBayar();
      n = ids.length;
      await notifyMany(ids, {
        jenis: "pembayaran",
        tone: "tindakan",
        judul: "Batas waktu pembayaran ditetapkan",
        isi: `Selesaikan pembayaran biaya pendaftaran sebelum ${formatBatasLabel(v.batas)}.`,
        href: NOTIF_HREF.pembayaran,
      });
    }

    return Response.json({
      message: `Batas pembayaran diatur: ${formatBatasLabel(v.batas)}.${n > 0 ? ` ${n} siswa yang belum bayar diberi notifikasi.` : ""}`,
    });
  } catch (e) {
    return serverError("Batas global", e);
  }
}

/* Perpanjangan khusus satu siswa */
export async function PATCH(request: Request) {
  if (!(await adminOnly())) return unauthorized();
  try {
    const body = await request.json();
    const userId = Number(body.userId);
    if (!Number.isInteger(userId) || userId <= 0) return bad("Siswa tidak valid.");

    const v = masaDepan(body.batas);
    if ("err" in v) return bad(v.err ?? "Batas tidak valid.");

    const [u] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM users WHERE id = ? AND role = 'calon_siswa'",
      [userId]
    );
    if (!u[0]) return bad("Siswa tidak ditemukan.", 404);

    await pool.execute(
      `INSERT INTO batas_bayar_siswa (user_id, batas) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE batas = VALUES(batas)`,
      [userId, v.batas]
    );

    await notifyMany([userId], {
      jenis: "pembayaran",
      tone: "tindakan",
      judul: "Batas pembayaran Anda diperpanjang",
      isi: `Panitia memberi Anda batas pembayaran baru: ${formatBatasLabel(v.batas)}.`,
      href: NOTIF_HREF.pembayaran,
    });

    return Response.json({ message: `Batas siswa ini diperpanjang sampai ${formatBatasLabel(v.batas)}.` });
  } catch (e) {
    return serverError("Batas siswa", e);
  }
}

/* Cabut perpanjangan (kembali ke batas umum) */
export async function DELETE(request: Request) {
  if (!(await adminOnly())) return unauthorized();
  try {
    const userId = Number(new URL(request.url).searchParams.get("userId"));
    if (!Number.isInteger(userId) || userId <= 0) return bad("Siswa tidak valid.");
    await pool.execute("DELETE FROM batas_bayar_siswa WHERE user_id = ?", [userId]);
    return Response.json({ message: "Perpanjangan dicabut. Siswa kembali memakai batas umum." });
  } catch (e) {
    return serverError("Batas siswa hapus", e);
  }
}