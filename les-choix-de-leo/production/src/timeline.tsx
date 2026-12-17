import React, {createContext, useContext} from 'react';
import {useCurrentFrame} from 'remotion';
import manifest from './story/voice-manifest.json';
import captions from './story/captions.json';
import envelopes from './story/envelopes.json';
import {ALL_VIDEOS, CharId, Seg} from './story/story';
import {FPS} from './theme';

export type Word = {w: string; s: number; e: number}; // images absolues
export type TSeg = Seg & {
  start: number;
  end: number;
  len: number;
  words: Word[];
  env?: number[];
};
export type Timeline = {
  videoId: string;
  title: string;
  lead: number;
  tail: number;
  duration: number;
  segs: TSeg[];
  byId: Record<string, TSeg>;
};
export type TimelineOpts = {
  /** Durée du générique d'ouverture (s). */
  lead: number;
  /** Durée après le dernier segment (s). */
  tail: number;
  /** Silence supplémentaire après un segment (s). */
  extra?: Record<string, number>;
};

type ManifestEntry = {id: string; who: string; dur: number; pause: number};
const MAN = manifest as unknown as Record<string, ManifestEntry[]>;
const CAP = captions as unknown as Record<string, Record<string, [string, number, number][]>>;
const ENV = envelopes as unknown as Record<string, Record<string, number[]>>;

export const buildTimeline = (videoId: string, opts: TimelineOpts): Timeline => {
  const video = ALL_VIDEOS.find((v) => v.id === videoId);
  if (!video) throw new Error('Vidéo inconnue : ' + videoId);
  const man = MAN[videoId];
  let cursor = Math.round(opts.lead * FPS);
  const segs: TSeg[] = video.segs.map((s) => {
    const m = man.find((x) => x.id === s.id);
    if (!m) throw new Error(`Voix manquante ${videoId}/${s.id}`);
    const start = cursor;
    const len = Math.round(m.dur * FPS);
    const end = start + len;
    cursor = end + Math.round((m.pause + (opts.extra?.[s.id] ?? 0)) * FPS);
    const words = (CAP[videoId]?.[s.id] ?? []).map(([w, a, b]) => ({
      w,
      s: start + Math.round(a * FPS),
      e: start + Math.round(b * FPS),
    }));
    return {...s, start, end, len, words, env: ENV[videoId]?.[s.id]};
  });
  const last = segs[segs.length - 1];
  const duration = last.end + Math.round(opts.tail * FPS);
  const byId: Record<string, TSeg> = {};
  segs.forEach((s) => (byId[s.id] = s));
  return {videoId, title: video.title, lead: Math.round(opts.lead * FPS), tail: Math.round(opts.tail * FPS), duration, segs, byId};
};

/* ---------- Contexte ---------- */
const TLContext = createContext<Timeline | null>(null);
const OffsetContext = createContext(0);

export const TimelineProvider: React.FC<{tl: Timeline; children: React.ReactNode}> = ({tl, children}) => (
  <TLContext.Provider value={tl}>{children}</TLContext.Provider>
);
export const OffsetProvider: React.FC<{offset: number; children: React.ReactNode}> = ({offset, children}) => {
  const parent = useContext(OffsetContext);
  return <OffsetContext.Provider value={parent + offset}>{children}</OffsetContext.Provider>;
};

export const useTL = (): Timeline => {
  const tl = useContext(TLContext);
  if (!tl) throw new Error('Timeline absente');
  return tl;
};
/** Décalage absolu de la séquence courante. */
export const useOffset = () => useContext(OffsetContext);
/** Image absolue dans la vidéo, quelle que soit la séquence. */
export const useAbsFrame = () => useCurrentFrame() + useContext(OffsetContext);

/* ---------- Requêtes ---------- */
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/\u2019/g, "'")
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9']/g, '');
/** Formes comparables d'un mot : entier et sans élision (l', d', j', qu'…). */
const forms = (s: string) => {
  const n = normalize(s);
  const i = n.indexOf("'");
  return i >= 0 ? [n.replace(/'/g, ''), n.slice(i + 1)] : [n];
};

export const segOf = (tl: Timeline, id: string): TSeg => {
  const s = tl.byId[id];
  if (!s) throw new Error(`Segment ${id} absent de ${tl.videoId}`);
  return s;
};
/** Image (absolue) où un mot est prononcé dans un segment. n = n-ième occurrence. */
export const wordAt = (tl: Timeline, segId: string, word: string, n = 0, edge: 's' | 'e' = 's'): number => {
  const s = segOf(tl, segId);
  const target = normalize(word).replace(/'/g, '');
  let count = 0;
  for (const w of s.words) {
    if (forms(w.w).some((f) => f.startsWith(target))) {
      if (count === n) return edge === 's' ? w.s : w.e;
      count++;
    }
  }
  throw new Error(`Mot "${word}" (#${n}) introuvable dans ${tl.videoId}/${segId}`);
};

/** Ouverture de bouche d'un personnage à l'image absolue f (0..1). */
export const mouthAt = (tl: Timeline, who: CharId | string, f: number): number => {
  for (const s of tl.segs) {
    if (s.who !== who || s.kind === 'thought' || s.kind === 'phone') continue;
    if (f >= s.start && f < s.end + 2) {
      const env = s.env;
      if (!env) return 0;
      const i = f - s.start;
      const a = env[Math.min(env.length - 1, Math.max(0, i))] ?? 0;
      const b = env[Math.min(env.length - 1, Math.max(0, i + 1))] ?? 0;
      return Math.max(a, b * 0.6);
    }
  }
  return 0;
};

export const useMouth = (who: string): number => {
  const tl = useContext(TLContext);
  const f = useAbsFrame();
  if (!tl) return 0;
  return mouthAt(tl, who, f);
};
