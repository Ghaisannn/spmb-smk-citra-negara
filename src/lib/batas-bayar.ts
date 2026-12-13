import pool from "@/lib/db";
import type { RowDataPacket } from "mysql2";
import { parseWib } from "./batas-config";

export async function getBatasGlobal(): Promise<string | null> {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT nilai FROM pengaturan WHERE kunci = 'batas_bayar' LIMIT 1"
    );
    return (rows[0]?.nilai as string | undefined) ?? null;
  } catch {
    return null;
  }
}

async function getBatasKhusus(userId: number): Promise<string | null> {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT batas FROM batas_bayar_siswa WHERE user_id = ? LIMIT 1",
      [userId]
    );
    return (rows[0]?.batas as string | undefined) ?? null;
  } catch {
    return null;
  }
}

// Batas efektif seorang siswa: perpanjangan khusus (jika ada) atau batas umum.
export async function getBatasSiswa(userId: number) {
  const [g, k] = await Promise.all([getBatasGlobal(), getBatasKhusus(userId)]);
  const batas = k ?? g;
  return {
    batas,
    khusus: k !== null,
    epoch: batas ? parseWib(batas) : null,
  };
}