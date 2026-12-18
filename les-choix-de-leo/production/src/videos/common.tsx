import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {Timeline, TimelineOpts, TimelineProvider, buildTimeline, segOf, useAbsFrame, useTL, wordAt} from '../timeline';
import {Shot, ShotTrack, Camera} from '../kit/stage';
import {Vignette} from '../kit/fx';
import {DIMS, LOOKS} from '../kit/Character';
import {MusicCue, SfxCue, Soundtrack} from '../kit/sound';
import {Bubble} from '../kit/ui';
import {H, W, clamp, ease, ensureFonts} from '../theme';

ensureFonts();

export type VideoDef = {
  id: string;
  opts: TimelineOpts;
  shots: (tl: Timeline) => Shot[];
  music: (tl: Timeline) => MusicCue[];
  sfx?: (tl: Timeline) => SfxCue[];
  /** Calques au-dessus de tous les plans (repère écran). */
  overlay?: (tl: Timeline) => React.ReactNode;
  /** Image conseillée pour l'affiche. */
  poster?: (tl: Timeline) => number;
};

const cache = new Map<string, Timeline>();
export const timelineOf = (def: VideoDef): Timeline => {
  if (!cache.has(def.id)) cache.set(def.id, buildTimeline(def.id, def.opts));
  return cache.get(def.id)!;
};

export const VideoShell: React.FC<{def: VideoDef}> = ({def}) => {
  const tl = timelineOf(def);
  const shots = useMemo(() => def.shots(tl), [def, tl]);
  const music = useMemo(() => def.music(tl), [def, tl]);
  const sfx = useMemo(() => (def.sfx ? def.sfx(tl) : []), [def, tl]);
  return (
    <TimelineProvider tl={tl}>
      <AbsoluteFill style={{background: '#0B0820', overflow: 'hidden'}}>
        <ShotTrack shots={shots} end={tl.duration} />
        {def.overlay ? def.overlay(tl) : null}
        <Vignette o={0.22} />
        <Soundtrack tl={tl} music={music} sfx={sfx} />
      </AbsoluteFill>
    </TimelineProvider>
  );
};

/* ---------- Raccourcis de chronologie ---------- */
export const at = (tl: Timeline) => {
  const S = (id: string, d = 0) => segOf(tl, id).start + d;
  const E = (id: string, d = 0) => segOf(tl, id).end + d;
  const Wd = (id: string, word: string, n = 0, d = 0) => wordAt(tl, id, word, n) + d;
  const We = (id: string, word: string, n = 0, d = 0) => wordAt(tl, id, word, n, 'e') + d;
  return {S, E, Wd, We};
};

/** Petite scène miniature (vignette, souvenir) : rend une scène 1920×1080 réduite. */
export const Mini: React.FC<{w: number; h: number; children: React.ReactNode; focus?: [number, number]; zoom?: number; radius?: number}> = ({
  w,
  h,
  children,
  focus = [W / 2, H / 2],
  zoom = 1,
  radius = 18,
}) => {
  const s = Math.max(w / W, h / H) * zoom;
  return (
    <div style={{position: 'relative', width: w, height: h, overflow: 'hidden', borderRadius: radius}}>
      <div
        style={{
          position: 'absolute',
          left: w / 2 - focus[0] * s,
          top: h / 2 - focus[1] * s,
          width: W,
          height: H,
          transform: `scale(${s})`,
          transformOrigin: '0 0',
        }}
      >
        <Camera drift={0.3}>{children}</Camera>
      </div>
    </div>
  );
};

/** Carte « polaroïd » qui contient une vignette. */
export const Polaroid: React.FC<{x: number; y: number; w?: number; h?: number; r?: number; k?: number; caption?: string; children: React.ReactNode}> = ({
  x,
  y,
  w = 560,
  h = 380,
  r = 0,
  k = 1,
  caption,
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x - (w + 36) / 2,
      top: y - (h + 110) / 2,
      background: '#FFFDF7',
      padding: '18px 18px 0',
      borderRadius: 10,
      boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
      transform: `rotate(${r}deg) scale(${k})`,
      opacity: Math.min(1, k * 2),
    }}
  >
    <Mini w={w} h={h} radius={4}>
      {children}
    </Mini>
    <div style={{height: 92, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Caveat", cursive', fontWeight: 700, fontSize: 54, color: '#1B1530'}}>
      {caption}
    </div>
  </div>
);

/* ---------- Placement à l'écran ---------- */
export type CamPos = {x: number; y: number; z: number};
/** Projette un point de scène (profondeur 1) à l'écran pour une caméra fixe. */
export const scr = (c: CamPos, x: number, y: number): [number, number] => [960 + (x - c.x) * c.z, 540 + (y - c.y) * c.z];
/** Haut de la tête d'un personnage (repère de scène). */
export const headTop = (id: string, y: number, s = 1): number => {
  const b = (LOOKS[id] ?? LOOKS.leo).build;
  const d = DIMS[b];
  return y + (d.headY - d.headR) * s;
};
/** Hauteur de la bouche d'un personnage (repère de scène). */
export const mouthY = (id: string, y: number, s = 1): number => {
  const b = (LOOKS[id] ?? LOOKS.leo).build;
  const d = DIMS[b];
  return y + (d.headY + d.headR * 0.42) * s;
};
/** Clés de caméra fixes autour d'une position, avec une légère poussée. */
export const camHold = (c: CamPos, from: number, to: number, push = 0.04, dx = 0, dy = 0): [number, Partial<{x: number; y: number; z: number; r: number}>][] => [
  [from, {x: c.x - dx / 2, y: c.y - dy / 2, z: c.z}],
  [to, {x: c.x + dx / 2, y: c.y + dy / 2, z: c.z * (1 + push)}],
];

/** Raccourci pour un plan : repères de chronologie + image absolue. */
export const useShot = () => {
  const tl = useTL();
  const f = useAbsFrame();
  return {...at(tl), f, tl};
};
/** Interpolation bornée (images absolues). */
export const lerp = (f: number, a: number, b: number, v0: number, v1: number, e: (t: number) => number = ease.inOut) =>
  interpolate(f, [a, b], [v0, v1], {...clamp, easing: e});

/** Bulle placée au-dessus de la tête d'un personnage (caméra fixe donnée). */
export const Say: React.FC<{
  seg: string;
  who: string;
  x: number;
  y: number;
  s?: number;
  cam: CamPos;
  side?: 'left' | 'right' | 'center';
  w?: number;
  dx?: number;
  dy?: number;
  style?: 'speech' | 'shout' | 'thought' | 'whisper';
  size?: number;
  text?: string;
  from?: number;
  to?: number;
  minY?: number;
}> = ({seg, who, x, y, s = 1, cam, side = 'right', w = 700, dx = 0, dy = 0, style, size = 48, text, from, to, minY = 250}) => {
  const [sx, sy] = scr(cam, x, headTop(who, y, s));
  return <Bubble seg={seg} x={sx + dx} y={Math.max(minY, sy - 6 + dy)} side={side} w={w} style={style} size={size} lift={56} text={text} from={from} to={to} />;
};
