interface DataPoint {
  label: string;
  value: number;
  value2?: number;
}

interface LineChartProps {
  data: DataPoint[];
  color?: string;
  color2?: string;
  height?: number;
  label?: string;
  label2?: string;
  formatValue?: (v: number) => string;
}

export default function LineChart({ data, color = '#06b6d4', color2, height = 160, label, label2, formatValue }: LineChartProps) {
  if (!data.length) return null;
  const allVals = data.flatMap(d => [d.value, ...(d.value2 !== undefined ? [d.value2] : [])]);
  const min = Math.min(...allVals) * 0.95;
  const max = Math.max(...allVals) * 1.05;
  const range = max - min || 1;
  const W = 600;
  const H = height;
  const PAD = { top: 10, right: 10, bottom: 28, left: 42 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const xStep = plotW / (data.length - 1 || 1);

  const toX = (i: number) => PAD.left + i * xStep;
  const toY = (v: number) => PAD.top + plotH - ((v - min) / range) * plotH;

  const buildPath = (key: 'value' | 'value2') =>
    data.map((d, i) => {
      const v = key === 'value' ? d.value : (d.value2 ?? d.value);
      return `${i === 0 ? 'M' : 'L'} ${toX(i)} ${toY(v)}`;
    }).join(' ');

  const buildArea = (key: 'value' | 'value2') => {
    const pts = data.map((d, i) => {
      const v = key === 'value' ? d.value : (d.value2 ?? d.value);
      return `${toX(i)} ${toY(v)}`;
    });
    return `M ${pts[0]} L ${pts.join(' L ')} L ${toX(data.length - 1)} ${PAD.top + plotH} L ${PAD.left} ${PAD.top + plotH} Z`;
  };

  const ticks = 4;
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => min + (range / ticks) * i);
  const showEvery = Math.ceil(data.length / 8);

  return (
    <div className="w-full">
      {(label || label2) && (
        <div className="flex items-center gap-4 mb-2">
          {label && (
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 rounded-full inline-block" style={{ background: color }} />
              <span className="text-gray-400 text-xs">{label}</span>
            </div>
          )}
          {label2 && color2 && (
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 rounded-full inline-block" style={{ background: color2 }} />
              <span className="text-gray-400 text-xs">{label2}</span>
            </div>
          )}
        </div>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height }}>
        <defs>
          <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
          {color2 && (
            <linearGradient id={`grad-${color2.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color2} stopOpacity="0.2" />
              <stop offset="100%" stopColor={color2} stopOpacity="0" />
            </linearGradient>
          )}
        </defs>

        {/* Grid lines */}
        {yTicks.map((v, i) => (
          <g key={i}>
            <line
              x1={PAD.left} y1={toY(v)} x2={PAD.left + plotW} y2={toY(v)}
              stroke="#1e293b" strokeWidth="1"
            />
            <text x={PAD.left - 6} y={toY(v)} textAnchor="end" dominantBaseline="middle" fill="#4b5563" fontSize="9">
              {formatValue ? formatValue(v) : Math.round(v)}
            </text>
          </g>
        ))}

        {/* Area fills */}
        <path d={buildArea('value')} fill={`url(#grad-${color.replace('#', '')})`} />
        {color2 && <path d={buildArea('value2')} fill={`url(#grad-${color2.replace('#', '')})`} />}

        {/* Lines */}
        <path d={buildPath('value')} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {color2 && <path d={buildPath('value2')} fill="none" stroke={color2} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}

        {/* X labels */}
        {data.map((d, i) =>
          i % showEvery === 0 ? (
            <text key={i} x={toX(i)} y={H - 4} textAnchor="middle" fill="#6b7280" fontSize="9">
              {d.label}
            </text>
          ) : null
        )}

        {/* Dots */}
        {data.map((d, i) => (
          <circle key={i} cx={toX(i)} cy={toY(d.value)} r="3" fill={color} opacity="0.8" />
        ))}
        {color2 && data.map((d, i) => (
          d.value2 !== undefined ? (
            <circle key={i} cx={toX(i)} cy={toY(d.value2)} r="3" fill={color2} opacity="0.8" />
          ) : null
        ))}
      </svg>
    </div>
  );
}
