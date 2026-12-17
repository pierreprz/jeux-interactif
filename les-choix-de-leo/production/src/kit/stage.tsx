import React, {createContext, useContext, useId} from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {OffsetProvider, useAbsFrame} from '../timeline';
import {H, W, clamp, ease} from '../theme';

/** Identifiant unique utilisable dans url(#...). */
export const useUid = (prefix = 'u') => prefix + useId().replace(/[^a-zA-Z0-9]/g, '');

/* =========================================================
 * Caméra : un point visé (x, y) au centre de l'écran + zoom z
 * ======================================================= */
export type Cam = {x: number; y: number; z: number; r: number};
export type CamKey = [number, Partial<Cam>, ((t: number) => number)?];

const CamContext = createContext<Cam>({x: W / 2, y: H / 2, z: 1, r: 0});

export const camAt = (keys: CamKey[], f: number): Cam => {
  const base: Cam = {x: W / 2, y: H / 2, z: 1, r: 0};
  // remplit chaque clé avec la précédente
  const full: [number, Cam, ((t: number) => number) | undefined][] = [];
  let prev = base;
  for (const [t, c, e] of keys) {
    prev = {...prev, ...c};
    full.push([t, prev, e]);
  }
  if (full.length === 0) return base;
  if (f <= full[0][0]) return full[0][1];
  for (let i = 0; i < full.length - 1; i++) {
    const [t0, c0] = full[i];
    const [t1, c1, e1] = full[i + 1];
    if (f >= t0 && f <= t1) {
      const p = (e1 ?? ease.inOut)((f - t0) / Math.max(1, t1 - t0));
      return {
        x: c0.x + (c1.x - c0.x) * p,
        y: c0.y + (c1.y - c0.y) * p,
        z: c0.z * Math.pow(c1.z / c0.z, p),
        r: c0.r + (c1.r - c0.r) * p,
      };
    }
  }
  return full[full.length - 1][1];
};

export const Camera: React.FC<{
  keys?: CamKey[];
  /** Amplitude de tremblement (px) — nombre ou fonction de l'image locale. */
  shake?: number | ((f: number) => number);
  /** Léger mouvement permanent (« caméra à l'épaule »). */
  drift?: number;
  children: React.ReactNode;
}> = ({keys = [], shake = 0, drift = 1, children}) => {
  // images absolues : les clés se synchronisent sur la narration
  const f = useAbsFrame();
  const c = camAt(keys, f);
  const amp = typeof shake === 'function' ? shake(f) : shake;
  const dx = noise2D('cx', f * 0.02, 0) * 6 * drift + noise2D('sx', f * 0.6, 0) * amp;
  const dy = noise2D('cy', 0, f * 0.02) * 4 * drift + noise2D('sy', 0, f * 0.6) * amp;
  const dr = noise2D('cr', f * 0.015, 3) * 0.15 * drift + noise2D('sr', f * 0.5, 1) * amp * 0.02;
  return (
    <CamContext.Provider value={{x: c.x + dx, y: c.y + dy, z: c.z, r: c.r + dr}}>
      <AbsoluteFill style={{overflow: 'hidden'}}>{children}</AbsoluteFill>
    </CamContext.Provider>
  );
};

export const useCam = () => useContext(CamContext);

