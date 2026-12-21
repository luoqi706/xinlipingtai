import { useMemo, useState } from 'react';
import { ReportRadarDimension } from '../types';

interface ReportRadarChartProps {
  dimensions: ReportRadarDimension[];
  title?: string;
}

export function ReportRadarChart({ dimensions }: ReportRadarChartProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const safeDims = useMemo(
    () => (dimensions.length >= 3 ? dimensions.slice(0, 8) : []),
    [dimensions]
  );

  const size = 340;
  const center = size / 2;
  const maxRadius = 108;
  const levels = [20, 40, 60, 80, 100];

  const getPoint = (index: number, total: number, ratio: number) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    return {
      x: center + Math.cos(angle) * maxRadius * ratio,
      y: center + Math.sin(angle) * maxRadius * ratio,
    };
  };

  if (safeDims.length === 0) {
    return (
      <div className="h-[260px] flex items-center justify-center text-xs text-[#66736B]">
        维度数据不足，无法绘制雷达图
      </div>
    );
  }

  const total = safeDims.length;

  const polygonPoints = safeDims
    .map((d, i) => {
      const ratio = d.score === null ? 0 : Math.max(0, Math.min(100, d.score)) / 100;
      const p = getPoint(i, total, ratio);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const activeDim = safeDims[activeIndex] || safeDims[0];

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="w-full max-w-[360px] aspect-square mx-auto relative">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full overflow-visible"
          role="img"
          aria-label="多维表现雷达图"
        >
          <defs>
            <radialGradient id="chuuhe-radar-fill" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#2E5B45" stopOpacity="0.30" />
              <stop offset="100%" stopColor="#5E8E74" stopOpacity="0.12" />
            </radialGradient>
          </defs>

          {/* Concentric level polygons */}
          {levels.map((lvl) => {
            const ratio = lvl / 100;
            const pts = Array.from({ length: total })
              .map((_, i) => {
                const p = getPoint(i, total, ratio);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              })
              .join(' ');
            const labelPos = getPoint(0, total, ratio);
            return (
              <g key={lvl}>
                <polygon
                  points={pts}
                  fill={lvl === 100 ? '#F2F5F1' : 'none'}
                  fillOpacity={lvl === 100 ? 0.55 : 0}
                  stroke="#D9E1DB"
                  strokeWidth={lvl === 100 ? 1.2 : 0.9}
                  strokeDasharray={lvl === 100 ? undefined : '2 3'}
                />
                <text
                  x={labelPos.x + 4}
                  y={labelPos.y - 3}
                  fontSize="9"
                  fill="#8C9991"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {lvl}
                </text>
              </g>
            );
          })}

          {/* Spokes */}
          {safeDims.map((d, i) => {
            const outer = getPoint(i, total, 1);
            return (
              <line
                key={`spoke-${d.name}-${i}`}
                x1={center}
                y1={center}
                x2={outer.x}
                y2={outer.y}
                stroke={activeIndex === i ? '#2E5B45' : '#DCE3DD'}
                strokeWidth={activeIndex === i ? 1.2 : 0.9}
              />
            );
          })}

          {/* Data polygon */}
          <polygon
            points={polygonPoints}
            fill="url(#chuuhe-radar-fill)"
            stroke="#2E5B45"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Interactive Vertices */}
          {safeDims.map((d, i) => {
            const isNull = d.score === null;
            const ratio = isNull ? 0 : Math.max(0, Math.min(100, d.score as number)) / 100;
            const p = getPoint(i, total, ratio);
            const labelP = getPoint(i, total, 1.24);
            const isSelected = activeIndex === i;

            const textAnchor =
              Math.abs(labelP.x - center) < 18
                ? 'middle'
                : labelP.x > center
                ? 'start'
                : 'end';

            return (
              <g
                key={`vertex-${d.name}-${i}`}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => setActiveIndex(i)}
                className="cursor-pointer"
              >
                {/* Hit area */}
                <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                {isSelected && (
                  <circle cx={p.x} cy={p.y} r="9" fill="#2E5B45" fillOpacity="0.16" />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isSelected ? 5.2 : 4}
                  fill={isNull ? '#FFFFFF' : '#2E5B45'}
                  stroke={isNull ? '#9BA79F' : '#FFFFFF'}
                  strokeWidth="2"
                />

                {/* Dimension Label */}
                <text
                  x={labelP.x}
                  y={labelP.y - 2}
                  textAnchor={textAnchor}
                  dominantBaseline="central"
                  fontSize="11.5"
                  fontWeight={isSelected ? '600' : '500'}
                  fill={isSelected ? '#1B241F' : '#526057'}
                >
                  {d.name}
                </text>
                <text
                  x={labelP.x}
                  y={labelP.y + 13}
                  textAnchor={textAnchor}
                  dominantBaseline="central"
                  fontSize="11"
                  fontWeight="600"
                  fill={isNull ? '#8C9991' : '#2E5B45'}
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {isNull ? 'N/A' : d.score}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Vertex Basis Callout */}
      {activeDim && (
        <div className="w-full px-4 py-3 bg-[#F7F8F6] border border-[#E4E8E2] rounded-xl text-xs space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-[#1B241F]">{activeDim.name}</span>
            <span className="font-mono tabular-nums font-semibold text-[#2E5B45]">
              {activeDim.score === null ? '无法映射' : `${activeDim.score} / 100`}
            </span>
          </div>
          <p className="text-[#5A665E] leading-relaxed">{activeDim.basis}</p>
        </div>
      )}
    </div>
  );
}
