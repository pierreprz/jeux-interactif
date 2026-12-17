import {Easing} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const W = 1920;
export const H = 1080;
export const FPS = 30;

/* ---------- Polices ---------- */
const fonts: [string, string, string][] = [
  ['Luckiest Guy', 'luckiest-guy-latin-400-normal.woff2', '400'],
  ['Fredoka', 'fredoka-latin-400-normal.woff2', '400'],
  ['Fredoka', 'fredoka-latin-500-normal.woff2', '500'],
  ['Fredoka', 'fredoka-latin-600-normal.woff2', '600'],
  ['Fredoka', 'fredoka-latin-700-normal.woff2', '700'],
  ['Nunito', 'nunito-latin-700-normal.woff2', '700'],
  ['Nunito', 'nunito-latin-800-normal.woff2', '800'],
  ['Nunito', 'nunito-latin-900-normal.woff2', '900'],
  ['Caveat', 'caveat-latin-700-normal.woff2', '700'],
];
let fontsStarted = false;
export const ensureFonts = () => {
  if (fontsStarted || typeof document === 'undefined') return;
  fontsStarted = true;
  for (const [family, file, weight] of fonts) {
    loadFont({family, url: staticFile(`fonts/${file}`), weight});
  }
};

export const F = {
  title: '"Luckiest Guy", "Fredoka", sans-serif',
  round: '"Fredoka", "Nunito", sans-serif',
  body: '"Nunito", "Fredoka", sans-serif',
  hand: '"Caveat", "Fredoka", cursive',
};

/* ---------- Couleurs ---------- */
export const C = {
  ink: '#1B1530',
  inkSoft: '#3A3355',
  paper: '#FFF8EC',
  white: '#FFFFFF',
  A: '#FF5E5B',
  B: '#00B4D8',
  C: '#8E5CF7',
  sun: '#FFD45C',
  pink: '#FF5C8A',
  mint: '#3DDC97',
  sky: '#7FD3FF',
  night: '#141B3D',
  volt: '#C6FF00',
};

export const CHOICE_COLORS: Record<'A' | 'B' | 'C', string> = {A: C.A, B: C.B, C: C.C};

/* ---------- Mouvements ---------- */
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  soft: Easing.bezier(0.45, 0, 0.55, 1),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Mélange deux couleurs hexadécimales. */
export const mix = (a: string, b: string, t: number): string => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ra = (pa >> 16) & 255,
    ga = (pa >> 8) & 255,
    ba = pa & 255;
  const rb = (pb >> 16) & 255,
    gb = (pb >> 8) & 255,
    bb = pb & 255;
  const r = Math.round(ra + (rb - ra) * t);
  const g = Math.round(ga + (gb - ga) * t);
  const bl = Math.round(ba + (bb - ba) * t);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
};
export const darken = (c: string, t: number) => mix(c, '#000000', t);
export const lighten = (c: string, t: number) => mix(c, '#FFFFFF', t);
export const alpha = (c: string, a: number) => {
  const p = parseInt(c.slice(1), 16);
  return `rgba(${(p >> 16) & 255},${(p >> 8) & 255},${p & 255},${a})`;
};
