import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {darken, lighten} from '../theme';
import {useUid} from './stage';
import {useAbsFrame} from '../timeline';

/* Éléments de décor réutilisables (coordonnées de scène). */

export const Glow: React.FC<{cx: number; cy: number; r: number; color: string; o?: number; inner?: number}> = ({
  cx,
  cy,
  r,
  color,
  o = 1,
  inner = 0,
}) => {
  const id = useUid('g');
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset={inner} stopColor={color} stopOpacity={o} />
          <stop offset={1} stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
    </>
  );
};

export const LinGrad: React.FC<{id: string; stops: [number, string][]; x2?: number; y2?: number}> = ({id, stops, x2 = 0, y2 = 1}) => (
  <defs>
    <linearGradient id={id} x1={0} y1={0} x2={x2} y2={y2}>
      {stops.map(([o, c], i) => (
        <stop key={i} offset={o} stopColor={c} />
      ))}
    </linearGradient>
  </defs>
);

export const Cloud: React.FC<{x: number; y: number; s?: number; o?: number; c?: string}> = ({x, y, s = 1, o = 1, c = '#FFFFFF'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <ellipse cx={0} cy={18} rx={130} ry={34} fill={darken(c, 0.06)} />
    <circle cx={-70} cy={0} r={44} fill={c} />
    <circle cx={-15} cy={-30} r={62} fill={c} />
    <circle cx={55} cy={-10} r={50} fill={c} />
    <circle cx={100} cy={12} r={32} fill={c} />
    <rect x={-110} y={0} width={230} height={40} rx={20} fill={c} />
  </g>
);

export const Tree: React.FC<{x: number; y: number; s?: number; c?: string; trunk?: string; seed?: number; sway?: boolean}> = ({
  x,
  y,
  s = 1,
  c = '#3DBE8B',
  trunk = '#8A5A3B',
  seed = 0,
  sway = true,
}) => {
  const f = useCurrentFrame();
  const a = sway ? Math.sin(f * 0.03 + seed) * 1.2 : 0;
  const dk = darken(c, 0.18);
  const lt = lighten(c, 0.2);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -18 0 L -12 -170 L 12 -170 L 18 0 Z" fill={trunk} />
      <path d="M -6 -120 L -40 -170 M 4 -140 L 34 -185" stroke={trunk} strokeWidth={10} strokeLinecap="round" />
      <g transform={`rotate(${a} 0 -150)`}>
        <circle cx={-70} cy={-210} r={80} fill={dk} />
        <circle cx={70} cy={-220} r={84} fill={dk} />
        <circle cx={0} cy={-290} r={100} fill={c} />
        <circle cx={-80} cy={-240} r={70} fill={c} />
        <circle cx={80} cy={-250} r={72} fill={c} />
        <circle cx={-30} cy={-320} r={46} fill={lt} opacity={0.7} />
        <circle cx={40} cy={-300} r={24} fill={lt} opacity={0.5} />
      </g>
    </g>
  );
};

export const Pine: React.FC<{x: number; y: number; s?: number; c?: string; snow?: boolean}> = ({x, y, s = 1, c = '#1E7B4E', snow}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-14} y={-50} width={28} height={50} fill="#6B4226" />
    {[0, 1, 2].map((i) => {
      const w = 150 - i * 34;
      const yy = -50 - i * 85;
      return (
        <g key={i}>
          <path d={`M ${-w} ${yy} L 0 ${yy - 150} L ${w} ${yy} Q 0 ${yy + 22} ${-w} ${yy} Z`} fill={i % 2 ? darken(c, 0.08) : c} />
          {snow ? <path d={`M ${-w * 0.55} ${yy - 60} Q 0 ${yy - 40} ${w * 0.55} ${yy - 60} L ${w * 0.25} ${yy - 110} L 0 ${yy - 150} L ${-w * 0.25} ${yy - 110} Z`} fill="#FFFFFF" opacity={0.9} /> : null}
        </g>
      );
    })}
  </g>
);

