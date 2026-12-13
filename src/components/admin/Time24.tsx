"use client";

import { inputCls } from "./Modal";

const JAM = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MENIT = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

// Pemilih jam 24 jam (WIB). Nilai disimpan sebagai "HH:MM".
export default function Time24({
  id,
  value,
  onChange,
  tall = false,
  className = "",
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  tall?: boolean;
  className?: string;
}) {
  const [h, m] = /^\d{2}:\d{2}$/.test(value) ? value.split(":") : ["00", "00"];
  const cls = `${inputCls} min-w-0 flex-1 ${tall ? "!h-11" : ""}`;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <select id={id} aria-label="Jam" value={h} onChange={(e) => onChange(`${e.target.value}:${m}`)} className={cls}>
        {JAM.map((x) => (
          <option key={x} value={x}>{x}</option>
        ))}
      </select>
      <span className="font-semibold text-ink/60">:</span>
      <select aria-label="Menit" value={m} onChange={(e) => onChange(`${h}:${e.target.value}`)} className={cls}>
        {MENIT.map((x) => (
          <option key={x} value={x}>{x}</option>
        ))}
      </select>
      <span className="shrink-0 text-[12px] font-medium text-ink/55">WIB</span>
    </div>
  );
}