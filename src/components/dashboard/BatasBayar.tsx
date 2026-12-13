"use client";

import { useEffect, useState } from "react";
import { AlarmClock, TriangleAlert } from "lucide-react";

type Data = {
  status: string;
  batas: string | null;
  label: string | null;
  epoch: number | null;
  khusus: boolean;
  serverNow: number;
};

const dua = (n: number) => String(n).padStart(2, "0");

export default function BatasBayar({ compact = false }: { compact?: boolean }) {
  const [d, setD] = useState<Data | null>(null);
  const [offset, setOffset] = useState(0);
  const [now, setNow] = useState(0);

  useEffect(() => {
    let batal = false;
    fetch("/api/pembayaran/batas", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: Data | null) => {
        if (batal || !j) return;
        setD(j);
        setOffset(j.serverNow - Date.now());
        setNow(Date.now());
      })
      .catch(() => {});
    return () => {
      batal = true;
    };
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Tidak relevan jika sudah lunas, sedang diperiksa, atau tidak ada batas.
  if (!d || !d.epoch || d.status === "lunas" || d.status === "menunggu_verifikasi") return null;

  const sisa = d.epoch - (now + offset);
  const lewat = sisa <= 0;
  const detik = Math.max(0, Math.floor(sisa / 1000));
  const hari = Math.floor(detik / 86400);
  const jam = Math.floor((detik % 86400) / 3600);
  const menit = Math.floor((detik % 3600) / 60);
  const dtk = detik % 60;

  const tone = lewat
    ? "bg-red-50 text-[#c00000]"
    : sisa < 3600_000
      ? "bg-red-50 text-[#c00000]"
      : sisa < 86400_000
        ? "bg-[#fff1b8] text-[#8a5a00]"
        : "bg-chip/60 text-forest";

  if (lewat) {
    return (
      <div className={`flex items-start gap-3 rounded-xl px-4 py-3.5 ${tone}`}>
        <TriangleAlert size={20} className="mt-0.5 shrink-0" />
        <div className="text-[13.5px] leading-relaxed">
          <p className="font-semibold">Batas waktu pembayaran telah berakhir</p>
          <p>
            Batas Anda adalah {d.label}. Unggah bukti sudah ditutup. Hubungi panitia SPMB untuk meminta perpanjangan.
          </p>
        </div>
      </div>
    );
  }

  const waktu = hari > 0 ? `${hari} hari ${dua(jam)}:${dua(menit)}:${dua(dtk)}` : `${dua(jam)}:${dua(menit)}:${dua(dtk)}`;

  if (compact) {
    return (
      <p className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-semibold ${tone}`}>
        <AlarmClock size={14} />
        Sisa waktu bayar: {waktu}
      </p>
    );
  }

  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3.5 ${tone}`}>
      <div className="flex items-start gap-3">
        <AlarmClock size={20} className="mt-0.5 shrink-0" />
        <div className="text-[13.5px] leading-relaxed">
          <p className="font-semibold">
            Selesaikan pembayaran sebelum {d.label}
            {d.khusus && " (batas diperpanjang panitia)"}
          </p>
          <p className="opacity-80">Setelah batas berakhir, unggah bukti transfer tidak dapat dilakukan.</p>
        </div>
      </div>
      <span className="font-mono text-[20px] font-bold tabular-nums">{waktu}</span>
    </div>
  );
}