/** Plan à une profondeur donnée (1 = plan des personnages, <1 = lointain). */
export const Layer: React.FC<{depth?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  depth = 1,
  children,
  style,
}) => {
  const c = useCam();
  const z = 1 + (c.z - 1) * depth;
  const x = W / 2 + (c.x - W / 2) * depth;
  const y = H / 2 + (c.y - H / 2) * depth;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: W,
        height: H,
        transformOrigin: '0 0',
        transform: `translate(${W / 2}px, ${H / 2}px) rotate(${c.r * depth}deg) scale(${z}) translate(${-x}px, ${-y}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Calque SVG plein cadre dans le repère de la scène (déborde). */
export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg
    width={W}
    height={H}
    viewBox={`0 0 ${W} ${H}`}
    style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}
  >
    {children}
  </svg>
);

/** Positionne un élément HTML dans le repère de la scène. */
export const At: React.FC<{
  x: number;
  y: number;
  s?: number;
  r?: number;
  o?: number;
  children: React.ReactNode;
  z?: number;
  origin?: string;
}> = ({x, y, s = 1, r = 0, o = 1, z, children, origin = '0 0'}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `rotate(${r}deg) scale(${s})`,
      transformOrigin: origin,
      opacity: o,
      zIndex: z,
    }}
  >
    {children}
  </div>
);

/* =========================================================
 * Plans et transitions
 * ======================================================= */
export type Trans =
  | {type: 'cut'}
  | {type: 'fade'; d?: number}
  | {type: 'push'; dir?: 'left' | 'right' | 'up' | 'down'; d?: number}
  | {type: 'whip'; dir?: 'left' | 'right'; d?: number}
  | {type: 'iris'; x?: number; y?: number; d?: number}
  | {type: 'wipe'; color: string; color2?: string; d?: number; dir?: 'left' | 'right'}
  | {type: 'zoom'; d?: number}
  | {type: 'flash'; d?: number; color?: string}
  | {type: 'circle'; color: string; d?: number; x?: number; y?: number};

export const transLen = (t?: Trans): number => {
  if (!t || t.type === 'cut') return 0;
  const def: Record<string, number> = {fade: 14, push: 18, whip: 14, iris: 22, wipe: 24, zoom: 16, flash: 10, circle: 26};
  return t.d ?? def[t.type] ?? 16;
};

export type Shot = {from: number; render: () => React.ReactNode; enter?: Trans; name?: string};

const presentIn = (t: Trans | undefined, p: number, content: React.ReactNode): React.ReactNode => {
  if (!t || t.type === 'cut' || p >= 1) return content;
  switch (t.type) {
    case 'fade':
      return <AbsoluteFill style={{opacity: ease.soft(p)}}>{content}</AbsoluteFill>;
    case 'push': {
      const e = ease.inOut(p);
      const dir = t.dir ?? 'left';
      const dx = dir === 'left' ? (1 - e) * W : dir === 'right' ? -(1 - e) * W : 0;
      const dy = dir === 'up' ? (1 - e) * H : dir === 'down' ? -(1 - e) * H : 0;
      return <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px)`}}>{content}</AbsoluteFill>;
    }
    case 'whip': {
      const e = Easing4(p);
      const s = t.dir === 'right' ? -1 : 1;
      return (
        <AbsoluteFill style={{transform: `translateX(${s * (1 - e) * W}px)`}}>
          {content}
          <WhipLines p={p} />
        </AbsoluteFill>
      );
    }
    case 'iris': {
      const e = ease.inOut(p);
      const r = e * 1400;
      return (
        <AbsoluteFill style={{clipPath: `circle(${r}px at ${t.x ?? W / 2}px ${t.y ?? H / 2}px)`}}>{content}</AbsoluteFill>
      );
    }
    case 'zoom': {
      const e = ease.out(p);
      return (
        <AbsoluteFill style={{opacity: Math.min(1, p * 2), transform: `scale(${1.25 - 0.25 * e})`}}>{content}</AbsoluteFill>
      );
    }
    case 'flash':
      return (
        <AbsoluteFill>
          {p > 0.5 ? content : null}
          <AbsoluteFill style={{background: t.color ?? '#fff', opacity: 1 - Math.abs(p - 0.5) * 2}} />
        </AbsoluteFill>
      );
    case 'wipe': {
      // un panneau coloré traverse l'écran ; le plan change quand il couvre tout
      const dir = t.dir === 'right' ? -1 : 1;
      const e = ease.inOut(p);
      const x = interpolate(e, [0, 1], [W * 1.15, -W * 1.15]) * dir;
      return (
        <AbsoluteFill>
          {p > 0.5 ? content : null}
          <AbsoluteFill style={{transform: `translateX(${x}px) skewX(-12deg)`}}>
            <div style={{position: 'absolute', left: -160, top: -50, width: W + 320, height: H + 100, background: t.color}} />
            <div
              style={{
                position: 'absolute',
                left: dir > 0 ? -220 : W + 100,
                top: -50,
                width: 120,
                height: H + 100,
                background: t.color2 ?? '#ffffff',
                opacity: 0.9,
              }}
            />
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }
    case 'circle': {
      // disque coloré qui grossit puis s'ouvre sur le nouveau plan
      const cx = t.x ?? W / 2;
      const cy = t.y ?? H / 2;
      const grow = interpolate(p, [0, 0.5], [0, 1250], {...clamp, easing: ease.in});
      const hole = interpolate(p, [0.5, 1], [0, 1250], {...clamp, easing: ease.out});
      return (
        <AbsoluteFill>
          {p > 0.5 ? content : null}
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs>
              <mask id="circlemask">
                <rect width={W} height={H} fill="white" />
                <circle cx={cx} cy={cy} r={hole} fill="black" />
              </mask>
            </defs>
            <circle cx={cx} cy={cy} r={grow} fill={t.color} mask="url(#circlemask)" />
          </svg>
        </AbsoluteFill>
      );
    }
    default:
      return content;
  }
};

