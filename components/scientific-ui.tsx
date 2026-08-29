'use client';

import { useId } from 'react';

export type EvidenceKind = 'DEMONSTRATED' | 'ENGINEERING ESTIMATE' | 'HYPOTHESIS' | 'ILLUSTRATIVE';

export function ScientificBadge({ kind, children }: { kind: EvidenceKind; children?: React.ReactNode }) {
  return (
    <span className={`science-badge badge-${kind.toLowerCase().replace(' ', '-')}`}>
      <i aria-hidden="true" />
      {children ?? kind}
    </span>
  );
}

export function SectionHeader({
  act,
  kicker,
  title,
  intro,
  align = 'left',
}: {
  act: string;
  kicker: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  align?: 'left' | 'center';
}) {
  return (
    <header className={`section-heading section-heading-${align}`}>
      <div className="section-heading-meta">
        <span>{act}</span>
        <span className="section-heading-line" />
        <span>{kicker}</span>
      </div>
      <h2>{title}</h2>
      {intro ? <p>{intro}</p> : null}
    </header>
  );
}

type RockDiagramProps = {
  mineralization?: number;
  grainSize?: number;
  effect?: 'quiet' | 'current' | 'force' | 'acoustic' | 'scan';
  currentSign?: 1 | -1;
  biasSign?: 1 | -1;
  className?: string;
  receiverSide?: 'none' | 'left' | 'right' | 'both';
  signalStrength?: number;
  inclusionTone?: 'mineral' | 'density' | 'hidden';
  showField?: boolean;
  activeAcousticSource?: number;
};

const inclusions = [
  { cx: 192, cy: 150, rx: 48, ry: 22, rotate: -18 },
  { cx: 304, cy: 226, rx: 34, ry: 52, rotate: 32 },
  { cx: 278, cy: 118, rx: 21, ry: 31, rotate: -8 },
  { cx: 154, cy: 234, rx: 20, ry: 14, rotate: 12 },
  { cx: 354, cy: 164, rx: 16, ry: 12, rotate: 35 },
  { cx: 231, cy: 270, rx: 12, ry: 8, rotate: -20 },
];

export function RockDiagram({
  mineralization = 68,
  grainSize = 56,
  effect = 'quiet',
  currentSign = 1,
  biasSign = 1,
  className = '',
  receiverSide = 'none',
  signalStrength = 1,
  inclusionTone = 'mineral',
  showField = true,
  activeAcousticSource,
}: RockDiagramProps) {
  const rawId = useId();
  const id = rawId.replace(/:/g, '');
  const visibleCount = mineralization <= 0 ? 0 : Math.max(1, Math.ceil((mineralization / 100) * inclusions.length));
  const scale = 0.48 + (grainSize / 100) * 0.72;
  const forceSign = currentSign * biasSign;
  const currentStrength = Math.max(0, Math.min(1, signalStrength));

  return (
    <svg
      className={`rock-diagram effect-${effect} ${className}`}
      viewBox="0 0 500 360"
      aria-label="Conceptual cross-section of particle 07A-1842 with conductive sulfide aggregates"
    >
      <defs>
        <clipPath id={`rock-clip-${id}`}>
          <path d="M93 182C86 119 133 68 204 45c60-19 140-7 181 36 43 45 54 116 22 172-31 55-96 82-169 78-72-4-134-31-147-83-6-25-1-44 2-66Z" />
        </clipPath>
        <linearGradient id={`rock-fill-${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#747b7e" />
          <stop offset="0.48" stopColor="#42494d" />
          <stop offset="1" stopColor="#22292d" />
        </linearGradient>
        <radialGradient id={`ore-fill-${id}`} cx="36%" cy="24%">
          <stop offset="0" stopColor="#e3b46e" />
          <stop offset="0.54" stopColor="#bd7e37" />
          <stop offset="1" stopColor="#68401f" />
        </radialGradient>
        <marker id={`arrow-cyan-${id}`} markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto-start-reverse">
          <path d="M0 0 7 3.5 0 7Z" fill="#79e8ff" />
        </marker>
        <marker id={`arrow-teal-${id}`} markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto-start-reverse">
          <path d="M0 0 7 3.5 0 7Z" fill="#5fe0bd" />
        </marker>
      </defs>

      <g className="field-layer" aria-hidden="true" style={{ opacity: showField ? undefined : 0 }}>
        {[0, 1, 2, 3, 4].map((line) => (
          <path
            key={line}
            d={`M${32 + line * 12} ${64 + line * 46} C150 ${36 + line * 52}, 356 ${44 + line * 47}, ${466 - line * 8} ${78 + line * 43}`}
            className="field-line"
            markerEnd={`url(#arrow-cyan-${id})`}
            style={{ opacity: 0.17 + line * 0.025 }}
          />
        ))}
      </g>

      <path
        className="rock-shell"
        d="M93 182C86 119 133 68 204 45c60-19 140-7 181 36 43 45 54 116 22 172-31 55-96 82-169 78-72-4-134-31-147-83-6-25-1-44 2-66Z"
        fill={`url(#rock-fill-${id})`}
      />

      <g clipPath={`url(#rock-clip-${id})`}>
        <path className="rock-strata" d="M42 202c113-67 264-70 428-21M64 244c122-47 253-51 389-10M89 137c102-50 216-56 331-20" />
        {inclusions.map((ore, index) => {
          const isVisible = index < visibleCount;
          const localScale = scale * (1 - index * 0.035);
          if (inclusionTone === 'hidden') return null;
          return (
            <g
              key={`${ore.cx}-${ore.cy}`}
              className="ore-inclusion"
              transform={`translate(${ore.cx} ${ore.cy}) rotate(${ore.rotate}) scale(${localScale})`}
              style={{ opacity: isVisible ? 1 : 0.08 }}
            >
              <ellipse rx={ore.rx} ry={ore.ry} fill={inclusionTone === 'density' ? '#8b969a' : `url(#ore-fill-${id})`} />
              <ellipse rx={ore.rx * 0.72} ry={ore.ry * 0.72} fill="none" stroke={inclusionTone === 'density' ? '#c3ced1' : '#edc994'} strokeOpacity="0.25" />
              {effect === 'current' || effect === 'force' || effect === 'acoustic' ? (
                <ellipse
                  className={`current-loop current-${currentSign > 0 ? 'positive' : 'negative'}`}
                  rx={ore.rx * 0.55}
                  ry={ore.ry * 0.42}
                  fill="none"
                  markerEnd={currentSign > 0 ? `url(#arrow-cyan-${id})` : undefined}
                  markerStart={currentSign < 0 ? `url(#arrow-cyan-${id})` : undefined}
                  style={{ opacity: 0.18 + currentStrength * 0.82, strokeWidth: 0.8 + currentStrength * 1.8 }}
                />
              ) : null}
              {effect === 'force' || effect === 'acoustic' ? (
                <g className={`force-vectors force-${forceSign > 0 ? 'positive' : 'negative'}`}>
                  {[-0.55, 0, 0.55].map((fraction) => (
                    <line
                      key={fraction}
                      x1={fraction * ore.rx}
                      y1="0"
                      x2={fraction * ore.rx}
                      y2={forceSign > 0 ? -ore.ry * 0.92 : ore.ry * 0.92}
                      markerEnd={`url(#arrow-teal-${id})`}
                    />
                  ))}
                </g>
              ) : null}
            </g>
          );
        })}
        {effect === 'scan' ? <rect className="scan-slice" x="240" y="24" width="8" height="312" /> : null}
      </g>

      {effect === 'acoustic' ? (
        <g className="acoustic-layer" aria-hidden="true">
          {inclusions.slice(0, Math.min(visibleCount, 3)).map((ore, index) => activeAcousticSource === undefined || activeAcousticSource === index ? (
            <g key={ore.cx} transform={`translate(${ore.cx} ${ore.cy})`}>
              {[1, 2, 3].map((ring) => (
                <circle
                  key={ring}
                  className="acoustic-ring"
                  r={14 + ring * 12}
                  style={{ animationDelay: `${index * 0.18 + ring * 0.16}s` }}
                />
              ))}
            </g>
          ) : null)}
        </g>
      ) : null}

      {receiverSide === 'left' || receiverSide === 'both' ? (
        <g className="receiver receiver-left" transform="translate(44 164)">
          <rect x="0" y="0" width="18" height="34" rx="2" />
          <path d="M18 7h10M18 17h14M18 27h10" />
          <text x="1" y="48">RX 02</text>
        </g>
      ) : null}
      {receiverSide === 'right' || receiverSide === 'both' ? (
        <g className="receiver receiver-right" transform="translate(438 164)">
          <rect x="0" y="0" width="18" height="34" rx="2" />
          <path d="M0 7h-10M0 17h-14M0 27h-10" />
          <text x="-2" y="48" textAnchor="end">RX 06</text>
        </g>
      ) : null}

      <g className="rock-callout" transform="translate(90 314)">
        <circle r="2.5" />
        <path d="M5 0h66" />
        <text x="78" y="3">PARTICLE 07A-1842 / CONCEPTUAL SECTION</text>
      </g>
    </svg>
  );
}

