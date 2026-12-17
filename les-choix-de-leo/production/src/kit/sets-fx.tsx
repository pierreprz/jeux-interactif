import {useAbsFrame} from '../timeline';
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Layer, Svg, useUid} from './stage';
import {Glow, LinGrad, StarField} from './scenery';
import {H, W, darken, lighten} from '../theme';

/* =========================================================
 * « Royaume Néon » : monde du jeu vidéo (style synthwave)
 * ======================================================= */
export const NeonWorld: React.FC<{intensity?: number}> = ({intensity = 1}) => {
  const f = useAbsFrame();
  const id = useUid('nw');
  const horizon = 640;
  return (
    <>
      <Layer depth={0.2}>
        <Svg>
          <LinGrad id={id} stops={[[0, '#07011A'], [0.6, '#3A0CA3'], [1, '#FF2BD6']]} />
          <rect x={-1500} y={-900} width={5200} height={2400} fill={`url(#${id})`} />
          <StarField x0={-600} x1={2600} y0={-200} y1={560} n={90} seed="neon" c="#B9F3FF" />
          {/* soleil rayé */}
          <defs>
            <linearGradient id={id + 'sun'} x1={0} y1={0} x2={0} y2={1}>
              <stop offset={0} stopColor="#FFE27A" />
              <stop offset={1} stopColor="#FF2BD6" />
            </linearGradient>
            <clipPath id={id + 'clip'}>
              <circle cx={960} cy={560} r={260} />
            </clipPath>
          </defs>
          <Glow cx={960} cy={560} r={620} color="#FF2BD6" o={0.5 * intensity} />
          <g clipPath={`url(#${id}clip)`}>
            <rect x={680} y={280} width={560} height={300} fill={`url(#${id}sun)`} />
            {new Array(8).fill(0).map((_, i) => (
              <rect key={i} x={680} y={440 + i * 26 + ((f * 0.6) % 26)} width={560} height={6 + i * 1.5} fill="#3A0CA3" />
            ))}
          </g>
        </Svg>
      </Layer>
      <Layer depth={0.5}>
        <Svg>
          {/* château néon */}
          <g transform="translate(960 640)" fill="none" stroke="#20F0FF" strokeWidth={6} strokeLinejoin="round">
            <path d="M -420 0 L -420 -160 L -380 -160 L -380 -200 L -340 -200 L -340 -160 L -300 -160 L -300 -240 L -260 -300 L -220 -240 L -220 -120 L -120 -120 L -120 -330 L -60 -420 L 0 -330 L 0 -120 L 60 -120 L 60 -380 L 120 -470 L 180 -380 L 180 -120 L 280 -120 L 280 -260 L 320 -320 L 360 -260 L 360 0" fill="#12062E" />
            <path d="M -60 -230 L -60 -170 M 120 -300 L 120 -230" stroke="#FFD166" />
          </g>
          <Glow cx={960} cy={420} r={500} color="#20F0FF" o={0.12 * intensity} />
        </Svg>
      </Layer>
      <Layer>
        <Svg>
          <rect x={-1500} y={horizon} width={5200} height={900} fill="#12062E" />
          {/* grille en perspective */}
          {new Array(31).fill(0).map((_, i) => {
            const x = -1500 + i * 160;
            return <path key={'v' + i} d={`M ${960 + (x - 960) * 0.08} ${horizon} L ${x * 1.6 - 600} ${H + 300}`} stroke="#FF2BD6" strokeWidth={3} opacity={0.75} />;
          })}
          {new Array(12).fill(0).map((_, i) => {
            const t = ((i + (f * 0.04) % 1) / 12) ** 2;
            const y = horizon + t * 760;
            return <rect key={'h' + i} x={-1500} y={y} width={5200} height={2 + t * 5} fill="#FF2BD6" opacity={0.4 + t * 0.6} />;
          })}
          {/* cristaux flottants */}
          {[
            [300, 420, '#20F0FF'],
            [1650, 360, '#FFD166'],
            [1400, 520, '#FF2BD6'],
            [520, 560, '#7CFC00'],
          ].map(([x, y, c], i) => (
            <g key={i} transform={`translate(${x} ${(y as number) + Math.sin(f * 0.06 + i) * 18}) rotate(${f * 1.2 + i * 40})`}>
              <Glow cx={0} cy={0} r={80} color={c as string} o={0.5} />
              <path d="M 0 -42 L 26 0 L 0 42 L -26 0 Z" fill={c as string} />
              <path d="M 0 -42 L 26 0 L 0 0 Z" fill="#FFFFFF" opacity={0.5} />
            </g>
          ))}
        </Svg>
      </Layer>
    </>
  );
};

/* =========================================================
 * Fonds abstraits
 * ======================================================= */
/** Rayons tournants (cartes de titre, moments forts). */
export const Burst: React.FC<{c1: string; c2?: string; speed?: number; cx?: number; cy?: number; rays?: number}> = ({
  c1,
  c2,
  speed = 0.15,
  cx = W / 2,
  cy = H / 2,
  rays = 18,
}) => {
  const f = useAbsFrame();
  const id = useUid('bu');
  const c2_ = c2 ?? darken(c1, 0.25);
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <defs>
          <radialGradient id={id} cx={cx / W} cy={cy / H} r={0.75}>
            <stop offset={0} stopColor={lighten(c1, 0.25)} />
            <stop offset={1} stopColor={c2_} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#${id})`} />
        <g transform={`rotate(${f * speed} ${cx} ${cy})`} opacity={0.18}>
          {new Array(rays).fill(0).map((_, i) => (
            <path key={i} d={`M ${cx} ${cy} L ${cx + 2400} ${cy - 260} L ${cx + 2400} ${cy + 260} Z`} fill="#FFFFFF" transform={`rotate(${(i * 360) / rays} ${cx} ${cy})`} />
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Fond « papier » doux avec formes flottantes (cartes de morale). */
export const SoftBg: React.FC<{c1: string; c2: string; shapes?: string[]; seed?: string}> = ({c1, c2, shapes = ['#FFFFFF'], seed = 'soft'}) => {
  const f = useAbsFrame();
  const id = useUid('sb');
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <LinGrad id={id} stops={[[0, c1], [1, c2]]} x2={1} y2={1} />
        <rect width={W} height={H} fill={`url(#${id})`} />
        {new Array(16).fill(0).map((_, i) => {
          const x = random(`${seed}x${i}`) * W;
          const y = random(`${seed}y${i}`) * H;
          const r = 20 + random(`${seed}r${i}`) * 70;
          const dy = Math.sin(f * 0.02 + i) * 20;
          const kind = i % 3;
          const c = shapes[i % shapes.length];
          return (
            <g key={i} opacity={0.16} transform={`translate(${x} ${y + dy}) rotate(${f * 0.3 + i * 30})`}>
              {kind === 0 ? <circle r={r} fill={c} /> : kind === 1 ? <rect x={-r} y={-r} width={r * 2} height={r * 2} rx={r * 0.4} fill={c} /> : <path d={`M 0 ${-r} L ${r} ${r} L ${-r} ${r} Z`} fill={c} />}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Fond sombre avec projecteur (moments intérieurs, pensées). */
export const SpotBg: React.FC<{c?: string; spot?: string; x?: number; y?: number}> = ({c = '#141B3D', spot = '#5B6CFF', x = W / 2, y = H / 2}) => (
  <AbsoluteFill style={{background: c}}>
    <svg width={W} height={H}>
      <Glow cx={x} cy={y} r={900} color={spot} o={0.45} />
    </svg>
  </AbsoluteFill>
);