const presentOut = (t: Trans | undefined, p: number, content: React.ReactNode): React.ReactNode => {
  if (!t || t.type === 'cut' || p <= 0) return content;
  switch (t.type) {
    case 'push': {
      const e = ease.inOut(p);
      const dir = t.dir ?? 'left';
      const dx = dir === 'left' ? -e * W : dir === 'right' ? e * W : 0;
      const dy = dir === 'up' ? -e * H : dir === 'down' ? e * H : 0;
      return <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px)`}}>{content}</AbsoluteFill>;
    }
    case 'whip': {
      const e = Easing4(p);
      const s = t.dir === 'right' ? -1 : 1;
      return <AbsoluteFill style={{transform: `translateX(${-s * e * W}px)`}}>{content}</AbsoluteFill>;
    }
    case 'zoom': {
      const e = ease.in(p);
      return <AbsoluteFill style={{transform: `scale(${1 + e * 0.6})`}}>{content}</AbsoluteFill>;
    }
    case 'wipe':
    case 'circle':
    case 'flash':
      return p > 0.5 ? null : content;
    default:
      return content;
  }
};

const Easing4 = (p: number) => (p < 0.5 ? 8 * p * p * p * p : 1 - Math.pow(-2 * p + 2, 4) / 2);

const WhipLines: React.FC<{p: number}> = ({p}) => {
  const o = 1 - Math.abs(p - 0.5) * 2;
  return (
    <AbsoluteFill style={{opacity: o * 0.8}}>
      <svg width={W} height={H}>
        {new Array(26).fill(0).map((_, i) => {
          const y = (i * 97) % H;
          const len = 300 + ((i * 131) % 600);
          const x = (i * 211) % W;
          return <rect key={i} x={x} y={y} width={len} height={3 + (i % 3) * 2} rx={3} fill="#fff" opacity={0.5} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Piste de plans : chaque plan commence à `from` (image absolue) et dure jusqu'au suivant. */
export const ShotTrack: React.FC<{shots: Shot[]; end: number}> = ({shots, end}) => {
  return (
    <>
      {shots.map((shot, i) => {
        const inLen = transLen(shot.enter);
        const next = shots[i + 1];
        const outLen = next ? transLen(next.enter) : 0;
        const a = Math.max(0, shot.from - Math.floor(inLen / 2));
        const b = next ? next.from + Math.ceil(outLen / 2) : end;
        return (
          <Sequence key={i} from={a} durationInFrames={Math.max(1, b - a)} name={shot.name ?? `Plan ${i + 1}`}>
            <ShotWrap
              offset={a}
              inLen={i === 0 && shot.from === 0 ? 0 : inLen}
              outLen={outLen}
              total={b - a}
              enter={shot.enter}
              exit={next?.enter}
            >
              {shot.render()}
            </ShotWrap>
          </Sequence>
        );
      })}
    </>
  );
};

const ShotWrap: React.FC<{
  offset: number;
  inLen: number;
  outLen: number;
  total: number;
  enter?: Trans;
  exit?: Trans;
  children: React.ReactNode;
}> = ({offset, inLen, outLen, total, enter, exit, children}) => {
  const f = useCurrentFrame();
  const pin = inLen > 0 ? Math.min(1, f / inLen) : 1;
  const pout = outLen > 0 ? Math.max(0, (f - (total - outLen)) / outLen) : 0;
  let node: React.ReactNode = <OffsetProvider offset={offset}>{children}</OffsetProvider>;
  node = presentOut(exit, pout, node);
  node = presentIn(enter, pin, node);
  return <AbsoluteFill>{node}</AbsoluteFill>;
};

/** Sous-séquence qui garde la synchronisation des images absolues. */
export const Seq: React.FC<{from: number; dur?: number; children: React.ReactNode; name?: string}> = ({
  from,
  dur,
  children,
  name,
}) => (
  <Sequence from={from} durationInFrames={dur} name={name} layout="none">
    <OffsetProvider offset={from}>{children}</OffsetProvider>
  </Sequence>
);

/* =========================================================
 * Outils d'animation
 * ======================================================= */
/** Progression 0→1 entre deux images. */
export const prog = (f: number, a: number, b: number, e: (t: number) => number = ease.inOut) =>
  e(Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a))));

/** Valeur par paliers avec fondu entre les paliers. */
export const steps = <T extends number>(f: number, keys: [number, T][], blend = 8): number => {
  if (keys.length === 0) return 0;
  let v = keys[0][1] as number;
  for (let i = 1; i < keys.length; i++) {
    const [t, val] = keys[i];
    const p = Math.min(1, Math.max(0, (f - t) / blend));
    v = v + ((val as number) - v) * ease.inOut(p);
  }
  return v;
};

/** Apparition « pop » élastique (0 → 1 avec léger dépassement). */
export const pop = (f: number, at: number, dur = 14) => {
  const t = (f - at) / dur;
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return ease.back(t);
};

export const wobble = (f: number, speed = 0.1, amp = 1, seed = 0) => Math.sin(f * speed + seed) * amp;
