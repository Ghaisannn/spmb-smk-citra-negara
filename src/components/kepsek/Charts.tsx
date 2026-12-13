"use client";

import { useEffect, useState } from "react";

function useReady() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setR(true), 40);
    return () => clearTimeout(t);
  }, []);
  return r;
}

function Tip({ x, y, lines, W }: { x: number; y: number; lines: string[]; W: number }) {
  const w = Math.max(...lines.map((l) => l.length)) * 6.1 + 18;
  const h = lines.length * 14 + 10;
  const tx = Math.min(Math.max(x - w / 2, 2), W - w - 2);
  const ty = Math.max(y - h - 10, 2);
  return (
    <g pointerEvents="none">
      <rect x={tx} y={ty} width={w} height={h} rx="6" fill="#0f1f17" opacity="0.94" />
      {lines.map((l, i) => (
        <text key={i} x={tx + 9} y={ty + 17 + i * 14} fontSize="10.5" fill="#fff" fontWeight={i === 0 ? 700 : 400}>
          {l}
        </text>
      ))}
    </g>
  );
}

const grow = (ready: boolean, i: number) => ({
  transformBox: "fill-box" as const,
  transformOrigin: "bottom",
  transform: ready ? "scaleY(1)" : "scaleY(0)",
  transition: `transform .7s cubic-bezier(.22,1,.36,1) ${i * 60}ms, fill .2s ease`,
});

type Pt = { label: string; n: number };

export function TrenChart({ data, unit = "pendaftar" }: { data: Pt[]; unit?: string }) {
  const ready = useReady();
  const [hi, setHi] = useState<number | null>(null);
  const W = 540, H = 250, L = 40, R = 10, T = 14, B = 46;
  const pw = W - L - R;
  const ph = H - T - B;
  const max = Math.max(1, ...data.map((d) => d.n));
  const top = Math.max(3, Math.ceil(max / 3) * 3);
  const avg = data.length ? data.reduce((a, d) => a + d.n, 0) / data.length : 0;
  const step = pw / Math.max(data.length, 1);
  const bw = Math.min(30, step * 0.62);
  const y = (v: number) => T + ph - (v / top) * ph;
  const cx = (i: number) => L + step * i + step / 2;
  const peak = data.reduce((m, d, i) => (d.n > data[m].n ? i : m), 0);
  const ticks = [0, 1, 2, 3].map((i) => (top / 3) * i);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Grafik tren" onMouseLeave={() => setHi(null)}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#e3ece6" />
          <text x={L - 8} y={y(t) + 3} textAnchor="end" fontSize="10" fill="#5b6b62">{Math.round(t * 10) / 10}</text>
        </g>
      ))}
      {data.map((d, i) => (
        <rect
          key={i}
          x={cx(i) - bw / 2}
          y={y(d.n)}
          width={bw}
          height={Math.max(ph - (y(d.n) - T), 0)}
          rx="3"
          fill={hi === i ? "#003d22" : i === peak && d.n > 0 ? "#005c34" : d.n >= avg && d.n > 0 ? "#0b7a42" : "#e3efe6"}
          style={grow(ready, i)}
        />
      ))}
      <line x1={L} x2={W - R} y1={y(avg)} y2={y(avg)} stroke="#22a06b" strokeDasharray="5 4" />
      <polyline
        fill="none"
        stroke="#0f5530"
        strokeWidth="1.6"
        pathLength={1}
        points={data.map((d, i) => `${cx(i)},${y(d.n)}`).join(" ")}
        style={{ strokeDasharray: 1, strokeDashoffset: ready ? 0 : 1, transition: "stroke-dashoffset 1.1s ease .3s" }}
      />
      {data.map((d, i) => (
        <circle key={i} cx={cx(i)} cy={y(d.n)} r={hi === i ? 5 : 3} fill="#fff" stroke="#005c34" strokeWidth="1.5" style={{ transition: "r .15s ease" }} />
      ))}
      {data.map((d, i) => (
        <text key={i} x={cx(i)} y={H - 24} textAnchor="middle" fontSize="10" fontWeight={i === peak || hi === i ? 700 : 400} fill={i === peak || hi === i ? "#005c34" : "#5b6b62"}>
          {d.label}
        </text>
      ))}
      {data.map((d, i) => (
        <rect key={`h${i}`} x={L + step * i} y={T} width={step} height={ph} fill="transparent" onMouseEnter={() => setHi(i)} onTouchStart={() => setHi(i)} style={{ cursor: "pointer" }} />
      ))}
      {hi !== null && <Tip W={W} x={cx(hi)} y={y(data[hi].n)} lines={[data[hi].label, `${data[hi].n} ${unit}`, `Rerata ${avg.toFixed(1)}`]} />}
    </svg>
  );
}