/** Fenêtre avec carreaux et reflets. */
export const Win: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  glass?: string;
  frame?: string;
  light?: string;
  children?: React.ReactNode;
  cross?: boolean;
  r?: number;
}> = ({x, y, w, h, glass = '#9ED8FF', frame = '#FFFFFF', light, children, cross = true, r = 8}) => {
  const id = useUid('w');
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={x} y={y} width={w} height={h} rx={r} />
        </clipPath>
      </defs>
      <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} rx={r + 6} fill={frame} />
      <rect x={x} y={y} width={w} height={h} rx={r} fill={light ?? glass} />
      <g clipPath={`url(#${id})`}>
        {children}
        <path d={`M ${x + w * 0.15} ${y + h} L ${x + w * 0.55} ${y} L ${x + w * 0.72} ${y} L ${x + w * 0.32} ${y + h} Z`} fill="#fff" opacity={0.18} />
      </g>
      {cross ? (
        <>
          <rect x={x + w / 2 - 4} y={y} width={8} height={h} fill={frame} />
          <rect x={x} y={y + h * 0.48 - 4} width={w} height={8} fill={frame} />
        </>
      ) : null}
      <rect x={x - 16} y={y + h + 4} width={w + 32} height={14} rx={6} fill={darken(frame, 0.12)} />
    </g>
  );
};

/** Guirlande lumineuse en chaînette. */
export const StringLights: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  sag?: number;
  n?: number;
  colors?: string[];
  seed?: number;
  size?: number;
}> = ({x1, y1, x2, y2, sag = 80, n = 12, colors = ['#FFD66B', '#FF8FB1', '#7FE3FF', '#B6FF8F'], seed = 0, size = 1}) => {
  const f = useAbsFrame();
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + sag * 2;
  const pt = (t: number) => {
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
    return [x, y];
  };
  return (
    <g>
      <path d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`} stroke="#2B2440" strokeWidth={3} fill="none" />
      {new Array(n).fill(0).map((_, i) => {
        const t = (i + 0.5) / n;
        const [x, y] = pt(t);
        const c = colors[(i + seed) % colors.length];
        const tw = 0.75 + 0.25 * Math.sin(f * 0.15 + i * 1.7 + seed);
        return (
          <g key={i}>
            <Glow cx={x} cy={y + 14 * size} r={38 * size} color={c} o={0.55 * tw} />
            <rect x={x - 4 * size} y={y} width={8 * size} height={8 * size} fill="#2B2440" />
            <ellipse cx={x} cy={y + 16 * size} rx={8 * size} ry={11 * size} fill={lighten(c, 0.25 * tw)} />
          </g>
        );
      })}
    </g>
  );
};

export const Balloon: React.FC<{x: number; y: number; c: string; s?: number; seed?: number; len?: number}> = ({x, y, c, s = 1, seed = 0, len = 160}) => {
  const f = useAbsFrame();
  const dx = Math.sin(f * 0.04 + seed) * 8;
  const dy = Math.sin(f * 0.05 + seed * 2) * 6;
  return (
    <g transform={`translate(${x + dx} ${y + dy}) scale(${s})`}>
      <path d={`M 0 46 Q ${-14 - dx} ${46 + len * 0.4} 0 ${46 + len * 0.7} T 0 ${46 + len}`} stroke="#ffffff" strokeOpacity={0.7} strokeWidth={2} fill="none" />
      <ellipse cx={0} cy={0} rx={36} ry={44} fill={c} />
      <path d="M -6 44 L 6 44 L 0 52 Z" fill={darken(c, 0.15)} />
      <ellipse cx={-12} cy={-16} rx={9} ry={14} fill="#fff" opacity={0.45} transform="rotate(25 -12 -16)" />
    </g>
  );
};

export const Bunting: React.FC<{x1: number; y1: number; x2: number; y2: number; sag?: number; n?: number; colors?: string[]}> = ({
  x1,
  y1,
  x2,
  y2,
  sag = 40,
  n = 10,
  colors = ['#FF5C8A', '#FFD166', '#06D6A0', '#118AB2', '#9B5DE5'],
}) => {
  const f = useAbsFrame();
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + sag * 2;
  const pt = (t: number) => [
    (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2,
    (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2,
  ];
  return (
    <g>
      <path d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`} stroke="#fff" strokeOpacity={0.8} strokeWidth={3} fill="none" />
      {new Array(n).fill(0).map((_, i) => {
        const t = (i + 0.5) / n;
        const [x, y] = pt(t);
        const sw = Math.sin(f * 0.08 + i) * 6;
        return <path key={i} d={`M ${x - 22} ${y} L ${x + 22} ${y} L ${x + sw * 0.3} ${y + 46} Z`} fill={colors[i % colors.length]} />;
      })}
    </g>
  );
};

