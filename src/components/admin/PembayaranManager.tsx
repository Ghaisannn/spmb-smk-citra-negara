"use client";

import { useState } from "react";
import Link from "next/link";
import Time24 from "./Time24";
import { useRouter } from "next/navigation";
import { AlarmClock, CalendarClock, Search, Trash2, Wallet } from "lucide-react";
import BayarChip from "./BayarChip";
import Modal, { inputCls } from "./Modal";
import { formatBatasLabel, splitBatas, tambahHari } from "@/lib/batas-config";
import { initials, relTime } from "@/lib/admin-format";
import { formatRupiah } from "@/lib/pembayaran-config";
import { nomorRegistrasi } from "@/lib/biodata-schema";
import { PROGRAM_ADMIN } from "@/lib/program-admin";
import type { ProgramKode } from "@/lib/program-data";
import type { BayarRow, StatusGabung } from "@/lib/pembayaran-admin";

const card = "rounded-2xl bg-white shadow-[0_4px_16px_rgba(20,114,57,0.06)]";

type Ringkas = {
  total: number; lunas: number; menunggu: number; belum: number;
  ditolak: number; lewat: number; dana: number; danaMenunggu: number; potensi: number;
};

const TABS: [string, string][] = [
  ["semua", "Semua"],
  ["belum", "Belum Bayar"],
  ["menunggu", "Menunggu"],
  ["lunas", "Lunas"],
  ["ditolak", "Ditolak"],
  ["lewat", "Lewat Batas"],
];

async function call(method: string, url: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok, message: (json.message as string) || "" };
}

