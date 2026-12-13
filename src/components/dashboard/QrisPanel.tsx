import Image from "next/image";
import { Download, Info, QrCode } from "lucide-react";
import CopyButton from "@/components/dashboard/CopyButton";
import { formatRupiah } from "@/lib/pembayaran-config";

const langkah = [
  "Buka aplikasi mobile banking atau e-wallet Anda (GoPay, OVO, DANA, ShopeePay, m-BCA, dan lainnya).",
  "Pilih menu Scan atau Bayar, lalu scan kode QRIS di samping.",
  "Masukkan nominal sesuai total pembayaran, lalu selesaikan pembayaran.",
  "Simpan atau screenshot bukti pembayaran yang muncul di aplikasi.",
  'Pada formulir Konfirmasi Pembayaran di bawah, pilih "QRIS (Mobile Banking / e-Wallet)" sebagai bank pengirim, lalu unggah bukti Anda.',
];

export default function QrisPanel({ jumlah }: { jumlah: number }) {
  return (
    <div>
      <div className="mt-6 flex items-center gap-3">
        <span className="inline-flex size-9 items-center justify-center rounded-lg bg-chip text-forest">
          <QrCode size={19} />
        </span>
        <div>
          <h2 className="text-[18px] font-semibold leading-tight text-ink">Bayar dengan QRIS</h2>
          <p className="text-[12.5px] text-ink/70">Bisa dari mobile banking atau e-wallet apa saja.</p>
        </div>
      </div>

      <div className="mt-4 grid items-start gap-5 sm:grid-cols-[250px_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-[250px]">
          <div className="rounded-2xl border border-line bg-white p-3 shadow-sm">
            <Image src="/images/qris.png" alt="Kode QRIS pembayaran SPMB" width={640} height={640} className="h-auto w-full" priority />
          </div>
          <a
            href="/images/qris.png"
            download="QRIS-SPMB-SMK-Citra-Negara.png"
            className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-wash text-[13px] font-semibold text-forest transition hover:bg-[#d9f0e0]"
          >
            <Download size={15} />
            Unduh Kode QRIS
          </a>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-lg bg-wash px-4 py-3">
            <div className="min-w-0">
              <p className="text-[11.5px] font-medium uppercase tracking-wide text-ink/65">Nominal yang Dibayar</p>
              <p className="mt-0.5 text-[20px] font-semibold text-ink">{formatRupiah(jumlah)}</p>
            </div>
            <CopyButton value={String(jumlah)} />
          </div>

          <ol className="space-y-2.5">
            {langkah.map((t, i) => (
              <li key={i} className="flex gap-3 text-[13.5px] leading-relaxed text-ink/85">
                <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-chip text-[12px] font-bold text-forest">
                  {i + 1}
                </span>
                {t}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mt-5 flex gap-3 rounded-xl bg-wash px-4 py-3.5">
        <span className="mt-0.5 inline-flex size-[18px] shrink-0 items-center justify-center rounded-full bg-forest text-white">
          <Info size={12} strokeWidth={3} />
        </span>
        <p className="text-[13px] leading-relaxed text-ink/80">
          Kode QRIS ini bersifat statis, jadi nominal diisi sendiri dan harus tepat {formatRupiah(jumlah)}. Jika membayar dari HP yang sama, unduh kode QRIS lalu pilih dari galeri di aplikasi pembayaran Anda.
        </p>
      </div>
    </div>
  );
}