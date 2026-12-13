"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

const waktu = () =>
  new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Jakarta" });

export default function LiveRefresh({ detik = 30 }: { detik?: number }) {
  const router = useRouter();
  const [t, setT] = useState("");
  const [spin, setSpin] = useState(false);

  const segarkan = () => {
    setSpin(true);
    router.refresh();
    setT(waktu());
    setTimeout(() => setSpin(false), 700);
  };

  useEffect(() => {
    setT(waktu());
    const id = setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
        setT(waktu());
      }
    }, detik * 1000);
    const vis = () => {
      if (document.visibilityState === "visible") {
        router.refresh();
        setT(waktu());
      }
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [router, detik]);

  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12px] font-medium text-ink/80 shadow-[0_1px_4px_rgba(0,0,0,0.08)] print:hidden">
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-forest opacity-60" />
        <span className="relative inline-flex size-2 rounded-full bg-forest" />
      </span>
      <b className="text-forest">Live</b>
      <span suppressHydrationWarning className="text-ink/60">diperbarui {t || "--:--:--"} WIB</span>
      <button type="button" onClick={segarkan} aria-label="Segarkan sekarang" className="text-forest hover:text-brand-800">
        <RefreshCw size={13} className={spin ? "animate-spin" : ""} />
      </button>
    </span>
  );
}