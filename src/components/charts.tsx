import { useMemo, useState } from 'react';

interface Point {
  label: string;
  value: number;
}

/** Interactive SVG bar chart with hover tooltips. */
export function BarChart({ data, height = 200, color = '#225470', format = (v: number) => String(v) }: {
  data: Point[];
  height?: number;
  color?: string;
  format?: (v: number) => string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="w-full" style={{ height }}>
      <div className="flex h-full items-end gap-1.5 sm:gap-2">
        {data.map((d, i) => (
          <div
            key={d.label}
            className="group relative flex h-full flex-1 flex-col items-center justify-end gap-1.5"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          >
            {hover === i && (
              <div className="pointer-events-none absolute -top-1 z-10 -translate-y-full whitespace-nowrap rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-medium text-white shadow-lg">
                {format(d.value)}
              </div>
            )}
            <div
              className="w-full max-w-[36px] rounded-t-md transition-all duration-300"
              style={{
                height: `${Math.max(3, (d.value / max) * 82)}%`,
                backgroundColor: color,
                opacity: hover === null || hover === i ? 1 : 0.45,
              }}
            />
            <span className="max-w-full truncate text-[9px] font-medium text-slate-400 sm:text-[10px]">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Interactive donut / ring chart with legend. */
export function DonutChart({ data, size = 168, thickness = 24, centerLabel, centerValue }: {
  data: (Point & { color: string })[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    let offset = 0;
    return data.map((d) => {
      const frac = total > 0 ? d.value / total : 0;
      const seg = { ...d, frac, dashOffset: offset };
      offset += frac;
      return seg;
    });
  }, [data, total]);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#f1f5f9" strokeWidth={thickness} />
          {segments.map((s, i) => (
            <circle
              key={s.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={s.color}
              strokeWidth={hover === i ? thickness + 5 : thickness}
              strokeDasharray={`${s.frac * circumference} ${circumference}`}
              strokeDashoffset={-s.dashOffset * circumference}
              strokeLinecap="butt"
              className="cursor-pointer transition-all duration-200"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-slate-800">
            {hover !== null ? data[hover].value : centerValue ?? total}
          </span>
          <span className="max-w-[80%] truncate text-[10px] font-medium text-slate-400">
            {hover !== null ? data[hover].label : centerLabel ?? 'Total'}
          </span>
        </div>
      </div>
      <ul className="w-full space-y-1.5">
        {data.map((d, i) => (
          <li
            key={d.label}
            className={`flex cursor-default items-center justify-between gap-3 rounded-lg px-2 py-1 transition ${hover === i ? 'bg-slate-50' : ''}`}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          >
            <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: d.color }} />
              {d.label}
            </span>
            <span className="text-xs font-semibold text-slate-800">
              {d.value} <span className="font-normal text-slate-400">({total > 0 ? Math.round((d.value / total) * 100) : 0}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Smooth SVG line/area chart with hover crosshair. */
export function LineChart({ data, height = 200, color = '#225470', format = (v: number) => String(v) }: {
  data: Point[];
  height?: number;
  color?: string;
  format?: (v: number) => string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const width = 600;
  const pad = { top: 12, bottom: 24, left: 8, right: 8 };
  const max = Math.max(...data.map((d) => d.value), 1);
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const pts = data.map((d, i) => ({
    x: pad.left + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW),
    y: pad.top + innerH - (d.value / max) * innerH,
  }));

  const path = pts
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = pts[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
    })
    .join(' ');
  const area = `${path} L ${pts[pts.length - 1].x} ${pad.top + innerH} L ${pts[0].x} ${pad.top + innerH} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }} preserveAspectRatio="none">
      <defs>
        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={pad.left} x2={width - pad.right} y1={pad.top + innerH * f} y2={pad.top + innerH * f} stroke="#f1f5f9" strokeWidth="1" />
      ))}
      <path d={area} fill="url(#areaFill)" />
      <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {hover !== null && (
        <line x1={pts[hover].x} x2={pts[hover].x} y1={pad.top} y2={pad.top + innerH} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
      )}
      {pts.map((p, i) => (
        <g key={i}>
          <circle
            cx={p.x}
            cy={p.y}
            r={hover === i ? 5 : 3}
            fill="white"
            stroke={color}
            strokeWidth="2"
            className="transition-all"
          />
          <rect
            x={p.x - innerW / (data.length * 2)}
            y={0}
            width={innerW / data.length}
            height={height}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          />
          {hover === i && (
            <text x={Math.min(Math.max(p.x, 30), width - 30)} y={Math.max(p.y - 12, 14)} textAnchor="middle" className="fill-slate-800 text-[13px] font-bold">
              {format(data[i].value)}
            </text>
          )}
        </g>
      ))}
      {data.map((d, i) => (
        <text
          key={d.label}
          x={pts[i].x}
          y={height - 6}
          textAnchor="middle"
          className="fill-slate-400 text-[10px] font-medium"
        >
          {d.label}
        </text>
      ))}
    </svg>
  );
}