export function Waveform({
  variant = 'raw',
  sign = 1,
  arrival = 0.46,
  className = '',
  label,
  signalAmplitude = 1,
}: {
  variant?: 'raw' | 'parity' | 'induction' | 'quiet' | 'coherence';
  sign?: number;
  arrival?: number;
  className?: string;
  label?: string;
  signalAmplitude?: number;
}) {
  const width = 420;
  const center = 58;
  const points: string[] = [];
  for (let x = 0; x <= width; x += 3) {
    const t = x / width;
    const noise = Math.sin(x * 0.41) * 1.8 + Math.sin(x * 0.13 + 1.2) * 1.2;
    const pulse = Math.exp(-Math.pow((t - arrival) / 0.045, 2)) * Math.sin((t - arrival) * 170) * sign;
    const ring = Math.exp(-Math.max(0, t - 0.17) * 6) * Math.sin((t - 0.17) * 102);
    const induction = Math.exp(-Math.pow((t - 0.33) / 0.13, 2)) * Math.sin((t - 0.33) * 34);
    let value = noise * 0.55;
    if (variant === 'raw') value += ring * 16 + pulse * 23 * signalAmplitude;
    if (variant === 'parity') value += pulse * 27 * signalAmplitude + ring * 2.5;
    if (variant === 'induction') value += induction * 25;
    if (variant === 'coherence') value += pulse * 21 * signalAmplitude + Math.sin(x * 0.08) * 1.5;
    points.push(`${x},${(center - value).toFixed(2)}`);
  }
  return (
    <svg className={`waveform ${className}`} viewBox={`0 0 ${width} 116`} aria-label={label ?? `${variant} illustrative waveform`}>
      <path className="wave-grid" d="M0 29h420M0 58h420M0 87h420M105 0v116M210 0v116M315 0v116" />
      <line className="wave-zero" x1="0" x2="420" y1={center} y2={center} />
      <polyline className={`wave-trace wave-${variant}`} points={points.join(' ')} />
      <text x="4" y="12">0 μs</text>
      <text x="386" y="12">24 μs</text>
    </svg>
  );
}

export function MetricReadout({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  return (
    <div className="metric-readout">
      <span>{label}</span>
      <strong>{value}</strong>
      {suffix ? <em>{suffix}</em> : null}
    </div>
  );
}