export function ProgramBars({ rows }: { rows: { label: string; pendaftar: number; diterima: number }[] }) {
  const ready = useReady();
  const [hi, setHi] = useState<number | null>(null);
  const W = 520, H = 250, L = 34, R = 8, T = 22, B = 30;
  const pw = W - L - R;
  const ph = H - T - B;
  const max = Math.max(1, ...rows.map((r) => r.pendaftar));
  const top = Math.max(20, Math.ceil(max / 20) * 20);
  const gw = pw / Math.max(rows.length, 1);
  const bw = Math.min(20, gw * 0.3);
  const y = (v: number) => T + ph - (v / top) * ph;
  const ticks = [0, 1, 2, 3, 4].map((i) => (top / 4) * i);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Penerimaan per program" onMouseLeave={() => setHi(null)}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#e3ece6" strokeDasharray="2 3" />
          <text x={L - 6} y={y(t) + 3} textAnchor="end" fontSize="9" fill="#5b6b62">{t}</text>
        </g>
      ))}
      {rows.map((r, i) => {
        const x0 = L + gw * i + gw / 2;
        const on = hi === i;
        return (
          <g key={r.label} opacity={hi === null || on ? 1 : 0.45} style={{ transition: "opacity .2s ease" }}>
            <rect x={x0 - bw - 2} y={y(r.pendaftar)} width={bw} height={ph - (y(r.pendaftar) - T)} rx="2" fill={on ? "#4fc783" : "#7bd8a0"} style={grow(ready, i)} />
            <rect x={x0 + 2} y={y(r.diterima)} width={bw} height={ph - (y(r.diterima) - T)} rx="2" fill={on ? "#003d22" : "#005c34"} style={grow(ready, i)} />
            <text x={x0 - bw / 2 - 2} y={y(r.pendaftar) - 4} textAnchor="middle" fontSize="9" fontWeight="600" fill="#0f5530">{r.pendaftar}</text>
            <text x={x0 + bw / 2 + 2} y={y(r.diterima) - 4} textAnchor="middle" fontSize="9" fontWeight="600" fill="#0f5530">{r.diterima}</text>
            <text x={x0} y={H - 10} textAnchor="middle" fontSize="10" fontWeight={on ? 700 : 400} fill="#0f1f17">{r.label}</text>
          </g>
        );
      })}
      {rows.map((r, i) => (
        <rect key={`h${i}`} x={L + gw * i} y={T} width={gw} height={ph + B} fill="transparent" onMouseEnter={() => setHi(i)} onTouchStart={() => setHi(i)} style={{ cursor: "pointer" }} />
      ))}
      {hi !== null && (
        <Tip
          W={W}
          x={L + gw * hi + gw / 2}
          y={y(Math.max(rows[hi].pendaftar, rows[hi].diterima))}
          lines={[rows[hi].label, `Pendaftar: ${rows[hi].pendaftar}`, `Diterima: ${rows[hi].diterima}`]}
        />
      )}
    </svg>
  );
}

export function CumLine({ labels, a, b }: { labels: string[]; a: number[]; b: number[] }) {
  const ready = useReady();
  const [hi, setHi] = useState<number | null>(null);
  const W = 340, H = 150, L = 8, R = 8, T = 10, B = 22;
  const pw = W - L - R;
  const ph = H - T - B;
  const n = a.length;
  const max = Math.max(1, ...a, ...b);
  const x = (i: number) => L + (pw / Math.max(n - 1, 1)) * i;
  const y = (v: number) => T + ph - (v / max) * ph;
  const line = (s: number[]) => s.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const area = `${L},${T + ph} ${line(a)} ${x(n - 1)},${T + ph}`;
  const show = new Set([0, Math.floor((n - 1) / 2), n - 1]);

  const move = (e: React.MouseEvent<SVGSVGElement>) => {
    const rc = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rc.left) / rc.width) * W;
    const i = Math.round(((px - L) / pw) * Math.max(n - 1, 1));
    setHi(Math.min(Math.max(i, 0), n - 1));
  };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Tren kumulatif" onMouseMove={move} onMouseLeave={() => setHi(null)}>
      <polygon points={area} fill="#dff3e6" style={{ opacity: ready ? 0.75 : 0, transition: "opacity .8s ease .4s" }} />
      <polyline fill="none" stroke="#7bd8a0" strokeDasharray="4 3" strokeWidth="1.6" points={line(b)} style={{ opacity: ready ? 1 : 0, transition: "opacity .8s ease .5s" }} />
      <polyline
        fill="none"
        stroke="#005c34"
        strokeWidth="2"
        pathLength={1}
        points={line(a)}
        style={{ strokeDasharray: 1, strokeDashoffset: ready ? 0 : 1, transition: "stroke-dashoffset 1.2s ease" }}
      />
      {hi === null && <circle cx={x(n - 1)} cy={y(a[n - 1] ?? 0)} r="3.5" fill="#005c34" />}
      {labels.map((l, i) =>
        show.has(i) ? (
          <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} fontSize="9" fill="#5b6b62">{l}</text>
        ) : null
      )}
      {hi !== null && (
        <g>
          <line x1={x(hi)} x2={x(hi)} y1={T} y2={T + ph} stroke="#005c34" strokeOpacity="0.3" />
          <circle cx={x(hi)} cy={y(a[hi])} r="4.5" fill="#005c34" stroke="#fff" strokeWidth="1.5" />
          <circle cx={x(hi)} cy={y(b[hi])} r="3.5" fill="#7bd8a0" stroke="#fff" strokeWidth="1.5" />
          <Tip W={W} x={x(hi)} y={y(a[hi])} lines={[labels[hi], `Pendaftar: ${a[hi]}`, `Formulir terkirim: ${b[hi]}`]} />
        </g>
      )}
    </svg>
  );
}

