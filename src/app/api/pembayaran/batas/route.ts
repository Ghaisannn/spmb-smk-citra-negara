import pool from "@/lib/db";
import { getCurrentSession } from "@/lib/auth";
import { getBatasSiswa } from "@/lib/batas-bayar";
import { formatBatasLabel } from "@/lib/batas-config";
import type { RowDataPacket } from "mysql2";

export async function GET() {
  const s = await getCurrentSession();
  if (!s || s.role !== "calon_siswa") {
    return Response.json({ message: "Tidak diizinkan." }, { status: 401 });
  }

  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT status FROM pembayaran WHERE user_id = ?",
    [s.id]
  );
  const status = (rows[0]?.status as string | undefined) ?? "belum_bayar";
  const { batas, epoch, khusus } = await getBatasSiswa(s.id);

  return Response.json(
    {
      status,
      batas: batas && epoch !== null ? batas : null,
      label: batas ? formatBatasLabel(batas) : null,
      epoch,
      khusus,
      serverNow: Date.now(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}