/** Ciel étoilé (étoiles scintillantes). */
export const StarField: React.FC<{x0?: number; x1?: number; y0?: number; y1?: number; n?: number; seed?: string; c?: string}> = ({
  x0 = -400,
  x1 = 2400,
  y0 = -200,
  y1 = 500,
  n = 70,
  seed = 's',
  c = '#FFFFFF',
}) => {
  const f = useAbsFrame();
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const x = x0 + random(`${seed}x${i}`) * (x1 - x0);
        const y = y0 + random(`${seed}y${i}`) * (y1 - y0);
        const r = 1.2 + random(`${seed}r${i}`) * 2.6;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(f * (0.03 + random(`${seed}t${i}`) * 0.06) + i));
        return <circle key={i} cx={x} cy={y} r={r} fill={c} opacity={tw} />;
      })}
    </g>
  );
};

export const Moon: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 70}) => (
  <g>
    <Glow cx={x} cy={y} r={r * 3.2} color="#CFE0FF" o={0.35} />
    <circle cx={x} cy={y} r={r} fill="#F4F1DE" />
    <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.16} fill="#E0DCC4" />
    <circle cx={x + r * 0.32} cy={y + r * 0.25} r={r * 0.22} fill="#E0DCC4" />
    <circle cx={x + r * 0.1} cy={y - r * 0.5} r={r * 0.09} fill="#E0DCC4" />
  </g>
);

export const Plant: React.FC<{x: number; y: number; s?: number; pot?: string}> = ({x, y, s = 1, pot = '#E07A5F'}) => {
  const f = useAbsFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-50, -20, 10, 40, -35, 25].map((a, i) => (
        <path
          key={i}
          d={`M 0 -60 Q ${a * 0.8} -140 ${a * 1.6 + Math.sin(f * 0.04 + i) * 3} ${-170 - (i % 3) * 25} Q ${a * 0.4} -120 0 -60 Z`}
          fill={i % 2 ? '#2FA36E' : '#45C486'}
          stroke={i % 2 ? '#2FA36E' : '#45C486'}
          strokeWidth={14}
          strokeLinejoin="round"
        />
      ))}
      <path d="M -45 -70 L 45 -70 L 36 0 L -36 0 Z" fill={pot} />
      <rect x={-50} y={-80} width={100} height={18} rx={6} fill={darken(pot, 0.12)} />
    </g>
  );
};

/** Cadre photo / poster mural. */
export const Frame: React.FC<{x: number; y: number; w: number; h: number; c?: string; bg?: string; children?: React.ReactNode; r?: number}> = ({
  x,
  y,
  w,
  h,
  c = '#5C4033',
  bg = '#FFF',
  children,
  r = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-6} y={-6} width={w + 12} height={h + 12} rx={6} fill={c} />
    <rect x={0} y={0} width={w} height={h} fill={bg} />
    {children}
  </g>
);

/** Ombre de contact au sol. */
export const FloorShade: React.FC<{y: number; c?: string; h?: number}> = ({y, c = '#000', h = 60}) => {
  const id = useUid('fs');
  return (
    <>
      <defs>
        <linearGradient id={id} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor={c} stopOpacity={0.22} />
          <stop offset={1} stopColor={c} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={-1200} y={y} width={5000} height={h} fill={`url(#${id})`} />
    </>
  );
};
