import {useAbsFrame} from '../timeline';
import React from 'react';
import {AbsoluteFill, random, staticFile, Img} from 'remotion';
import {Glow} from './scenery';
import {H, W, F} from '../theme';
import {heartPath, starPath} from './Character';

/* =========================================================
 * Particules et effets (coordonnées de scène ou d'écran)
 * ======================================================= */

export const Confetti: React.FC<{start?: number; n?: number; colors?: string[]; seed?: string; dur?: number; burst?: [number, number]}> = ({
  start = 0,
  n = 120,
  colors = ['#FF5C8A', '#FFD166', '#06D6A0', '#118AB2', '#9B5DE5', '#FF8A3D'],
  seed = 'cf',
  dur = 150,
  burst,
}) => {
  const f = useAbsFrame() - start;
  if (f < 0 || f > dur + 60) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={W} height={H} style={{overflow: 'visible'}}>
        {new Array(n).fill(0).map((_, i) => {
          const r = (k: string) => random(`${seed}${k}${i}`);
          let x: number;
          let y: number;
          if (burst) {
            const a = r('a') * Math.PI * 2;
            const v = 10 + r('v') * 26;
            x = burst[0] + Math.cos(a) * v * f * 0.9;
            y = burst[1] + Math.sin(a) * v * f * 0.9 + 0.35 * f * f;
          } else {
            x = r('x') * W + Math.sin(f * 0.05 + i) * 40;
            y = -60 - r('y') * 500 + f * (5 + r('s') * 6);
          }
          const rot = f * (4 + r('r') * 10) + i * 40;
          const c = colors[i % colors.length];
          const w = 12 + r('w') * 14;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
              {i % 3 === 0 ? <circle r={w * 0.45} fill={c} /> : <rect x={-w / 2} y={-w * 0.25} width={w} height={w * 0.5} rx={2} fill={c} />}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Étincelles scintillantes autour d'un point. */
export const Sparkles: React.FC<{x: number; y: number; r?: number; n?: number; c?: string; seed?: string; start?: number}> = ({x, y, r = 160, n = 8, c = '#FFE27A', seed = 'sp', start = 0}) => {
  const f = useAbsFrame() - start;
  if (f < 0) return null;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {new Array(n).fill(0).map((_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const d = r * (0.4 + random(`${seed}d${i}`) * 0.6);
        const ph = (f * 0.08 + random(`${seed}p${i}`) * 6) % (Math.PI * 2);
        const k = Math.max(0, Math.sin(ph));
        return <path key={i} d={starPath(x + Math.cos(a) * d, y + Math.sin(a) * d, 22 * k, 6 * k, 4, 0)} fill={c} opacity={k} />;
      })}
    </svg>
  );
};

/** « Z z z » qui s'envolent. */
export const Zzz: React.FC<{x: number; y: number; c?: string; s?: number}> = ({x, y, c = '#FFFFFF', s = 1}) => {
  const f = useAbsFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 25) % 75) / 75;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: t * 90 * s,
              top: -t * 160 * s,
              fontFamily: F.title,
              fontSize: (34 + i * 14) * s,
              color: c,
              opacity: Math.sin(t * Math.PI),
              transform: `rotate(${-10 + t * 20}deg)`,
            }}
          >
            Z
          </div>
        );
      })}
    </div>
  );
};

/** Cœurs / notes / bulles qui montent. */
export const Floaters: React.FC<{x: number; y: number; kind: 'heart' | 'note' | 'bubble' | 'question' | 'steam'; c?: string; n?: number; spread?: number; s?: number; seed?: string}> = ({
  x,
  y,
  kind,
  c = '#FF5C8A',
  n = 6,
  spread = 160,
  s = 1,
  seed = 'fl',
}) => {
  const f = useAbsFrame();
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {new Array(n).fill(0).map((_, i) => {
        const period = 70 + random(`${seed}p${i}`) * 50;
        const t = ((f + random(`${seed}o${i}`) * period) % period) / period;
        const px = x + (random(`${seed}x${i}`) - 0.5) * spread + Math.sin(t * 6 + i) * 18;
        const py = y - t * 260 * s;
        const o = Math.sin(t * Math.PI);
        const k = (0.6 + random(`${seed}s${i}`) * 0.6) * s;
        return (
          <g key={i} transform={`translate(${px} ${py}) scale(${k})`} opacity={o}>
            {kind === 'heart' ? <path d={heartPath(0, 0, 18)} fill={c} /> : null}
            {kind === 'note' ? (
              <g fill={c}>
                <ellipse cx={-6} cy={14} rx={12} ry={9} />
                <rect x={4} y={-26} width={5} height={42} />
                <path d="M 9 -26 Q 24 -20 22 -6 Q 18 -14 9 -14 Z" />
              </g>
            ) : null}
            {kind === 'bubble' ? <circle r={8} fill="none" stroke={c} strokeWidth={3} /> : null}
            {kind === 'question' ? (
              <text textAnchor="middle" fontFamily={F.title} fontSize={70} fill={c}>
                ?
              </text>
            ) : null}
            {kind === 'steam' ? <path d="M 0 0 Q -14 -20 0 -40 Q 14 -60 0 -80" stroke={c} strokeWidth={10} fill="none" strokeLinecap="round" /> : null}
          </g>
        );
      })}
    </svg>
  );
};

/** Nuage de vapeur sucrée (puff). */
export const Vapor: React.FC<{x: number; y: number; start?: number; c?: string; s?: number}> = ({x, y, start = 0, c = '#FFC2E2', s = 1}) => {
  const f = useAbsFrame() - start;
  if (f < 0) return null;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {new Array(9).fill(0).map((_, i) => {
        const t = ((f + i * 11) % 100) / 100;
        const r = (30 + t * 110) * s;
        return <circle key={i} cx={x + Math.sin(i * 2 + t * 3) * 60 * t * s + i * 6} cy={y - t * 220 * s} r={r} fill={c} opacity={(1 - t) * 0.35} />;
      })}
    </svg>
  );
};

