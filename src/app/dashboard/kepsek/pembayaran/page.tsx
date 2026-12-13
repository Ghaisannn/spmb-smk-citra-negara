import Link from "next/link";
import { Banknote, CircleCheck, Clock3, Download, Search, TriangleAlert, Wallet } from "lucide-react";
import Pagination from "@/components/admin/Pagination";
import BayarChip from "@/components/admin/BayarChip";
import LiveRefresh from "@/components/kepsek/LiveRefresh";
import { DonutChart, TrenChart } from "@/components/kepsek/Charts";
import { Avatar, StatCard, card } from "@/components/kepsek/Ui";
import { requireRole } from "@/lib/auth";
import { buildQuery, initials, jam, tglPendek } from "@/lib/admin-format";
import { formatBatasLabel } from "@/lib/batas-config";
import { nomorRegistrasi } from "@/lib/biodata-schema";
import { PROGRAM_LAPORAN } from "@/lib/kepsek-config";
import { getSemuaBayar, getTrenBayar, ringkasBayar, type StatusGabung } from "@/lib/pembayaran-admin";
import { formatRupiah } from "@/lib/pembayaran-config";
import { PROGRAM_KODE, type ProgramKode } from "@/lib/program-data";

export const metadata = { title: "Pembayaran | SMK Citra Negara" };

const base = "/dashboard/kepsek/pembayaran";
const PER = 10;
const STATUS: [string, string][] = [
  ["semua", "Semua"],
  ["lunas", "Lunas"],
  ["menunggu", "Menunggu"],
  ["belum", "Belum Bayar"],
  ["ditolak", "Ditolak"],
  ["lewat", "Lewat Batas"],
];

