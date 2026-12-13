"use client";

import { useState } from "react";
import { Landmark, QrCode } from "lucide-react";

// Pilihan metode pembayaran: Transfer Bank (children) atau QRIS (prop qris).
export default function MetodeBayar({
  children,
  qris,
}: {
  children: React.ReactNode;
  qris: React.ReactNode;
}) {
  const [metode, setMetode] = useState<"transfer" | "qris">("transfer");

  const tab = (aktif: boolean) =>
    `inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg text-[14px] font-semibold transition ${
      aktif ? "bg-forest text-white shadow-sm" : "text-ink/75 hover:text-ink"
    }`;

  return (
    <div className="mt-6">
      <p className="text-[12.5px] font-semibold uppercase tracking-wide text-ink/65">Pilih Metode Pembayaran</p>
      <div role="tablist" className="mt-2 flex gap-1 rounded-xl bg-wash p-1">
        <button type="button" role="tab" aria-selected={metode === "transfer"} onClick={() => setMetode("transfer")} className={tab(metode === "transfer")}>
          <Landmark size={17} />
          Transfer Bank
        </button>
        <button type="button" role="tab" aria-selected={metode === "qris"} onClick={() => setMetode("qris")} className={tab(metode === "qris")}>
          <QrCode size={17} />
          QRIS
        </button>
      </div>

      {metode === "transfer" ? children : qris}
    </div>
  );
}