/** Vignette rouge qui bat (cœur qui s'emballe, stress). */
export const PulseVignette: React.FC<{bpm?: number; c?: string; amt?: number}> = ({bpm = 110, c = '#FF2E4D', amt = 1}) => {
  const f = useAbsFrame();
  const period = (60 / bpm) * 30;
  const ph = (f % period) / period;
  const k = ph < 0.15 ? Math.sin((ph / 0.15) * Math.PI) : 0;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, ${c} 140%)`,
        opacity: (0.35 + k * 0.45) * amt,
        pointerEvents: 'none',
      }}
    />
  );
};

/** Spirales de vertige au-dessus de la tête. */
export const Dizzy: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#FFFFFF'}) => {
  const f = useAbsFrame();
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <g transform={`translate(${x} ${y}) scale(${s}) rotate(${f * 8})`}>
        <path d="M 0 0 m -6 0 a 6 6 0 1 1 12 0 a 12 12 0 1 1 -24 0 a 18 18 0 1 1 36 0 a 24 24 0 1 1 -48 0" stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      {[0, 1, 2].map((i) => {
        const a = f * 0.12 + (i * Math.PI * 2) / 3;
        return <path key={i} d={starPath(x + Math.cos(a) * 90 * s, y + Math.sin(a) * 26 * s, 16 * s, 6 * s)} fill="#FFD166" />;
      })}
    </svg>
  );
};

/** Gouttes de sueur. */
export const Sweat: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useAbsFrame();
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {[0, 1].map((i) => {
        const t = ((f + i * 22) % 44) / 44;
        return (
          <path
            key={i}
            d={`M ${x + i * 40} ${y + t * 50} q -12 18 0 26 q 12 -8 0 -26 Z`}
            transform={`scale(${s})`}
            fill="#7FD3FF"
            opacity={1 - t}
            style={{transformOrigin: `${x}px ${y}px`}}
          />
        );
      })}
    </svg>
  );
};

/** Lignes de vitesse / surprise (rayonnantes). */
export const SpeedLines: React.FC<{cx?: number; cy?: number; c?: string; o?: number; n?: number}> = ({cx = W / 2, cy = H / 2, c = '#FFFFFF', o = 0.5, n = 40}) => {
  const f = useAbsFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={W} height={H}>
        {new Array(n).fill(0).map((_, i) => {
          const a = (i / n) * Math.PI * 2 + random(`sl${i}`) * 0.1;
          const r0 = 380 + ((f * 20 + random(`sl0${i}`) * 300) % 200);
          const r1 = r0 + 300 + random(`sl1${i}`) * 400;
          return (
            <path
              key={i}
              d={`M ${cx + Math.cos(a) * r0} ${cy + Math.sin(a) * r0} L ${cx + Math.cos(a + 0.012) * r1} ${cy + Math.sin(a + 0.012) * r1} L ${cx + Math.cos(a - 0.012) * r1} ${cy + Math.sin(a - 0.012) * r1} Z`}
              fill={c}
              opacity={o}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Lumière de scène : teinte multipliée + halos. */
export const Tint: React.FC<{c: string; o?: number; mode?: 'multiply' | 'screen' | 'overlay' | 'color'}> = ({c, o = 0.4, mode = 'multiply'}) => (
  <AbsoluteFill style={{background: c, opacity: o, mixBlendMode: mode, pointerEvents: 'none'}} />
);

export const Vignette: React.FC<{o?: number}> = ({o = 0.35}) => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(10,6,30,1) 150%)', opacity: o, pointerEvents: 'none'}} />
);

/** Grain de film (texture précalculée, en mosaïque). */
export const Grain: React.FC<{o?: number}> = ({o = 0.06}) => {
  const f = useAbsFrame();
  const k = Math.floor(f / 2);
  const ox = -((k * 137) % 512);
  const oy = -((k * 211) % 512);
  const tiles: React.ReactNode[] = [];
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++)
      tiles.push(
        <Img key={`${i}-${j}`} src={staticFile('img/grain.png')} style={{position: 'absolute', left: ox + i * 512, top: oy + j * 512, width: 512, height: 512}} />,
      );
  return <AbsoluteFill style={{opacity: o, mixBlendMode: 'overlay', pointerEvents: 'none', overflow: 'hidden'}}>{tiles}</AbsoluteFill>;
};

/** Halo plein écran (lampe, écran). */
export const ScreenGlow: React.FC<{x: number; y: number; r: number; c: string; o?: number}> = ({x, y, r, c, o = 0.5}) => (
  <AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
    <svg width={W} height={H}>
      <Glow cx={x} cy={y} r={r} color={c} o={o} />
    </svg>
  </AbsoluteFill>
);

/** Effet « glitch » (décalage RVB) appliqué à un contenu. */
export const Glitch: React.FC<{amt?: number; children: React.ReactNode}> = ({amt = 1, children}) => {
  const f = useAbsFrame();
  const on = random(`gl${Math.floor(f / 3)}`) < 0.35 * amt;
  const dx = on ? (random(`gx${f}`) - 0.5) * 30 * amt : 0;
  return (
    <AbsoluteFill>
      {on ? (
        <>
          <AbsoluteFill style={{transform: `translateX(${dx}px)`, opacity: 0.5, mixBlendMode: 'screen', filter: 'hue-rotate(90deg)'}}>{children}</AbsoluteFill>
        </>
      ) : null}
      <AbsoluteFill>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
