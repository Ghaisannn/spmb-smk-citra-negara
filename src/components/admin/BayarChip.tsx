import type { StatusGabung } from "@/lib/pembayaran-admin";

export const BAYAR_UI: Record<StatusGabung, { t: string; c: string }> = {
  lunas: { t: "Lunas", c: "bg-chip text-forest" },
  menunggu: { t: "Menunggu Verifikasi", c: "bg-[#fff1b8] text-[#8a5a00]" },
  belum: { t: "Belum Bayar", c: "bg-pastel text-ink/70" },
  ditolak: { t: "Bukti Ditolak", c: "bg-[#ffe3d6] text-[#b4460f]" },
  lewat: { t: "Lewat Batas", c: "bg-red-100 text-[#c00000]" },
};

export default function BayarChip({ status }: { status: StatusGabung }) {
  const u = BAYAR_UI[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11.5px] font-semibold ${u.c}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {u.t}
    </span>
  );
}