export type Seg = { label: string; n: number; color: string };

export function DonutChart({ data, center, unit = "Siswa" }: { data: Seg[]; center?: string; unit?: string }) {
  const ready = useReady();
  const [hi, setHi] = useState<number | null>(null);
  const R0 = 52;
  const C = 2 * Math.PI * R0;
  const total = data.reduce((a, d) => a + d.n, 0);
  let acc = 0;

  const aktif = hi !== null ? data[hi] : null;
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

  return (
    <div className="flex flex-wrap items-center gap-5">
      <svg viewBox="0 0 140 140" className="size-[150px] shrink-0" role="img" aria-label="Komposisi" onMouseLeave={() => setHi(null)}>
        <circle cx="70" cy="70" r={R0} fill="none" stroke="#e8f0ea" strokeWidth="16" />
        {total > 0 &&
          data.map((d, i) => {
            const len = (d.n / total) * C;
            const off = -acc;
            acc += len;
            if (d.n === 0) return null;
            return (
              <circle
                key={d.label}
                cx="70"
                cy="70"
                r={R0}
                fill="none"
                stroke={d.color}
                strokeWidth={hi === i ? 21 : 16}
                strokeDasharray={`${ready ? Math.max(len - 1.5, 0) : 0} ${C}`}
                strokeDashoffset={off}
                transform="rotate(-90 70 70)"
                onMouseEnter={() => setHi(i)}
                style={{ transition: "stroke-dasharray .9s cubic-bezier(.22,1,.36,1), stroke-width .2s ease", cursor: "pointer" }}
              />
            );
          })}
        <text x="70" y="66" textAnchor="middle" fontSize="22" fontWeight="700" fill="#0f1f17">{aktif ? aktif.n : total}</text>
        <text x="70" y="82" textAnchor="middle" fontSize="9" fill="#5b6b62">
          {aktif ? `${aktif.label} (${pct(aktif.n)}%)` : (center ?? unit)}
        </text>
      </svg>
      <ul className="min-w-[150px] flex-1 space-y-1.5" onMouseLeave={() => setHi(null)}>
        {data.map((d, i) => (
          <li
            key={d.label}
            onMouseEnter={() => setHi(i)}
            className={`flex cursor-default items-center justify-between gap-3 rounded-md px-2 py-1.5 text-[12.5px] transition ${hi === i ? "bg-wash" : ""}`}
          >
            <span className="flex items-center gap-2 text-ink/80">
              <span className="size-2.5 rounded-full" style={{ background: d.color }} />
              {d.label}
            </span>
            <b className="text-ink">{d.n}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FunnelBars({ rows }: { rows: { label: string; n: number }[] }) {
  const ready = useReady();
  const [hi, setHi] = useState<number | null>(null);
  const max = Math.max(1, ...rows.map((r) => r.n));

  return (
    <div className="space-y-2.5" onMouseLeave={() => setHi(null)}>
      {rows.map((r, i) => {
        const prev = i > 0 ? rows[i - 1].n : null;
        const lanjut = prev && prev > 0 ? Math.round((r.n / prev) * 100) : null;
        return (
          <div key={r.label} onMouseEnter={() => setHi(i)} className="cursor-default">
            <div className="flex items-end justify-between gap-2 text-[12.5px]">
              <span className={hi === i ? "font-semibold text-ink" : "text-ink/80"}>{r.label}</span>
              <span className="text-[11.5px] text-ink/65">
                <b className="text-ink">{r.n}</b>
                {lanjut !== null && <span className="ml-1.5 text-forest">({lanjut}% dari tahap sebelumnya)</span>}
              </span>
            </div>
            <div className="mt-1 h-3 rounded-full bg-pastel">
              <div
                className="h-3 rounded-full"
                style={{
                  width: ready ? `${(r.n / max) * 100}%` : "0%",
                  background: hi === i ? "#003d22" : "#005c34",
                  opacity: hi === null || hi === i ? 1 : 0.5,
                  transition: `width .9s cubic-bezier(.22,1,.36,1) ${i * 80}ms, opacity .2s ease, background .2s ease`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}