export default async function PembayaranKepsekPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  await requireRole("kepsek");
  const sp = await searchParams;
  const status = STATUS.some(([k]) => k === sp.status) ? (sp.status as string) : "semua";
  const q = (sp.q ?? "").slice(0, 100).trim();
  const page = Math.max(Number(sp.page) || 1, 1);

  const [{ rows, batasGlobal }, tren] = await Promise.all([getSemuaBayar(), getTrenBayar(14)]);
  const r = ringkasBayar(rows);

  const cari = q.toLowerCase();
  const tersaring = rows.filter(
    (x) =>
      (status === "semua" || x.status === (status as StatusGabung)) &&
      (!cari || `${x.nama} ${x.email} ${nomorRegistrasi(x.id)}`.toLowerCase().includes(cari))
  );
  const totalPages = Math.max(Math.ceil(tersaring.length / PER), 1);
  const cur = Math.min(page, totalPages);
  const tampil = tersaring.slice((cur - 1) * PER, cur * PER);
  const offset = (cur - 1) * PER;

  const href = (o: { status?: string; page?: number }) =>
    `${base}${buildQuery({
      q,
      status: (o.status ?? status) === "semua" ? undefined : (o.status ?? status),
      page: o.page && o.page > 1 ? o.page : undefined,
    })}`;

  const perProgram = (PROGRAM_KODE as readonly ProgramKode[]).map((k) => {
    const g = rows.filter((x) => x.program === k);
    const lunas = g.filter((x) => x.status === "lunas");
    return {
      k,
      total: g.length,
      lunas: lunas.length,
      dana: lunas.reduce((a, x) => a + x.jumlah, 0),
      pct: g.length > 0 ? Math.round((lunas.length / g.length) * 100) : 0,
    };
  });

  const pctLunas = r.total > 0 ? Math.round((r.lunas / r.total) * 100) : 0;

  return (
    <div className="mx-auto w-full max-w-[1000px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-[600px]">
          <p className="flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wide text-forest">
            <Wallet size={14} />
            Pemantauan Keuangan Pendaftaran
          </p>
          <h1 className="mt-1 text-[32px] font-semibold leading-tight text-ink sm:text-[38px]">Pembayaran Pendaftaran</h1>
          <p className="mt-1 text-[14.5px] leading-relaxed text-ink/75">
            Pantau dana terkumpul, siapa yang sudah membayar, yang masih menunggu verifikasi, dan yang belum atau melewati batas waktu.
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <LiveRefresh />
          <a href="/api/kepsek/pembayaran/export" className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-4 text-[14px] font-medium text-ink shadow-[0_1px_4px_rgba(0,0,0,0.1)] transition hover:bg-wash print:hidden">
            <Download size={16} />
            Export Data Pembayaran
          </a>
        </div>
      </div>

      <p className="mt-4 inline-flex items-center gap-2 rounded-lg bg-wash px-3.5 py-2 text-[12.5px] text-ink/80">
        <Clock3 size={14} className="text-forest" />
        Batas bayar umum: <b className="text-ink">{batasGlobal ? formatBatasLabel(batasGlobal) : "belum diatur panitia"}</b>
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Dana Terkumpul" icon={<Banknote size={20} />} value={formatRupiah(r.dana)} tone="bg-chip text-forest" valueClass="text-forest text-[26px]">
          Potensi penuh {formatRupiah(r.potensi)}
          <div className="mt-2 h-1.5 rounded-full bg-pastel"><div className="h-1.5 rounded-full bg-forest" style={{ width: `${pctLunas}%` }} /></div>
        </StatCard>
        <StatCard label="Sudah Lunas" icon={<CircleCheck size={20} />} value={r.lunas} unit="Siswa" tone="bg-chip text-forest" valueClass="text-forest">
          {pctLunas}% dari {r.total} siswa wajib bayar
        </StatCard>
        <StatCard label="Menunggu Verifikasi" icon={<Clock3 size={20} />} value={r.menunggu} unit="Siswa" tone="bg-[#fff1b8] text-[#8a5a00]" valueClass="text-[#8a5a00]">
          Senilai {formatRupiah(r.danaMenunggu)}
        </StatCard>
        <StatCard label="Belum Bayar / Lewat Batas" icon={<TriangleAlert size={20} />} value={r.belum + r.ditolak + r.lewat} unit="Siswa" tone="bg-red-100 text-[#c00000]" valueClass={r.lewat > 0 ? "text-[#c00000]" : "text-ink"}>
          {r.lewat} lewat batas • {r.ditolak} bukti ditolak
        </StatCard>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <section className={`${card} p-5 sm:p-6`}>
          <h2 className="text-[20px] font-medium text-ink">Komposisi Status Pembayaran</h2>
          <p className="mt-0.5 text-[12.5px] text-ink/65">Arahkan kursor ke bagian lingkaran untuk rincian.</p>
          <div className="mt-4">
            <DonutChart
              center="siswa"
              data={[
                { label: "Lunas", n: r.lunas, color: "#005c34" },
                { label: "Menunggu", n: r.menunggu, color: "#f5b800" },
                { label: "Belum bayar", n: r.belum, color: "#9db5a6" },
                { label: "Ditolak", n: r.ditolak, color: "#e8833a" },
                { label: "Lewat batas", n: r.lewat, color: "#c00000" },
              ]}
            />
          </div>
        </section>

        <section className={`${card} p-5 sm:p-6`}>
          <h2 className="text-[20px] font-medium text-ink">Pembayaran Lunas 14 Hari Terakhir</h2>
          <p className="mt-0.5 text-[12.5px] text-ink/65">Jumlah siswa yang diverifikasi lunas per hari.</p>
          <div className="mt-3">
            <TrenChart data={tren.labels.map((label, i) => ({ label, n: tren.jumlah[i] }))} unit="pembayaran lunas" />
          </div>
        </section>
      </div>

      <section className={`${card} mt-6 p-5 sm:p-6`}>
        <h2 className="text-[20px] font-medium text-ink">Pembayaran per Program Keahlian</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {perProgram.map((p) => (
            <div key={p.k} className="rounded-xl bg-wash p-4">
              <div className="flex items-center justify-between text-[13.5px]">
                <span className="font-semibold text-ink">{PROGRAM_LAPORAN[p.k].tampil}</span>
                <b className="text-forest">{p.pct}%</b>
              </div>
              <div className="mt-2 h-2 rounded-full bg-white"><div className="h-2 rounded-full bg-forest" style={{ width: `${p.pct}%` }} /></div>
              <p className="mt-2 text-[12px] text-ink/65">{p.lunas} dari {p.total} lunas • {formatRupiah(p.dana)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={`${card} mt-6 overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
          <div className="flex flex-wrap gap-2">
            {STATUS.map(([k, label]) => {
              const n = k === "semua" ? rows.length : rows.filter((x) => x.status === k).length;
              return (
                <Link key={k} href={href({ status: k, page: 1 })} className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition ${status === k ? "bg-forest text-white" : "bg-wash text-ink hover:bg-[#d9f0e0]"}`}>
                  {label}
                  <span className={`rounded-full px-1.5 text-[11px] ${status === k ? "bg-white/20" : "bg-white text-ink/70"}`}>{n}</span>
                </Link>
              );
            })}
          </div>
          <form method="get" className="flex h-10 min-w-[220px] items-center gap-2 rounded-lg bg-wash px-3.5 print:hidden">
            <Search size={15} className="text-ink/55" />
            <input name="q" defaultValue={q} placeholder="Cari nama, email, no. registrasi" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-ink/45" />
            {status !== "semua" && <input type="hidden" name="status" value={status} />}
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="bg-wash text-[10.5px] font-semibold uppercase tracking-wide text-ink/75">
                <th className="px-5 py-3">No</th>
                <th className="px-2 py-3">Siswa</th>
                <th className="px-2 py-3">Program</th>
                <th className="px-2 py-3">Status</th>
                <th className="px-2 py-3">Jumlah</th>
                <th className="px-2 py-3">Batas Bayar</th>
                <th className="px-4 py-3">Bukti Masuk</th>
              </tr>
            </thead>
            <tbody>
              {tampil.length === 0 && (
                <tr><td colSpan={7} className="py-12 text-center text-[14px] text-ink/60">Tidak ada siswa pada tampilan ini.</td></tr>
              )}
              {tampil.map((x, i) => (
                <tr key={x.id} className="border-b border-line/70 align-middle">
                  <td className="px-5 py-3.5 text-[12.5px] text-ink/60">{String(offset + i + 1).padStart(2, "0")}</td>
                  <td className="px-2">
                    <span className="flex items-center gap-2.5">
                      <Avatar text={initials(x.nama)} bad={x.status === "lewat"} />
                      <span className="min-w-0 leading-tight">
                        <span className="block text-[14px] font-medium text-ink">{x.nama}</span>
                        <span className="block font-mono text-[11px] text-ink/55">{nomorRegistrasi(x.id)}</span>
                      </span>
                    </span>
                  </td>
                  <td className="px-2 text-[12.5px] text-ink/75">{x.program ? (PROGRAM_LAPORAN[x.program as ProgramKode]?.tampil ?? x.program) : "-"}</td>
                  <td className="px-2"><BayarChip status={x.status} /></td>
                  <td className="px-2 text-[13px] text-ink">{formatRupiah(x.jumlah)}</td>
                  <td className="px-2 text-[12px] leading-snug text-ink/75">
                    {x.batas ? formatBatasLabel(x.batas) : "Tanpa batas"}
                    {x.khusus && <span className="ml-1 rounded bg-chip px-1.5 py-0.5 text-[10px] font-bold text-forest">Perpanjangan</span>}
                  </td>
                  <td className="px-4 text-[12px] text-ink/70">
                    {x.paidAt ? `${tglPendek(x.paidAt)}, ${jam(new Date(x.paidAt))}` : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
          <p className="text-[12.5px] text-ink/70">
            Menampilkan <b className="text-ink">{tersaring.length === 0 ? 0 : offset + 1} - {offset + tampil.length}</b> dari <b className="text-ink">{tersaring.length}</b> siswa
          </p>
          <Pagination page={cur} totalPages={totalPages} hrefFor={(p) => href({ page: p })} />
        </div>
      </section>
    </div>
  );
}