interface BarData {
  label: string;
  value: number;
  color?: string;
}

interface BarChartProps {
  data: BarData[];
  height?: number;
  defaultColor?: string;
  formatValue?: (v: number) => string;
}

export default function BarChart({ data, height = 160, defaultColor = '#06b6d4', formatValue }: BarChartProps) {
  if (!data.length) return null;
  const max = Math.max(...data.map(d => d.value)) * 1.1 || 1;
  const W = 600;
  const H = height;
  const PAD = { top: 16, right: 10, bottom: 30, left: 42 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const barW = (plotW / data.length) * 0.55;
  const gap = plotW / data.length;

  const ticks = 4;
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => (max / ticks) * i);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height }}>
      {yTicks.map((v, i) => (
        <g key={i}>
          <line
            x1={PAD.left} y1={PAD.top + plotH - (v / max) * plotH}
            x2={PAD.left + plotW} y2={PAD.top + plotH - (v / max) * plotH}
            stroke="#1e293b" strokeWidth="1"
          />
          <text x={PAD.left - 6} y={PAD.top + plotH - (v / max) * plotH} textAnchor="end" dominantBaseline="middle" fill="#4b5563" fontSize="9">
            {formatValue ? formatValue(v) : Math.round(v)}
          </text>
        </g>
      ))}

      {data.map((d, i) => {
        const bh = (d.value / max) * plotH;
        const bx = PAD.left + i * gap + (gap - barW) / 2;
        const by = PAD.top + plotH - bh;
        const c = d.color || defaultColor;
        return (
          <g key={i}>
            <rect x={bx} y={by} width={barW} height={bh} rx="3" fill={c} opacity="0.85" />
            <rect x={bx} y={by} width={barW} height={Math.min(3, bh)} rx="2" fill={c} opacity="1" />
            <text x={bx + barW / 2} y={H - 4} textAnchor="middle" fill="#6b7280" fontSize="9">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