export default function PembayaranManager({
  rows,
  ringkas,
  batasGlobal,
  hariIni,
}: {
  rows: BayarRow[];
  ringkas: Ringkas;
  batasGlobal: string | null;
  hariIni: string;
}) {
  const router = useRouter();
  const awal = splitBatas(batasGlobal);
  const [tgl, setTgl] = useState(awal.tanggal || tambahHari(hariIni, 7));
  const [jam, setJam] = useState(awal.jam);
  const [tab, setTab] = useState("semua");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [ext, setExt] = useState<BayarRow | null>(null);
  const [extTgl, setExtTgl] = useState("");
  const [extJam, setExtJam] = useState("23:59");
  const [extErr, setExtErr] = useState("");

  const hasil = async (r: { ok: boolean; message: string }, fallback: string) => {
    setMsg({ ok: r.ok, text: r.message || fallback });
    if (r.ok) router.refresh();
    return r.ok;
  };

  const simpanGlobal = async () => {
    setBusy(true);
    setMsg(null);
    try {
      await hasil(await call("PUT", "/api/admin/pembayaran/batas", { batas: `${tgl}T${jam}` }), "Gagal menyimpan batas.");
    } catch {
      setMsg({ ok: false, text: "Tidak dapat terhubung ke server." });
    } finally {
      setBusy(false);
    }
  };

  const hapusGlobal = async () => {
    if (!window.confirm("Hapus batas pembayaran umum? Siswa dapat membayar tanpa batas waktu.")) return;
    setBusy(true);
    try {
      await hasil(await call("PUT", "/api/admin/pembayaran/batas", { batas: null }), "Gagal menghapus batas.");
    } finally {
      setBusy(false);
    }
  };

  const bukaExt = (r: BayarRow) => {
    const s = splitBatas(r.batas);
    setExt(r);
    setExtTgl(tambahHari(hariIni, 3));
    setExtJam(s.jam || "23:59");
    setExtErr("");
  };

  const simpanExt = async () => {
    if (!ext) return;
    setBusy(true);
    setExtErr("");
    try {
      const r = await call("PATCH", "/api/admin/pembayaran/batas", { userId: ext.id, batas: `${extTgl}T${extJam}` });
      if (!r.ok) return setExtErr(r.message || "Gagal memperpanjang.");
      setExt(null);
      setMsg({ ok: true, text: r.message });
      router.refresh();
    } catch {
      setExtErr("Tidak dapat terhubung ke server.");
    } finally {
      setBusy(false);
    }
  };

  const cabut = async (r: BayarRow) => {
    if (!window.confirm(`Cabut perpanjangan ${r.nama}?`)) return;
    setBusy(true);
    try {
      await hasil(await call("DELETE", `/api/admin/pembayaran/batas?userId=${r.id}`), "Gagal mencabut.");
    } finally {
      setBusy(false);
    }
  };

  const cari = q.trim().toLowerCase();
  const visible = rows.filter(
    (r) =>
      (tab === "semua" || r.status === (tab as StatusGabung)) &&
      (!cari || `${r.nama} ${r.email} ${nomorRegistrasi(r.id)}`.toLowerCase().includes(cari))
  );
  const hitung = (k: string) => (k === "semua" ? rows.length : rows.filter((r) => r.status === k).length);

  const stat = (label: string, value: string | number, cap: string, tone: string) => (
    <div className={`${card} p-5`}>
      <p className="text-[11px] font-medium uppercase tracking-wide text-ink/65">{label}</p>
      <p className={`mt-2 text-[28px] font-semibold leading-none ${tone}`}>{value}</p>
      <p className="mt-2 text-[12px] text-ink/65">{cap}</p>
    </div>
  );

  return (
    <section>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-pastel px-2.5 py-1 text-[11.5px] font-bold uppercase tracking-wide text-forest">
        <Wallet size={13} />
        Keuangan Pendaftaran
      </span>
      <h1 className="mt-2 text-[32px] font-semibold leading-tight text-ink sm:text-[38px]">Pembayaran</h1>
      <p className="mt-1 max-w-[620px] text-[14.5px] leading-relaxed text-ink/75">
        Atur batas waktu pembayaran biaya pendaftaran dan pantau siapa yang sudah, belum, atau melewati batas.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stat("Dana Terkumpul", formatRupiah(ringkas.dana), `${ringkas.lunas} siswa lunas`, "text-forest")}
        {stat("Menunggu Verifikasi", ringkas.menunggu, `Senilai ${formatRupiah(ringkas.danaMenunggu)}`, "text-[#8a5a00]")}
        {stat("Belum Bayar", ringkas.belum + ringkas.ditolak, `${ringkas.ditolak} bukti ditolak`, "text-ink")}
        {stat("Lewat Batas", ringkas.lewat, "Perlu perpanjangan atau tindak lanjut", ringkas.lewat > 0 ? "text-[#c00000]" : "text-ink")}
      </div>

      {msg && (
        <p className={`mt-5 rounded-lg px-4 py-2.5 text-[13px] ${msg.ok ? "bg-[#e8f4ec] text-forest" : "bg-red-50 text-[#c00000]"}`}>
          {msg.text}
        </p>
      )}

      {/* Batas umum */}
      <div className={`${card} mt-6 p-5 sm:p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-10 items-center justify-center rounded-lg bg-chip text-forest">
              <AlarmClock size={20} />
            </span>
            <div>
              <h2 className="text-[19px] font-medium text-ink">Batas Waktu Pembayaran</h2>
              <p className="text-[12.5px] text-ink/65">
                {batasGlobal ? (
                  <>Saat ini: <b className="text-forest">{formatBatasLabel(batasGlobal)}</b></>
                ) : (
                  "Belum diatur. Siswa dapat membayar tanpa batas waktu."
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="text-[12px] font-semibold text-ink">
            Tanggal
            <input type="date" min={hariIni} value={tgl} onChange={(e) => setTgl(e.target.value)} className={`${inputCls} mt-1 w-[170px]`} />
          </label>
          <label className="text-[12px] font-semibold text-ink">
            Jam (WIB)
           <Time24 value={jam} onChange={setJam} className="mt-1 w-[210px]" />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {[3, 7, 14].map((n) => (
              <button key={n} type="button" onClick={() => { setTgl(tambahHari(hariIni, n)); setJam("23:59"); }} className="h-10 rounded-lg bg-wash px-3 text-[12.5px] font-semibold text-forest hover:bg-[#d9f0e0]">
                +{n} hari
              </button>
            ))}
          </div>
          <button type="button" disabled={busy || !tgl} onClick={simpanGlobal} className="h-10 rounded-lg bg-forest px-5 text-[13.5px] font-semibold text-white hover:bg-brand-800 disabled:opacity-60">
            {busy ? "Menyimpan..." : "Simpan Batas"}
          </button>
          {batasGlobal && (
            <button type="button" disabled={busy} onClick={hapusGlobal} className="h-10 rounded-lg px-3 text-[13px] font-semibold text-[#c00000] hover:bg-red-50">
              Hapus Batas
            </button>
          )}
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-ink/60">
          Setelah batas lewat, siswa yang belum bayar atau buktinya ditolak tidak bisa mengunggah bukti. Bukti yang masuk sebelum batas tetap diverifikasi. Perpanjangan bisa diberikan per siswa di daftar bawah.
        </p>
      </div>

      {/* Daftar */}
      <div className={`${card} mt-6 p-5 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {TABS.map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-medium transition ${tab === k ? "bg-forest text-white" : "bg-wash text-ink hover:bg-[#d9f0e0]"}`}
              >
                {label}
                <span className={`rounded-full px-1.5 text-[11px] ${tab === k ? "bg-white/20" : "bg-white text-ink/70"}`}>{hitung(k)}</span>
              </button>
            ))}
          </div>
          <div className="flex h-10 min-w-[220px] items-center gap-2 rounded-lg bg-wash px-3.5">
            <Search size={16} className="text-ink/55" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama, email, no. registrasi" className="min-w-0 flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-ink/45" />
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {visible.length === 0 && (
            <p className="rounded-lg bg-wash py-12 text-center text-[14px] text-ink/60">Tidak ada siswa pada tampilan ini.</p>
          )}
          {visible.map((r) => (
            <article key={r.id} className="rounded-xl border border-line bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-chip text-[13px] font-bold text-forest">
                    {initials(r.nama)}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[15.5px] font-medium text-ink">{r.nama}</h3>
                    <p className="text-[11.5px] text-ink/60">
                      {nomorRegistrasi(r.id)}
                      {r.program ? ` • ${PROGRAM_ADMIN[r.program as ProgramKode]?.singkat ?? r.program}` : ""}
                    </p>
                  </div>
                </div>
                <BayarChip status={r.status} />
              </div>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                <div className="rounded-lg bg-wash px-3.5 py-2.5">
                  <p className="text-[10.5px] font-medium uppercase tracking-wide text-ink/55">Batas Bayar</p>
                  <p className="mt-0.5 text-[13px] text-ink">
                    {r.batas ? formatBatasLabel(r.batas) : "Tanpa batas"}
                    {r.khusus && <span className="ml-1.5 rounded bg-chip px-1.5 py-0.5 text-[10px] font-bold text-forest">Perpanjangan</span>}
                  </p>
                </div>
                <div className="rounded-lg bg-wash px-3.5 py-2.5">
                  <p className="text-[10.5px] font-medium uppercase tracking-wide text-ink/55">Jumlah</p>
                  <p className="mt-0.5 text-[13px] text-ink">{formatRupiah(r.jumlah)}</p>
                </div>
                <div className="rounded-lg bg-wash px-3.5 py-2.5">
                  <p className="text-[10.5px] font-medium uppercase tracking-wide text-ink/55">Bukti</p>
                  <p className="mt-0.5 text-[13px] text-ink">
                    {r.paidAt ? `${r.bank} • ${relTime(r.paidAt)}` : "Belum ada"}
                  </p>
                </div>
              </div>

              {r.catatan && (r.status === "ditolak" || r.status === "lewat") && (
                <p className="mt-2 text-[12px] text-ink/65">Catatan: {r.catatan}</p>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5 border-t border-line pt-3 text-[13px] font-semibold">
                {r.status === "menunggu" && (
                  <Link href={`/dashboard/admin/verifikasi/${r.id}`} className="inline-flex h-9 items-center rounded-md bg-forest px-3.5 text-white hover:bg-brand-800">
                    Verifikasi Bukti
                  </Link>
                )}
                {r.status !== "lunas" && r.status !== "menunggu" && (
                  <button type="button" onClick={() => bukaExt(r)} className="inline-flex h-9 items-center gap-1.5 rounded-md bg-wash px-3 text-forest hover:bg-[#d9f0e0]">
                    <CalendarClock size={14} />
                    Perpanjang Batas
                  </button>
                )}
                {r.khusus && (
                  <button type="button" disabled={busy} onClick={() => cabut(r)} className="inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-[#c00000] hover:bg-red-50">
                    <Trash2 size={14} />
                    Cabut Perpanjangan
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>

      {ext && (
        <Modal title="Perpanjang Batas Pembayaran" subtitle={`${ext.nama} • ${nomorRegistrasi(ext.id)}`} onClose={() => !busy && setExt(null)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-[12.5px] font-semibold text-ink">
              Tanggal
              <input type="date" min={hariIni} value={extTgl} onChange={(e) => setExtTgl(e.target.value)} className={`${inputCls} mt-1`} />
            </label>
            <label className="text-[12.5px] font-semibold text-ink">
              Jam (WIB)
              <Time24 value={extJam} onChange={setExtJam} className="mt-1" />
            </label>
          </div>
          <p className="mt-3 text-[12px] text-ink/65">Siswa ini akan diberi notifikasi, dan batas baru hanya berlaku untuknya.</p>
          {extErr && <p className="mt-3 rounded bg-red-50 px-3 py-2 text-[13px] text-[#c00000]">{extErr}</p>}
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" disabled={busy} onClick={() => setExt(null)} className="h-10 rounded-md bg-wash px-5 text-[14px] font-semibold text-ink hover:bg-[#d9f0e0]">Batal</button>
            <button type="button" disabled={busy || !extTgl} onClick={simpanExt} className="h-10 rounded-md bg-forest px-5 text-[14px] font-semibold text-white hover:bg-brand-800 disabled:opacity-60">
              {busy ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}