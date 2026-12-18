import React from 'react';
import {random} from 'remotion';
import {useAbsFrame, useMouth} from '../timeline';
import {darken, lighten, mix} from '../theme';
import {useUid} from './stage';

/* =========================================================
 * Apparence des personnages
 * ======================================================= */
type Build = 'child' | 'kid' | 'teen' | 'adult' | 'elder' | 'big';
type HairStyle =
  | 'messy'
  | 'puff'
  | 'curly'
  | 'long'
  | 'cap'
  | 'fade'
  | 'shaggy'
  | 'bun'
  | 'short'
  | 'bald'
  | 'fringe'
  | 'pigtails'
  | 'wrap'
  | 'bob'
  | 'ponytail';
type TopStyle = 'hoodie' | 'tee' | 'sweater' | 'cardigan' | 'coat' | 'dress' | 'jacket' | 'tracksuit';
type Extra =
  | 'headband'
  | 'crown'
  | 'stethoscope'
  | 'pearls'
  | 'bows'
  | 'headset'
  | 'scarf'
  | 'santa'
  | 'freckles'
  | 'glasses'
  | 'stubble'
  | 'mustache'
  | 'partyhat'
  | 'blanket';

export type Look = {
  build: Build;
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  top: string;
  top2?: string;
  topStyle: TopStyle;
  pattern?: 'stripes' | 'snow' | 'ball' | 'star' | 'heart' | 'bolt' | 'none';
  bottom: string;
  shoes: string;
  accent?: string;
  extras?: Extra[];
};

export const LOOKS: Record<string, Look> = {
  leo: {
    build: 'kid',
    skin: '#F5C9A3',
    hair: '#6B3E26',
    hairStyle: 'messy',
    top: '#FFC233',
    top2: '#FF8A3D',
    topStyle: 'hoodie',
    pattern: 'ball',
    bottom: '#2C3E73',
    shoes: '#FF5A4F',
    extras: ['freckles'],
  },
  ines: {
    build: 'kid',
    skin: '#9A6440',
    hair: '#24160F',
    hairStyle: 'puff',
    top: '#2EC4B6',
    top2: '#FFFFFF',
    topStyle: 'jacket',
    bottom: '#6C4AB6',
    shoes: '#FFFFFF',
    accent: '#FF6F59',
    extras: ['headband'],
  },
  sami: {
    build: 'kid',
    skin: '#C98E5E',
    hair: '#1E1410',
    hairStyle: 'curly',
    top: '#E63946',
    top2: '#FFFFFF',
    topStyle: 'tracksuit',
    bottom: '#3A3F4A',
    shoes: '#3A86FF',
  },
  jade: {
    build: 'kid',
    skin: '#FAD7C0',
    hair: '#C2491D',
    hairStyle: 'long',
    top: '#FF7EB6',
    top2: '#FFD6E8',
    topStyle: 'dress',
    pattern: 'star',
    bottom: '#FF7EB6',
    shoes: '#7A2E5A',
    extras: ['crown', 'freckles'],
  },
  hugo: {
    build: 'teen',
    skin: '#EFC3A0',
    hair: '#E3B04B',
    hairStyle: 'cap',
    top: '#2B2D42',
    top2: '#EF476F',
    topStyle: 'hoodie',
    pattern: 'bolt',
    bottom: '#4A6FA5',
    shoes: '#F1F1F1',
    accent: '#1D3557',
  },
  yanis: {
    build: 'teen',
    skin: '#7A4A2E',
    hair: '#120C0A',
    hairStyle: 'fade',
    top: '#2A9D8F',
    top2: '#E9C46A',
    topStyle: 'jacket',
    bottom: '#22223B',
    shoes: '#FFFFFF',
  },
  theo: {
    build: 'teen',
    skin: '#F4D3B5',
    hair: '#8B5A2B',
    hairStyle: 'shaggy',
    top: '#8D99AE',
    top2: '#5C677D',
    topStyle: 'hoodie',
    bottom: '#3D405B',
    shoes: '#C9CED6',
    extras: ['freckles'],
  },
  maman: {
    build: 'adult',
    skin: '#F5C9A3',
    hair: '#5A3420',
    hairStyle: 'bun',
    top: '#E76F51',
    top2: '#FFF1D6',
    topStyle: 'cardigan',
    bottom: '#264653',
    shoes: '#5A3420',
  },
  papa: {
    build: 'adult',
    skin: '#EBB894',
    hair: '#3B2A20',
    hairStyle: 'short',
    top: '#457B9D',
    top2: '#A8DADC',
    topStyle: 'sweater',
    bottom: '#6D6875',
    shoes: '#3B2A20',
    extras: ['glasses', 'stubble'],
  },
  mamie: {
    build: 'elder',
    skin: '#F1CBB0',
    hair: '#DCDCE6',
    hairStyle: 'bun',
    top: '#9B5DE5',
    top2: '#F7E9FF',
    topStyle: 'cardigan',
    bottom: '#5E548E',
    shoes: '#4A3F6B',
    extras: ['glasses', 'pearls'],
  },
  fred: {
    build: 'big',
    skin: '#F0B59A',
    hair: '#6B4226',
    hairStyle: 'bald',
    top: '#C1121F',
    top2: '#FFFFFF',
    topStyle: 'sweater',
    pattern: 'snow',
    bottom: '#3C3C3C',
    shoes: '#2B2B2B',
    accent: '#1B7F5A',
    extras: ['mustache'],
  },
  lucas: {
    build: 'teen',
    skin: '#EAC1A3',
    hair: '#2E1F18',
    hairStyle: 'fringe',
    top: '#1B7F5A',
    top2: '#FFFFFF',
    topStyle: 'sweater',
    pattern: 'snow',
    bottom: '#33415C',
    shoes: '#2B2B2B',
    accent: '#C1121F',
  },
  lily: {
    build: 'child',
    skin: '#FBD9C2',
    hair: '#F6C453',
    hairStyle: 'pigtails',
    top: '#E63946',
    top2: '#FFFFFF',
    topStyle: 'dress',
    bottom: '#E63946',
    shoes: '#2B2B2B',
    accent: '#E63946',
    extras: ['bows'],
  },
  diallo: {
    build: 'adult',
    skin: '#5C3A24',
    hair: '#1A1110',
    hairStyle: 'wrap',
    top: '#F8F9FA',
    top2: '#2A9D8F',
    topStyle: 'coat',
    bottom: '#2A9D8F',
    shoes: '#FFFFFF',
    accent: '#F4A261',
    extras: ['stethoscope'],
  },
  prof: {
    build: 'adult',
    skin: '#D9A07A',
    hair: '#2B2B2B',
    hairStyle: 'short',
    top: '#6A994E',
    top2: '#F2E8CF',
    topStyle: 'cardigan',
    bottom: '#3D405B',
    shoes: '#2B2B2B',
    extras: ['glasses'],
  },
  kid1: {
    build: 'kid',
    skin: '#E8B48A',
    hair: '#2B1A10',
    hairStyle: 'ponytail',
    top: '#7B2CBF',
    topStyle: 'tee',
    pattern: 'heart',
    bottom: '#1D3557',
    shoes: '#FFB703',
  },
  kid2: {
    build: 'kid',
    skin: '#6F4428',
    hair: '#0F0A08',
    hairStyle: 'fade',
    top: '#06D6A0',
    topStyle: 'tee',
    pattern: 'stripes',
    bottom: '#264653',
    shoes: '#EF476F',
  },
  kid3: {
    build: 'kid',
    skin: '#FCE0C8',
    hair: '#E9C46A',
    hairStyle: 'bob',
    top: '#118AB2',
    topStyle: 'hoodie',
    pattern: 'star',
    bottom: '#3A3F4A',
    shoes: '#FFFFFF',
  },
  kid4: {
    build: 'kid',
    skin: '#B9784C',
    hair: '#3B2416',
    hairStyle: 'curly',
    top: '#FF9F1C',
    topStyle: 'tee',
    pattern: 'bolt',
    bottom: '#5E548E',
    shoes: '#2EC4B6',
  },
};

/* =========================================================
 * Morphologie
 * ======================================================= */
type Dim = {
  headR: number;
  headY: number;
  sh: number; // demi-largeur épaules
  hip: number; // demi-largeur hanches
  torsoTop: number;
  torsoBot: number;
  legW: number;
  arm1: number;
  arm2: number;
  armW: number;
  hand: number;
  eye: number; // taille des yeux (relative)
  face: number; // allongement du visage
};

export const DIMS: Record<Build, Dim> = {
  child: {headR: 98, headY: -352, sh: 46, hip: 40, torsoTop: -252, torsoBot: -128, legW: 30, arm1: 64, arm2: 60, armW: 26, hand: 17, eye: 1.08, face: 0.96},
  kid: {headR: 112, headY: -458, sh: 62, hip: 52, torsoTop: -338, torsoBot: -172, legW: 38, arm1: 92, arm2: 86, armW: 32, hand: 21, eye: 1, face: 0.97},
  teen: {headR: 102, headY: -628, sh: 80, hip: 60, torsoTop: -520, torsoBot: -292, legW: 44, arm1: 128, arm2: 118, armW: 36, hand: 23, eye: 0.84, face: 1.05},
  adult: {headR: 100, headY: -684, sh: 84, hip: 64, torsoTop: -576, torsoBot: -322, legW: 46, arm1: 138, arm2: 128, armW: 38, hand: 24, eye: 0.78, face: 1.08},
  elder: {headR: 100, headY: -628, sh: 78, hip: 66, torsoTop: -522, torsoBot: -296, legW: 44, arm1: 126, arm2: 116, armW: 36, hand: 23, eye: 0.74, face: 1.05},
  big: {headR: 108, headY: -716, sh: 98, hip: 82, torsoTop: -600, torsoBot: -322, legW: 52, arm1: 140, arm2: 130, armW: 42, hand: 27, eye: 0.76, face: 1.08},
};

/* =========================================================
 * Expressions
 * ======================================================= */
export type Expr = {
  browY: number;
  browA: number;
  eyeOpen: number;
  eyeSmile: number;
  mouthCurve: number;
  mouthOpen: number;
  mouthW: number;
  teeth: number;
  blush: number;
  bags: number;
  skew: number;
};
const N: Expr = {browY: 0, browA: 0, eyeOpen: 1, eyeSmile: 0, mouthCurve: 0.35, mouthOpen: 0, mouthW: 1, teeth: 0, blush: 0.25, bags: 0, skew: 0};
export const EXPR = {
  neutral: N,
  smile: {...N, mouthCurve: 0.95, eyeSmile: 0.3, browY: -0.15, blush: 0.4},
  happy: {...N, mouthCurve: 1, mouthOpen: 0.45, eyeSmile: 0.55, browY: -0.35, blush: 0.5},
  laugh: {...N, mouthCurve: 1, mouthOpen: 0.95, eyeSmile: 1, eyeOpen: 0.9, browY: -0.55, blush: 0.6, mouthW: 1.1},
  worried: {...N, browA: -0.9, browY: -0.25, mouthCurve: -0.45, mouthW: 0.7, eyeOpen: 1.05},
  sad: {...N, browA: -1, browY: 0.05, eyeOpen: 0.72, mouthCurve: -0.85, mouthW: 0.8, blush: 0.15},
  angry: {...N, browA: 1, browY: 0.5, eyeOpen: 0.8, mouthCurve: -0.65, mouthW: 0.9, blush: 0.35},
  surprised: {...N, browY: -1, eyeOpen: 1.28, mouthCurve: 0, mouthOpen: 0.6, mouthW: 0.55},
  scared: {...N, browA: -0.8, browY: -0.8, eyeOpen: 1.25, mouthCurve: -0.5, mouthOpen: 0.32, mouthW: 0.85, teeth: 0.7},
  embarrassed: {...N, browA: -0.6, eyeOpen: 0.85, mouthCurve: 0.15, mouthW: 0.6, blush: 1},
  determined: {...N, browA: 0.55, browY: 0.15, eyeOpen: 0.95, mouthCurve: 0.4, mouthW: 0.9},
  smirk: {...N, browA: 0.25, browY: -0.2, eyeOpen: 0.82, mouthCurve: 0.85, mouthW: 0.85, skew: 0.6},
  sick: {...N, browA: -0.65, eyeOpen: 0.55, mouthCurve: -0.6, mouthOpen: 0.18, mouthW: 0.75, teeth: 0.8, blush: 0},
  tired: {...N, eyeOpen: 0.42, browA: -0.3, browY: 0.1, mouthCurve: -0.25, mouthW: 0.7, bags: 1, blush: 0},
  grimace: {...N, eyeOpen: 0.3, eyeSmile: 0.6, browA: 0.7, browY: 0.45, mouthCurve: -0.75, mouthOpen: 0.22, mouthW: 1.2, teeth: 1, blush: 0.2},
  proud: {...N, mouthCurve: 1, eyeSmile: 0.65, eyeOpen: 0.75, browY: -0.35, blush: 0.55},
  mocking: {...N, mouthCurve: 1, mouthOpen: 0.85, eyeSmile: 0.8, eyeOpen: 0.85, browA: 0.45, browY: -0.1, blush: 0.3, mouthW: 1.1},
  thinking: {...N, browA: -0.35, browY: -0.35, mouthCurve: -0.1, mouthW: 0.55, skew: -0.5},
  sleep: {...N, eyeOpen: 0, mouthCurve: 0.25, mouthOpen: 0.12, mouthW: 0.5, blush: 0.35},
  annoyed: {...N, browA: 0.65, browY: 0.25, eyeOpen: 0.6, mouthCurve: -0.5, mouthW: 0.7},
  caring: {...N, browA: -0.5, browY: -0.1, mouthCurve: 0.6, eyeOpen: 0.95, blush: 0.45},
  shock: {...N, browY: -1, eyeOpen: 1.35, mouthCurve: -0.3, mouthOpen: 0.85, mouthW: 0.7, teeth: 0.4},
  wideAwake: {...N, browY: -0.9, eyeOpen: 1.38, mouthCurve: -0.2, mouthW: 0.55, bags: 1, blush: 0},
  dizzy: {...N, browA: -0.4, eyeOpen: 0.7, mouthCurve: -0.3, mouthOpen: 0.2, mouthW: 0.9, blush: 0.9, skew: 0.4},
} satisfies Record<string, Expr>;
export type ExprName = keyof typeof EXPR;

const lerpExpr = (a: Expr, b: Expr, t: number): Expr => {
  const o = {} as Expr;
  (Object.keys(a) as (keyof Expr)[]).forEach((k) => (o[k] = a[k] + (b[k] - a[k]) * t));
  return o;
};
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Expression qui évolue selon des clés [image locale, nom]. */
export const exprKeys = (f: number, keys: [number, ExprName | Expr][], blend = 7): Expr => {
  const get = (e: ExprName | Expr) => (typeof e === 'string' ? EXPR[e] : e);
  let cur = get(keys[0][1]);
  for (let i = 1; i < keys.length; i++) {
    const t = Math.min(1, Math.max(0, (f - keys[i][0]) / blend));
    if (t > 0) cur = lerpExpr(cur, get(keys[i][1]), smooth(t));
  }
  return cur;
};

/* =========================================================
 * Poses des bras (angles absolus en degrés, 0 = vers le bas,
 * positif = vers l'extérieur / le haut)
 * ======================================================= */
export type Arm = [number, number];
export type Pose = {R: Arm; L: Arm};
export const POSE = {
  idle: {R: [9, 4], L: [9, 4]},
  relaxed: {R: [14, 18], L: [12, 6]},
  wave: {R: [128, 168], L: [9, 4]},
  point: {R: [82, 88], L: [9, 4]},
  hips: {R: [42, -38], L: [42, -38]},
  crossed: {R: [22, -96], L: [22, -96]},
  shrug: {R: [48, 118], L: [48, 118]},
  hold: {R: [12, -118], L: [9, 4]},
  holdBoth: {R: [12, -118], L: [12, -118]},
  give: {R: [64, 72], L: [9, 4]},
  toast: {R: [70, 150], L: [9, 4]},
  cheer: {R: [148, 172], L: [148, 172]},
  clap: {R: [16, -112], L: [16, -112]},
  scared: {R: [100, 152], L: [100, 152]},
  heart: {R: [12, -140], L: [9, 4]},
  stop: {R: [70, 115], L: [9, 4]},
  highfive: {R: [150, 178], L: [9, 4]},
  reach: {R: [78, 82], L: [9, 4]},
  thumbs: {R: [30, -60], L: [9, 4]},
  phone: {R: [16, -132], L: [16, -132]},
  dance1: {R: [130, 170], L: [40, -20]},
  dance2: {R: [40, -20], L: [130, 170]},
  sitIdle: {R: [18, -40], L: [18, -40]},
  belly: {R: [20, -70], L: [20, -70]},
  run1: {R: [40, 110], L: [-30, 40]},
  run2: {R: [-30, 40], L: [40, 110]},
  head: {R: [120, 200], L: [9, 4]},
} satisfies Record<string, Pose>;
export type PoseName = keyof typeof POSE;

export const poseKeys = (f: number, keys: [number, PoseName | Pose][], blend = 8): Pose => {
  const get = (p: PoseName | Pose): Pose => (typeof p === 'string' ? POSE[p] : p);
  let cur = get(keys[0][1]);
  for (let i = 1; i < keys.length; i++) {
    const t = Math.min(1, Math.max(0, (f - keys[i][0]) / blend));
    if (t > 0) {
      const n = get(keys[i][1]);
      const k = smooth(t);
      cur = {
        R: [cur.R[0] + (n.R[0] - cur.R[0]) * k, cur.R[1] + (n.R[1] - cur.R[1]) * k],
        L: [cur.L[0] + (n.L[0] - cur.L[0]) * k, cur.L[1] + (n.L[1] - cur.L[1]) * k],
      };
    }
  }
  return cur;
};

export type HandShape = 'open' | 'fist' | 'point' | 'thumb' | 'palm';

/* =========================================================
 * Géométrie utilitaire
 * ======================================================= */
const rad = (d: number) => (d * Math.PI) / 180;
const dir = (deg: number, side: 1 | -1): [number, number] => [Math.sin(rad(deg)) * side, Math.cos(rad(deg))];

/** Ovale « squircle » centré. */
const blob = (rx: number, ry: number, k = 0.62, cx = 0, cy = 0) => {
  const ox = rx * k;
  const oy = ry * k;
  return `M ${cx} ${cy - ry} C ${cx + ox} ${cy - ry} ${cx + rx} ${cy - oy} ${cx + rx} ${cy} C ${cx + rx} ${cy + oy} ${cx + ox} ${cy + ry} ${cx} ${cy + ry} C ${cx - ox} ${cy + ry} ${cx - rx} ${cy + oy} ${cx - rx} ${cy} C ${cx - rx} ${cy - oy} ${cx - ox} ${cy - ry} ${cx} ${cy - ry} Z`;
};

/** Tête : plus large aux joues qu'au sommet. */
const headPath = (r: number, face: number) => {
  const ry = r * 0.96 * face;
  const top = -ry;
  const bot = ry * 0.98;
  return `M 0 ${top} C ${r * 0.62} ${top} ${r * 1.0} ${top + ry * 0.38} ${r * 1.0} ${-ry * 0.02} C ${r * 1.0} ${bot * 0.55} ${r * 0.66} ${bot} 0 ${bot} C ${-r * 0.66} ${bot} ${-r * 1.0} ${bot * 0.55} ${-r * 1.0} ${-ry * 0.02} C ${-r * 1.0} ${top + ry * 0.38} ${-r * 0.62} ${top} 0 ${top} Z`;
};

/* =========================================================
 * Le personnage
 * ======================================================= */
export type CharacterProps = {
  id: keyof typeof LOOKS | string;
  /** Position des pieds dans la scène. */
  x: number;
  y: number;
  s?: number;
  /** 1 = regarde vers la droite de l'écran, -1 = vers la gauche. */
  face?: 1 | -1;
  /** Rotation de la tête (-1..1) : décale les traits du visage. */
  turn?: number;
  expr?: ExprName | Expr;
  pose?: PoseName | Pose;
  hands?: {R?: HandShape; L?: HandShape};
  look?: [number, number];
  /** Ouverture de bouche imposée (sinon : synchronisée sur la voix du personnage). */
  talk?: number;
  /** Identifiant de voix (par défaut = id). */
  voice?: string;
  tilt?: number;
  lean?: number;
  bob?: number;
  walk?: number;
  sit?: boolean;
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  /** Teinte appliquée à la peau (ex. vert : malade). */
  skinTint?: string;
  skinTintAmt?: number;
  blush?: number;
  extras?: Extra[];
  noExtras?: Extra[];
  hideLegs?: boolean;
  shadow?: boolean;
  opacity?: number;
  seed?: number;
  /** Respiration (amplitude). */
  breathe?: number;
};

export const Character: React.FC<CharacterProps> = (p) => {
  const look = LOOKS[p.id];
  if (!look) throw new Error('Personnage inconnu : ' + p.id);
  const f = useAbsFrame();
  const voiced = useMouth(p.voice ?? p.id);
  const uid = useUid('c');
  const d = DIMS[look.build];
  const s = p.s ?? 1;
  const face = p.face ?? 1;
  const turn = (p.turn ?? 0.25) * 1;
  const seed = p.seed ?? p.id.length * 7 + p.id.charCodeAt(0);

  /* --- expression + clignements --- */
  let ex: Expr = typeof p.expr === 'string' ? EXPR[p.expr] : (p.expr ?? EXPR.neutral);
  const talkAmt = p.talk ?? voiced;
  // clignement pseudo-aléatoire
  const period = 70 + Math.floor(random(`blink${seed}`) * 50);
  const phase = (f + Math.floor(random(`bph${seed}`) * period)) % period;
  const blinkCurve = [1, 0.55, 0.08, 0.08, 0.55, 1];
  const blink = phase < blinkCurve.length ? blinkCurve[phase] : 1;
  ex = {
    ...ex,
    eyeOpen: ex.eyeOpen * blink,
    mouthOpen: Math.max(ex.mouthOpen, talkAmt * 0.78),
    mouthW: ex.mouthW * (1 - talkAmt * 0.12),
    blush: p.blush ?? ex.blush,
  };

  /* --- couleurs --- */
  let skin = look.skin;
  if (p.skinTint) skin = mix(skin, p.skinTint, p.skinTintAmt ?? 0.4);
  const skinShade = darken(skin, 0.14);
  const skinDeep = darken(skin, 0.28);
  const hair = look.hair;
  const hairShade = darken(hair, 0.25);
  const top = look.top;
  const topShade = darken(top, 0.16);
  const ink = mix(darken(skin, 0.75), '#1B1530', 0.5);
  const extras = new Set([...(look.extras ?? []), ...(p.extras ?? [])].filter((e) => !(p.noExtras ?? []).includes(e)));

  /* --- animation du corps --- */
  const breathe = p.breathe ?? 1;
  const br = Math.sin((f + seed * 3) * 0.09) * 3 * breathe;
  const walk = p.walk;
  const walking = walk !== undefined;
  const wph = walking ? walk! * Math.PI * 2 : 0;
  const bob = (p.bob ?? 0) + (walking ? -Math.abs(Math.sin(wph)) * 10 : 0);
  const sit = !!p.sit;
  const sitDrop = sit ? (d.torsoBot - 0) * 0 + (DIMS[look.build].torsoBot * -0.42) : 0;
  const upY = bob - br * 0.4 + sitDrop * -1;

  const pose: Pose = typeof p.pose === 'string' ? POSE[p.pose] : (p.pose ?? (sit ? POSE.sitIdle : POSE.idle));
  let poseR = pose.R;
  let poseL = pose.L;
  if (walking) {
    poseR = [pose.R[0] + Math.sin(wph) * 22, pose.R[1] + Math.sin(wph) * 30];
    poseL = [pose.L[0] - Math.sin(wph) * 22, pose.L[1] - Math.sin(wph) * 30];
  }

  const r = d.headR;
  const hy = d.headY + upY;
  const tt = d.torsoTop + upY;
  const tb = d.torsoBot + (sit ? sitDrop * -1 : 0) + bob;

  /* ---------------- jambes ---------------- */
  const legs = () => {
    if (p.hideLegs) return null;
    const hx = d.hip * 0.52;
    const legLen = -d.torsoBot - 22;
    const out: React.ReactNode[] = [];
    [-1, 1].forEach((side) => {
      const sw = walking ? Math.sin(wph + (side > 0 ? 0 : Math.PI)) * 24 : 0;
      if (sit) {
        // cuisses en raccourci + mollets pendants
        const kneeY = tb + 30;
        out.push(
          <g key={'l' + side}>
            <ellipse cx={side * hx * 1.15} cy={tb + 8} rx={d.legW * 0.78} ry={d.legW * 0.62} fill={look.bottom} />
            <path
              d={`M ${side * hx * 1.2} ${kneeY} L ${side * hx * 1.25} ${kneeY + legLen * 0.48}`}
              stroke={look.bottom}
              strokeWidth={d.legW}
              strokeLinecap="round"
            />
            <ellipse cx={side * hx * 1.3 + side * 8} cy={kneeY + legLen * 0.48 + d.legW * 0.35} rx={d.legW * 0.75} ry={d.legW * 0.42} fill={look.shoes} />
          </g>,
        );
        return;
      }
      const kx = side * hx + Math.sin(rad(sw)) * legLen * 0.5;
      const ky = tb + Math.cos(rad(sw)) * legLen * 0.5;
      const back = walking ? Math.max(0, -Math.sin(wph + (side > 0 ? 0 : Math.PI))) * 14 : 0;
      const ax = kx + Math.sin(rad(sw * 0.4 - back)) * legLen * 0.5;
      const ay = ky + Math.cos(rad(sw * 0.4 - back)) * legLen * 0.5;
      const isDress = look.topStyle === 'dress';
      out.push(
        <g key={'l' + side}>
          <path
            d={`M ${side * hx} ${tb - 10} L ${kx} ${ky} L ${ax} ${ay}`}
            stroke={isDress ? lighten(skin, 0.05) : look.bottom}
            strokeWidth={isDress ? d.legW * 0.72 : d.legW}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d={`M ${ax - d.legW * 0.55 + side * 4} ${ay + d.legW * 0.42} Q ${ax - d.legW * 0.5 + side * 6} ${ay - d.legW * 0.45} ${ax + side * 10} ${ay - d.legW * 0.4} Q ${ax + side * d.legW * 0.95} ${ay - d.legW * 0.2} ${ax + side * d.legW * 1.0} ${ay + d.legW * 0.42} Z`}
            fill={look.shoes}
          />
          <rect x={ax - d.legW * 0.6 + side * 4} y={ay + d.legW * 0.3} width={d.legW * 1.55} height={d.legW * 0.22} rx={4} fill={lighten(look.shoes, 0.55)} transform={side < 0 ? `translate(${-d.legW * 0.5}, 0)` : undefined} />
        </g>,
      );
    });
    return out;
  };

  /* ---------------- buste ---------------- */
  const torso = () => {
    const sh = d.sh;
    const hp = d.hip;
    const isDress = look.topStyle === 'dress';
    const isCoat = look.topStyle === 'coat';
    const bot = isDress ? tb + (-d.torsoBot) * 0.42 : isCoat ? tb + (-d.torsoBot) * 0.38 : tb + 6;
    const botW = isDress ? hp * 1.55 : isCoat ? hp * 1.22 : look.build === 'big' ? hp * 1.12 : hp * 1.02;
    const belly = look.build === 'big' ? 26 : 0;
    const path = `M ${-sh + 8} ${tt} Q 0 ${tt - 10} ${sh - 8} ${tt} Q ${sh + 10} ${tt + 4} ${sh + 6} ${tt + 30} L ${botW + belly} ${bot - 22} Q ${botW + belly + 2} ${bot} ${botW - 16} ${bot} L ${-botW + 16} ${bot} Q ${-botW - belly - 2} ${bot} ${-botW - belly} ${bot - 22} L ${-sh - 6} ${tt + 30} Q ${-sh - 10} ${tt + 4} ${-sh + 8} ${tt} Z`;
    const els: React.ReactNode[] = [];
    els.push(<path key="t" d={path} fill={top} />);
    // ombrage latéral
    els.push(
      <path
        key="ts"
        d={`M ${sh * 0.35} ${tt - 2} Q ${sh + 10} ${tt + 4} ${sh + 6} ${tt + 30} L ${botW + belly} ${bot - 22} Q ${botW + belly + 2} ${bot} ${botW - 16} ${bot} L ${sh * 0.55} ${bot} Z`}
        fill={topShade}
        opacity={0.55}
      />,
    );
    const mid = (tt + bot) / 2;
    const st = look.top2 ?? lighten(top, 0.5);
    switch (look.topStyle) {
      case 'hoodie':
        els.push(<path key="hood" d={`M ${-sh * 0.62} ${tt + 2} Q 0 ${tt + 46} ${sh * 0.62} ${tt + 2}`} stroke={topShade} strokeWidth={16} fill="none" strokeLinecap="round" />);
        els.push(<path key="s1" d={`M ${-14} ${tt + 30} L ${-18} ${tt + 74}`} stroke={st} strokeWidth={5} strokeLinecap="round" />);
        els.push(<path key="s2" d={`M ${14} ${tt + 30} L ${18} ${tt + 70}`} stroke={st} strokeWidth={5} strokeLinecap="round" />);
        els.push(<rect key="pk" x={-hp * 0.78} y={bot - (bot - tt) * 0.36} width={hp * 1.56} height={(bot - tt) * 0.26} rx={18} fill={topShade} opacity={0.55} />);
        break;
      case 'jacket':
      case 'tracksuit':
        els.push(<path key="z" d={`M 0 ${tt + 10} L 0 ${bot - 4}`} stroke={darken(top, 0.3)} strokeWidth={4} />);
        els.push(<path key="col" d={`M ${-sh * 0.5} ${tt - 2} L 0 ${tt + 34} L ${sh * 0.5} ${tt - 2}`} stroke={st} strokeWidth={10} fill="none" strokeLinejoin="round" />);
        if (look.topStyle === 'tracksuit') {
          els.push(<path key="b1" d={`M ${-sh - 2} ${tt + 34} L ${-botW + 4} ${bot - 18}`} stroke={st} strokeWidth={7} />);
          els.push(<path key="b2" d={`M ${sh + 2} ${tt + 34} L ${botW - 4} ${bot - 18}`} stroke={st} strokeWidth={7} />);
        } else {
          els.push(<rect key="tee" x={-16} y={tt + 18} width={14} height={bot - tt - 24} fill={st} opacity={0.9} />);
        }
        break;
      case 'sweater':
        els.push(<path key="col" d={`M ${-sh * 0.5} ${tt} Q 0 ${tt + 26} ${sh * 0.5} ${tt}`} stroke={st} strokeWidth={10} fill="none" />);
        els.push(<rect key="hem" x={-botW - belly + 6} y={bot - 18} width={(botW + belly) * 2 - 12} height={14} rx={7} fill={darken(top, 0.22)} />);
        break;
      case 'cardigan':
        els.push(<path key="in" d={`M ${-sh * 0.34} ${tt} L ${-hp * 0.42} ${bot} L ${hp * 0.42} ${bot} L ${sh * 0.34} ${tt} Z`} fill={st} />);
        els.push(<path key="e1" d={`M ${-sh * 0.34} ${tt} L ${-hp * 0.42} ${bot}`} stroke={darken(top, 0.15)} strokeWidth={6} />);
        els.push(<path key="e2" d={`M ${sh * 0.34} ${tt} L ${hp * 0.42} ${bot}`} stroke={darken(top, 0.15)} strokeWidth={6} />);
        [0.3, 0.55, 0.8].forEach((k, i) => (
          els.push(<circle key={'bt' + i} cx={-hp * 0.36 - 10} cy={tt + (bot - tt) * k} r={5} fill={darken(top, 0.3)} />)
        ));
        break;
      case 'coat':
        els.push(<path key="in" d={`M ${-sh * 0.3} ${tt} L 0 ${tt + 70} L ${sh * 0.3} ${tt} Z`} fill={st} />);
        els.push(<path key="lap1" d={`M ${-sh * 0.32} ${tt} L ${-6} ${tt + 86} L ${-6} ${bot}`} stroke={darken(top, 0.12)} strokeWidth={5} fill="none" />);
        els.push(<path key="lap2" d={`M ${sh * 0.32} ${tt} L ${6} ${tt + 86}`} stroke={darken(top, 0.12)} strokeWidth={5} fill="none" />);
        els.push(<rect key="poc" x={hp * 0.25} y={mid + 20} width={hp * 0.6} height={34} rx={6} fill="none" stroke={darken(top, 0.12)} strokeWidth={4} />);
        els.push(<rect key="pen" x={-hp * 0.78} y={tt + 48} width={8} height={36} rx={3} fill="#3A86FF" />);
        break;
      case 'dress':
        els.push(<path key="belt" d={`M ${-hp * 0.98} ${tt + (tb - tt) * 0.55} Q 0 ${tt + (tb - tt) * 0.6} ${hp * 0.98} ${tt + (tb - tt) * 0.55}`} stroke={st} strokeWidth={9} fill="none" />);
        els.push(<path key="col" d={`M ${-sh * 0.48} ${tt} Q ${-sh * 0.2} ${tt + 30} 0 ${tt + 14} Q ${sh * 0.2} ${tt + 30} ${sh * 0.48} ${tt}`} fill={st} />);
        break;
      default:
        els.push(<path key="col" d={`M ${-sh * 0.45} ${tt} Q 0 ${tt + 30} ${sh * 0.45} ${tt}`} stroke={darken(top, 0.2)} strokeWidth={7} fill="none" />);
    }
    // motifs
    const pc = look.top2 ?? '#fff';
    switch (look.pattern) {
      case 'ball': {
        const cx = -hp * 0.38;
        const cy = tt + (bot - tt) * 0.36;
        els.push(
          <g key="ball">
            <circle cx={cx} cy={cy} r={18} fill={pc} />
            <path d={`M ${cx - 18} ${cy} L ${cx + 18} ${cy} M ${cx} ${cy - 18} L ${cx} ${cy + 18} M ${cx - 12} ${cy - 13} Q ${cx - 2} ${cy} ${cx - 12} ${cy + 13} M ${cx + 12} ${cy - 13} Q ${cx + 2} ${cy} ${cx + 12} ${cy + 13}`} stroke={darken(pc, 0.4)} strokeWidth={2.4} fill="none" />
          </g>,
        );
        break;
      }
      case 'star':
        els.push(<path key="star" d={starPath(-hp * 0.3, tt + (bot - tt) * 0.38, 16, 7)} fill={look.top2 ?? '#fff'} />);
        break;
      case 'heart':
        els.push(<path key="hrt" d={heartPath(0, tt + (bot - tt) * 0.42, 16)} fill="#fff" />);
        break;
      case 'bolt':
        els.push(<path key="bolt" d={`M ${-6} ${tt + 40} L ${-22} ${tt + 78} L ${-4} ${tt + 78} L ${-12} ${tt + 110} L ${18} ${tt + 66} L ${0} ${tt + 66} Z`} fill={look.top2 ?? '#fff'} />);
        break;
      case 'stripes':
        [0.3, 0.5, 0.7].forEach((k, i) => els.push(<rect key={'st' + i} x={-hp * 1.0} y={tt + (bot - tt) * k} width={hp * 2} height={10} fill="#fff" opacity={0.85} />));
        break;
      case 'snow': {
        const y0 = tt + (bot - tt) * 0.42;
        els.push(<rect key="band" x={-hp * 1.06 - belly} y={y0 - 20} width={(hp * 1.06 + belly) * 2} height={40} fill={look.accent ?? '#1B7F5A'} />);
        for (let i = -3; i <= 3; i++) els.push(<path key={'sf' + i} d={flakePath(i * 30, y0, 9)} stroke="#fff" strokeWidth={3} strokeLinecap="round" />);
        [-1, 1].forEach((k) => els.push(<path key={'zz' + k} d={zigzag(-hp - belly, hp + belly, y0 + k * 30, 8)} stroke="#fff" strokeWidth={3.5} fill="none" />));
        break;
      }
      default:
        break;
    }
    if (extras.has('stethoscope')) {
      els.push(
        <g key="steth">
          <path d={`M ${-26} ${tt + 4} Q ${-40} ${tt + 90} ${-6} ${tt + 120} Q ${24} ${tt + 132} ${30} ${tt + 96}`} stroke="#2B2D42" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d={`M ${26} ${tt + 4} Q ${36} ${tt + 50} ${30} ${tt + 90}`} stroke="#2B2D42" strokeWidth={7} fill="none" strokeLinecap="round" />
          <circle cx={30} cy={tt + 100} r={12} fill="#8D99AE" stroke="#2B2D42" strokeWidth={5} />
        </g>,
      );
    }
    if (extras.has('pearls')) {
      for (let i = 0; i < 9; i++) {
        const a = rad(-60 + i * 15);
        els.push(<circle key={'pe' + i} cx={Math.sin(a) * 42} cy={tt + 6 + Math.cos(a) * 26} r={6} fill="#FFF8EC" stroke="#d6cbb8" strokeWidth={1.5} />);
      }
    }
    if (extras.has('scarf')) {
      els.push(<path key="scarf" d={`M ${-sh * 0.62} ${tt - 4} Q 0 ${tt + 40} ${sh * 0.62} ${tt - 4} L ${sh * 0.58} ${tt + 22} Q 0 ${tt + 66} ${-sh * 0.58} ${tt + 22} Z`} fill={look.accent ?? '#EF476F'} />);
      els.push(<rect key="scarf2" x={sh * 0.18} y={tt + 22} width={26} height={90} rx={8} fill={darken(look.accent ?? '#EF476F', 0.12)} />);
    }
    if (extras.has('blanket')) {
      els.push(<path key="blk" d={`M ${-sh - 30} ${tt - 10} Q 0 ${tt - 40} ${sh + 30} ${tt - 10} L ${hp + 46} ${bot + 20} L ${-hp - 46} ${bot + 20} Z`} fill="#C1666B" />);
      els.push(<path key="blk2" d={`M ${-sh - 18} ${tt + 30} L ${hp + 30} ${bot - 30} M ${-sh} ${tt + 90} L ${hp} ${bot + 6}`} stroke="#F4D35E" strokeWidth={8} opacity={0.7} />);
    }
    return els;
  };

  /* ---------------- bras ---------------- */
  const arm = (side: 1 | -1, a: Arm, shape: HandShape, held?: React.ReactNode) => {
    const sx = side * (d.sh - 2);
    const sy = tt + 22;
    const [d1x, d1y] = dir(a[0], side);
    const ex2 = sx + d1x * d.arm1;
    const ey2 = sy + d1y * d.arm1;
    const [d2x, d2y] = dir(a[1], side);
    const hx = ex2 + d2x * d.arm2;
    const hy2 = ey2 + d2y * d.arm2;
    const sleeve = look.topStyle === 'dress' ? skin : top;
    const cuff = look.topStyle === 'dress' ? skin : darken(top, 0.12);
    const handAng = Math.atan2(d2y, d2x) * (180 / Math.PI) - 90;
    return (
      <g key={'arm' + side}>
        <path
          d={`M ${sx} ${sy} L ${ex2} ${ey2} L ${hx} ${hy2}`}
          stroke={sleeve}
          strokeWidth={d.armW}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {look.topStyle === 'dress' ? (
          <path d={`M ${sx} ${sy} L ${sx + d1x * 26} ${sy + d1y * 26}`} stroke={top} strokeWidth={d.armW + 10} strokeLinecap="round" />
        ) : null}
        <circle cx={hx - d2x * 6} cy={hy2 - d2y * 6} r={d.armW * 0.48} fill={cuff} />
        {held ? <g transform={`translate(${hx} ${hy2}) scale(${face} 1)`}>{held}</g> : null}
        <Hand x={hx} y={hy2} r={d.hand} ang={handAng} shape={shape} skin={skin} side={side} />
      </g>
    );
  };

  /* ---------------- tête ---------------- */
  const head = () => {
    const tx = turn * r * 0.16;
    const eyeR = r * 0.13 * d.eye;
    const eyeRy = r * 0.17 * d.eye;
    const ey = r * 0.06;
    const exs = r * 0.4;
    const fc = d.face;
    const els: React.ReactNode[] = [];
    // cou
    els.push(<rect key="neck" x={-r * 0.2} y={r * 0.6} width={r * 0.4} height={r * 0.7} fill={skinShade} />);
    // cheveux arrière
    els.push(<g key="hb">{hairBack(look.hairStyle, r, hair, hairShade, look.accent, extras)}</g>);
    // oreilles
    [-1, 1].forEach((sd) =>
      els.push(
        <g key={'ear' + sd}>
          <ellipse cx={sd * r * 0.98 + tx * 0.2} cy={r * 0.12} rx={r * 0.17} ry={r * 0.21} fill={skin} />
          <ellipse cx={sd * r * 1.0 + tx * 0.2} cy={r * 0.13} rx={r * 0.08} ry={r * 0.11} fill={skinShade} />
        </g>,
      ),
    );
    // visage
    els.push(
      <defs key="hdc">
        <clipPath id={uid + 'h'}>
          <path d={headPath(r, fc)} />
        </clipPath>
      </defs>,
    );
    els.push(<path key="hd" d={headPath(r, fc)} fill={skin} />);
    els.push(
      <g key="hds" clipPath={`url(#${uid}h)`}>
        <ellipse cx={r * 1.22 + tx * 0.4} cy={r * 0.15} rx={r * 0.62} ry={r * 1.35} fill={skinShade} opacity={0.5} />
        <ellipse cx={0} cy={r * 1.25 * fc} rx={r * 1.2} ry={r * 0.42} fill={skinShade} opacity={0.35} />
      </g>,
    );
    // joues
    const bl = ex.blush;
    if (bl > 0.01) {
      [-1, 1].forEach((sd) =>
        els.push(<ellipse key={'ck' + sd} cx={sd * r * 0.58 + tx} cy={r * 0.4} rx={r * 0.16} ry={r * 0.09} fill="#FF6B81" opacity={0.18 + bl * 0.4} />),
      );
    }
    if (extras.has('freckles')) {
      [-1, 1].forEach((sd) =>
        [0, 1, 2].forEach((k) =>
          els.push(<circle key={`fr${sd}${k}`} cx={sd * r * (0.5 + k * 0.09) + tx} cy={r * (0.3 + (k % 2) * 0.06)} r={r * 0.022} fill={skinDeep} opacity={0.6} />),
        ),
      );
    }
    // yeux
    const lx = p.look?.[0] ?? turn * 0.3;
    const ly = p.look?.[1] ?? 0;
    [-1, 1].forEach((sd) => {
      const cx = sd * exs + tx;
      const open = ex.eyeOpen;
      if (open < 0.12) {
        // yeux fermés
        els.push(
          <path key={'ec' + sd} d={`M ${cx - eyeR * 1.1} ${ey} Q ${cx} ${ey + eyeRy * 0.7} ${cx + eyeR * 1.1} ${ey}`} stroke={ink} strokeWidth={r * 0.05} fill="none" strokeLinecap="round" />,
        );
        return;
      }
      const ery = eyeRy * Math.min(1.4, open);
      const erx = eyeR * (open > 1 ? 1 + (open - 1) * 0.5 : 1);
      const pcx = cx + lx * eyeR * 0.45;
      const pcy = ey + ly * eyeRy * 0.35;
      els.push(<ellipse key={'e' + sd} cx={pcx} cy={pcy} rx={erx} ry={ery} fill={ink} />);
      els.push(<circle key={'eh' + sd} cx={pcx - erx * 0.32} cy={pcy - ery * 0.38} r={erx * 0.36} fill="#fff" />);
      els.push(<circle key={'eh2' + sd} cx={pcx + erx * 0.3} cy={pcy + ery * 0.3} r={erx * 0.16} fill="#fff" opacity={0.9} />);
      // paupière (fatigue / colère)
      if (open < 0.98) {
        const lidH = eyeRy * 1.6 * (1 - open);
        const slant = ex.browA * sd * -0.25;
        els.push(
          <path
            key={'lid' + sd}
            d={`M ${cx - eyeR * 1.6} ${ey - eyeRy * 1.6} L ${cx + eyeR * 1.6} ${ey - eyeRy * 1.6} L ${cx + eyeR * 1.6} ${ey - eyeRy + lidH + slant * eyeR * -1} L ${cx - eyeR * 1.6} ${ey - eyeRy + lidH + slant * eyeR} Z`}
            fill={skin}
          />,
        );
        els.push(
          <path
            key={'lidl' + sd}
            d={`M ${cx - eyeR * 1.05} ${ey - eyeRy + lidH + slant * eyeR * 0.65} L ${cx + eyeR * 1.05} ${ey - eyeRy + lidH - slant * eyeR * 0.65}`}
            stroke={ink}
            strokeWidth={r * 0.035}
            strokeLinecap="round"
          />,
        );
      }
      // sourire des yeux
      if (ex.eyeSmile > 0.02) {
        const k = ex.eyeSmile;
        els.push(<ellipse key={'es' + sd} cx={cx} cy={ey + eyeRy * (1.7 - k * 0.95)} rx={eyeR * 1.7} ry={eyeRy * 1.05} fill={skin} />);
      }
      if (ex.bags > 0.02) {
        els.push(<path key={'bag' + sd} d={`M ${cx - eyeR} ${ey + eyeRy * 1.25} Q ${cx} ${ey + eyeRy * 1.75} ${cx + eyeR} ${ey + eyeRy * 1.25}`} stroke="#7B5EA7" strokeWidth={r * 0.035} opacity={0.55 * ex.bags} fill="none" strokeLinecap="round" />);
      }
    });
    // sourcils
    [-1, 1].forEach((sd) => {
      const cx = sd * exs + tx;
      const by = -r * 0.25 - ex.browY * r * 0.09 + (eyeRy - r * 0.17) * -0.6;
      const ang = -ex.browA * 18 * sd;
      const L = r * 0.17;
      els.push(
        <path
          key={'b' + sd}
          d={`M ${cx - L} ${by} L ${cx + L} ${by}`}
          stroke={hairStyleBrow(look.hairStyle, hairShade)}
          strokeWidth={r * 0.075}
          strokeLinecap="round"
          transform={`rotate(${ang} ${cx} ${by})`}
        />,
      );
    });
    // nez
    els.push(<ellipse key="nose" cx={tx * 1.25} cy={r * 0.27} rx={r * 0.07} ry={r * 0.05} fill={skinDeep} opacity={0.55} />);
    // barbe de trois jours / moustache
    if (extras.has('stubble')) {
      els.push(<path key="stb" d={`M ${-r * 0.7} ${r * 0.35} Q ${-r * 0.55} ${r * 0.92} 0 ${r * 0.95} Q ${r * 0.55} ${r * 0.92} ${r * 0.7} ${r * 0.35} Q ${r * 0.4} ${r * 0.72} 0 ${r * 0.7} Q ${-r * 0.4} ${r * 0.72} ${-r * 0.7} ${r * 0.35} Z`} fill={hairShade} opacity={0.22} />);
    }
    // bouche
    els.push(<g key="mouth">{mouth(ex, tx * 1.2, r * 0.5, r, ink, uid)}</g>);
    if (extras.has('mustache')) {
      els.push(
        <path
          key="must"
          d={`M ${tx} ${r * 0.36} C ${tx + r * 0.18} ${r * 0.28} ${tx + r * 0.42} ${r * 0.32} ${tx + r * 0.46} ${r * 0.5} C ${tx + r * 0.3} ${r * 0.44} ${tx + r * 0.14} ${r * 0.46} ${tx} ${r * 0.42} C ${tx - r * 0.14} ${r * 0.46} ${tx - r * 0.3} ${r * 0.44} ${tx - r * 0.46} ${r * 0.5} C ${tx - r * 0.42} ${r * 0.32} ${tx - r * 0.18} ${r * 0.28} ${tx} ${r * 0.36} Z`}
          fill={hair}
        />,
      );
    }
    // cheveux avant
    els.push(<g key="hf">{hairFront(look.hairStyle, r, hair, hairShade, look.accent, extras, tx)}</g>);
    if (extras.has('glasses')) {
      [-1, 1].forEach((sd) => els.push(<circle key={'gl' + sd} cx={sd * exs + tx} cy={ey} r={r * 0.23} fill="#fff" fillOpacity={0.12} stroke="#2B2D42" strokeWidth={r * 0.045} />));
      els.push(<path key="glb" d={`M ${-exs + tx + r * 0.23} ${ey - r * 0.02} Q ${tx} ${ey - r * 0.1} ${exs + tx - r * 0.23} ${ey - r * 0.02}`} stroke="#2B2D42" strokeWidth={r * 0.04} fill="none" />);
    }
    if (extras.has('headset')) {
      els.push(<path key="hs" d={`M ${-r * 1.02} ${0} C ${-r * 1.05} ${-r * 1.35} ${r * 1.05} ${-r * 1.35} ${r * 1.02} ${0}`} stroke="#22223B" strokeWidth={r * 0.12} fill="none" />);
      [-1, 1].forEach((sd) => els.push(<rect key={'hp' + sd} x={sd * r * 1.02 - r * 0.15} y={-r * 0.12} width={r * 0.3} height={r * 0.42} rx={r * 0.1} fill="#22223B" />));
      els.push(<rect key="hl" x={r * 0.95} y={-r * 0.02} width={r * 0.12} height={r * 0.2} rx={r * 0.04} fill="#7CFC00" />);
      els.push(<path key="mic" d={`M ${-r * 1.0} ${r * 0.25} Q ${-r * 0.8} ${r * 0.7} ${-r * 0.35} ${r * 0.62}`} stroke="#22223B" strokeWidth={r * 0.05} fill="none" strokeLinecap="round" />);
    }
    if (extras.has('santa')) {
      els.push(
        <g key="santa">
          <path d={`M ${-r * 0.95} ${-r * 0.55} Q ${-r * 0.2} ${-r * 1.9} ${r * 0.9} ${-r * 1.35} Q ${r * 0.5} ${-r * 1.0} ${r * 0.95} ${-r * 0.55} Z`} fill="#D62828" />
          <rect x={-r * 1.05} y={-r * 0.72} width={r * 2.1} height={r * 0.3} rx={r * 0.15} fill="#FFFFFF" />
          <circle cx={r * 0.98} cy={-r * 1.32} r={r * 0.17} fill="#FFFFFF" />
        </g>,
      );
    }
    if (extras.has('partyhat')) {
      els.push(
        <g key="ph" transform={`rotate(-12 0 ${-r})`}>
          <path d={`M ${-r * 0.42} ${-r * 0.82} L 0 ${-r * 1.75} L ${r * 0.42} ${-r * 0.82} Z`} fill="#FFD166" />
          <path d={`M ${-r * 0.28} ${-r * 1.1} L ${r * 0.22} ${-r * 1.0} M ${-r * 0.14} ${-r * 1.4} L ${r * 0.1} ${-r * 1.34}`} stroke="#EF476F" strokeWidth={r * 0.08} />
          <circle cx={0} cy={-r * 1.78} r={r * 0.11} fill="#EF476F" />
        </g>,
      );
    }
    return els;
  };

  const rootT = `translate(${p.x} ${p.y}) scale(${s * face} ${s})`;
  const lean = p.lean ?? 0;
  const tilt = (p.tilt ?? 0) + Math.sin((f + seed * 5) * 0.045) * 1.2 * breathe;

  return (
    <svg
      width={1}
      height={1}
      style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: p.opacity ?? 1}}
    >
      <g transform={rootT}>
        {p.shadow === false ? null : <ellipse cx={0} cy={0} rx={d.hip * 2.1} ry={d.hip * 0.42} fill="#000" opacity={0.16} />}
        <g>{legs()}</g>
        <g transform={`rotate(${lean} 0 ${tb})`}>
          {torso()}
          <g transform={`translate(0 ${hy}) rotate(${tilt} 0 ${r * 0.8})`}>{head()}</g>
          {arm(-1, poseL, p.hands?.L ?? 'open', p.holdL)}
          {arm(1, poseR, p.hands?.R ?? 'open', p.holdR)}
        </g>
      </g>
    </svg>
  );
};

/* =========================================================
 * Main
 * ======================================================= */
const Hand: React.FC<{x: number; y: number; r: number; ang: number; shape: HandShape; skin: string; side: 1 | -1}> = ({
  x,
  y,
  r,
  ang,
  shape,
  skin,
  side,
}) => {
  const sh = darken(skin, 0.18);
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang})`}>
      {shape === 'point' ? (
        <>
          <rect x={-r * 0.22} y={r * 0.2} width={r * 0.44} height={r * 1.5} rx={r * 0.22} fill={skin} />
          <circle r={r} fill={skin} />
        </>
      ) : null}
      {shape === 'thumb' ? (
        <>
          <rect x={-r * 0.25 + side * r * 0.1} y={-r * 1.6} width={r * 0.5} height={r * 1.3} rx={r * 0.25} fill={skin} transform={`rotate(${180 - ang} 0 0)`} />
          <circle r={r} fill={skin} />
        </>
      ) : null}
      {shape === 'palm' ? (
        <>
          {[-0.5, -0.17, 0.17, 0.5].map((k, i) => (
            <rect key={i} x={k * r * 1.5 - r * 0.18} y={r * 0.2} width={r * 0.36} height={r * 1.05 - Math.abs(k) * r * 0.4} rx={r * 0.18} fill={skin} />
          ))}
          <rect x={side * r * 0.55} y={-r * 0.3} width={r * 0.34} height={r * 0.95} rx={r * 0.17} fill={skin} transform={`rotate(${-side * 40} ${side * r * 0.7} 0)`} />
          <ellipse rx={r * 1.05} ry={r * 0.95} fill={skin} />
        </>
      ) : null}
      {shape === 'open' || shape === 'fist' ? (
        <>
          <circle r={r} fill={skin} />
          {shape === 'open' ? <ellipse cx={side * r * 0.75} cy={-r * 0.1} rx={r * 0.32} ry={r * 0.45} fill={skin} /> : null}
        </>
      ) : null}
      <path d={`M ${-r * 0.5} ${r * 0.45} Q 0 ${r * 0.8} ${r * 0.5} ${r * 0.45}`} stroke={sh} strokeWidth={2} fill="none" opacity={0.6} />
    </g>
  );
};

/* =========================================================
 * Bouche
 * ======================================================= */
const mouth = (ex: Expr, cx: number, cy: number, r: number, ink: string, uid: string) => {
  const w = r * 0.32 * ex.mouthW;
  const c = ex.mouthCurve;
  const o = Math.max(0, ex.mouthOpen);
  const h = r * 0.12;
  const skew = ex.skew * r * 0.06;
  const Lx = cx - w;
  const Rx = cx + w;
  const Ly = cy - c * h + skew;
  const Ry = cy - c * h - skew;
  const topC = cy + c * h * 0.55 - o * r * 0.06;
  const botC = cy + c * h * 1.25 + o * r * 0.55;
  if (o < 0.04) {
    return (
      <path
        d={`M ${Lx} ${Ly} Q ${cx} ${cy + c * h * 1.25} ${Rx} ${Ry}`}
        stroke={ink}
        strokeWidth={r * 0.055}
        fill="none"
        strokeLinecap="round"
      />
    );
  }
  const d = `M ${Lx} ${Ly} Q ${cx} ${topC} ${Rx} ${Ry} Q ${cx} ${botC} ${Lx} ${Ly} Z`;
  const clip = `${uid}m`;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill="#5A1E2B" stroke={ink} strokeWidth={r * 0.045} strokeLinejoin="round" />
      <g clipPath={`url(#${clip})`}>
        <ellipse cx={cx} cy={botC - r * 0.02} rx={w * 0.7} ry={r * 0.14 + o * r * 0.06} fill="#FF7B8A" />
        {ex.teeth > 0.05 ? <rect x={Lx} y={Math.min(Ly, Ry, topC) - r * 0.2} width={w * 2} height={r * 0.2 + r * 0.09 * ex.teeth} fill="#fff" /> : null}
      </g>
    </g>
  );
};

/* =========================================================
 * Cheveux
 * ======================================================= */
const hairStyleBrow = (style: HairStyle, shade: string) => (style === 'bald' ? '#5A3A2A' : shade);

const hairBack = (style: HairStyle, r: number, c: string, sh: string, accent: string | undefined, extras: Set<Extra>) => {
  switch (style) {
    case 'puff':
      return (
        <g>
          {[
            [0, -0.95, 0.78],
            [-0.6, -0.75, 0.5],
            [0.6, -0.75, 0.5],
            [-0.35, -1.35, 0.45],
            [0.35, -1.35, 0.45],
            [0, -1.55, 0.4],
          ].map(([x, y, k], i) => (
            <circle key={i} cx={x * r} cy={y * r} r={k * r} fill={c} />
          ))}
          {[-0.75, -0.45, -0.15, 0.15, 0.45, 0.75].map((k, i) => (
            <circle key={'cl' + i} cx={k * r * 1.1} cy={-r * 1.45 + Math.abs(k) * r * 0.55} r={r * 0.18} fill={c} />
          ))}
        </g>
      );
    case 'long':
      return <path d={`M ${-r * 1.08} ${-r * 0.2} Q ${-r * 1.25} ${r * 1.2} ${-r * 0.95} ${r * 1.9} L ${r * 0.95} ${r * 1.9} Q ${r * 1.25} ${r * 1.2} ${r * 1.08} ${-r * 0.2} Z`} fill={sh} />;
    case 'bun':
      return <circle cx={0} cy={-r * 1.02} r={r * 0.42} fill={c} />;
    case 'ponytail':
      return <path d={`M ${r * 0.6} ${-r * 0.6} Q ${r * 1.6} ${-r * 0.5} ${r * 1.3} ${r * 0.9} Q ${r * 1.1} ${r * 0.2} ${r * 0.6} ${-r * 0.2} Z`} fill={c} />;
    case 'pigtails':
      return (
        <g>
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <ellipse cx={sd * r * 1.25} cy={r * 0.1} rx={r * 0.32} ry={r * 0.55} fill={c} transform={`rotate(${sd * -25} ${sd * r * 1.25} ${r * 0.1})`} />
              {extras.has('bows') ? (
                <g transform={`translate(${sd * r * 1.02} ${-r * 0.38})`}>
                  <path d={`M 0 0 L ${-r * 0.22} ${-r * 0.14} L ${-r * 0.22} ${r * 0.14} Z M 0 0 L ${r * 0.22} ${-r * 0.14} L ${r * 0.22} ${r * 0.14} Z`} fill={accent ?? '#E63946'} />
                  <circle r={r * 0.07} fill={darken(accent ?? '#E63946', 0.2)} />
                </g>
              ) : null}
            </g>
          ))}
        </g>
      );
    case 'bob':
      return <path d={`M ${-r * 1.12} ${-r * 0.3} Q ${-r * 1.2} ${r * 0.7} ${-r * 0.9} ${r * 0.75} L ${r * 0.9} ${r * 0.75} Q ${r * 1.2} ${r * 0.7} ${r * 1.12} ${-r * 0.3} Z`} fill={sh} />;
    case 'wrap':
      return null;
    default:
      return null;
  }
};

const hairFront = (style: HairStyle, r: number, c: string, sh: string, accent: string | undefined, extras: Set<Extra>, tx: number) => {
  const capTop = `M ${-r * 1.04} ${-r * 0.05} C ${-r * 1.08} ${-r * 0.9} ${-r * 0.5} ${-r * 1.08} 0 ${-r * 1.08} C ${r * 0.5} ${-r * 1.08} ${r * 1.08} ${-r * 0.9} ${r * 1.04} ${-r * 0.05}`;
  switch (style) {
    case 'messy': {
      const tufts = `${capTop} L ${r * 0.92} ${-r * 0.2} L ${r * 0.72} ${-r * 0.38} L ${r * 0.62} ${-r * 0.22} L ${r * 0.4} ${-r * 0.46} L ${r * 0.24} ${-r * 0.3} L ${r * 0.02 + tx} ${-r * 0.52} L ${-r * 0.18 + tx} ${-r * 0.34} L ${-r * 0.42} ${-r * 0.5} L ${-r * 0.6} ${-r * 0.3} L ${-r * 0.8} ${-r * 0.42} L ${-r * 0.94} ${-r * 0.18} Z`;
      return (
        <g>
          <path d={tufts} fill={c} strokeLinejoin="round" stroke={c} strokeWidth={r * 0.06} />
          <path d={`M ${-r * 0.1} ${-r * 1.04} Q ${-r * 0.05} ${-r * 1.3} ${r * 0.18} ${-r * 1.34} Q ${r * 0.08} ${-r * 1.18} ${r * 0.16} ${-r * 1.04} Z`} fill={c} />
          <path d={`M ${r * 0.2} ${-r * 1.02} Q ${r * 0.38} ${-r * 1.22} ${r * 0.56} ${-r * 1.18} Q ${r * 0.42} ${-r * 1.08} ${r * 0.44} ${-r * 0.96} Z`} fill={c} />
          <path d={`M ${-r * 0.55} ${-r * 0.82} Q ${-r * 0.2} ${-r * 0.98} ${r * 0.2} ${-r * 0.9}`} stroke={lighten(c, 0.25)} strokeWidth={r * 0.06} fill="none" strokeLinecap="round" opacity={0.6} />
        </g>
      );
    }
    case 'puff':
      return (
        <g>
          <path d={`${capTop} Q ${r * 0.6} ${-r * 0.55} ${r * 0.1 + tx} ${-r * 0.62} Q ${-r * 0.5} ${-r * 0.55} ${-r * 1.04} ${-r * 0.05} Z`} fill={c} />
          {extras.has('headband') ? (
            <path d={`M ${-r * 0.98} ${-r * 0.42} Q 0 ${-r * 1.08} ${r * 0.98} ${-r * 0.42}`} stroke={accent ?? '#FF6F59'} strokeWidth={r * 0.17} fill="none" strokeLinecap="round" />
          ) : null}
        </g>
      );
    case 'curly': {
      const bumps: React.ReactNode[] = [];
      for (let i = 0; i <= 10; i++) {
        const a = rad(-100 + i * 20);
        bumps.push(<circle key={i} cx={Math.cos(a) * r * 0.96} cy={-Math.abs(Math.sin(a)) * r * 0.95 - r * 0.05} r={r * 0.24} fill={c} />);
      }
      return (
        <g>
          <path d={`${capTop} Q ${r * 0.4} ${-r * 0.5} 0 ${-r * 0.55} Q ${-r * 0.4} ${-r * 0.5} ${-r * 1.04} ${-r * 0.05} Z`} fill={c} />
          {bumps}
          {[-0.4, 0, 0.4].map((k, i) => (
            <circle key={'f' + i} cx={k * r + tx * 0.5} cy={-r * 0.55} r={r * 0.17} fill={c} />
          ))}
        </g>
      );
    }
    case 'long':
      return (
        <g>
          <path d={`${capTop} Q ${r * 0.5} ${-r * 0.3} ${-r * 0.1 + tx} ${-r * 0.62} Q ${-r * 0.5} ${-r * 0.25} ${-r * 1.04} ${-r * 0.05} Z`} fill={c} />
          <path d={`M ${-r * 1.04} ${-r * 0.05} Q ${-r * 1.15} ${r * 0.6} ${-r * 0.88} ${r * 1.1} L ${-r * 0.78} ${r * 0.2} Q ${-r * 0.85} ${-r * 0.2} ${-r * 1.04} ${-r * 0.05} Z`} fill={c} />
          <path d={`M ${r * 1.04} ${-r * 0.05} Q ${r * 1.15} ${r * 0.6} ${r * 0.88} ${r * 1.1} L ${r * 0.78} ${r * 0.2} Q ${r * 0.85} ${-r * 0.2} ${r * 1.04} ${-r * 0.05} Z`} fill={c} />
          {extras.has('crown') ? (
            <path d={`M ${-r * 0.5} ${-r * 0.92} L ${-r * 0.55} ${-r * 1.35} L ${-r * 0.25} ${-r * 1.12} L 0 ${-r * 1.45} L ${r * 0.25} ${-r * 1.12} L ${r * 0.55} ${-r * 1.35} L ${r * 0.5} ${-r * 0.92} Z`} fill="#FFD166" stroke="#E0A800" strokeWidth={r * 0.03} />
          ) : null}
        </g>
      );
    case 'cap':
      return (
        <g>
          <path d={`M ${-r * 1.05} ${-r * 0.05} Q ${-r * 1.1} ${-r * 0.5} ${-r * 0.8} ${-r * 0.45} L ${-r * 0.75} ${-r * 0.2} Z`} fill={c} />
          <path d={`M ${r * 1.05} ${-r * 0.05} Q ${r * 1.1} ${-r * 0.5} ${r * 0.8} ${-r * 0.45} L ${r * 0.75} ${-r * 0.2} Z`} fill={c} />
          <path d={`M ${-r * 1.0} ${-r * 0.42} C ${-r * 1.0} ${-r * 1.25} ${r * 1.0} ${-r * 1.25} ${r * 1.0} ${-r * 0.42} Q 0 ${-r * 0.56} ${-r * 1.0} ${-r * 0.42} Z`} fill={accent ?? '#1D3557'} />
          <path d={`M ${-r * 0.75} ${-r * 0.55} Q ${-r * 1.5} ${-r * 0.75} ${-r * 1.45} ${-r * 0.48} Q ${-r * 1.1} ${-r * 0.42} ${-r * 0.75} ${-r * 0.48} Z`} fill={darken(accent ?? '#1D3557', 0.2)} />
          <path d={`M ${-r * 0.3} ${-r * 0.5} Q ${-r * 0.1} ${-r * 0.35} ${r * 0.2} ${-r * 0.46}`} stroke={c} strokeWidth={r * 0.12} fill="none" strokeLinecap="round" />
          <circle cx={0} cy={-r * 1.04} r={r * 0.07} fill={lighten(accent ?? '#1D3557', 0.3)} />
        </g>
      );
    case 'fade':
      return (
        <g>
          <path d={`${capTop} Q ${r * 0.7} ${-r * 0.62} 0 ${-r * 0.66} Q ${-r * 0.7} ${-r * 0.62} ${-r * 1.04} ${-r * 0.05} Z`} fill={c} />
          <path d={`M ${-r * 0.92} ${-r * 0.35} L ${-r * 0.98} ${r * 0.05} M ${r * 0.92} ${-r * 0.35} L ${r * 0.98} ${r * 0.05}`} stroke={c} strokeWidth={r * 0.1} opacity={0.5} />
        </g>
      );
    case 'shaggy':
      return (
        <g>
          <path
            d={`${capTop} L ${r * 1.0} ${r * 0.15} L ${r * 0.8} ${-r * 0.25} L ${r * 0.7} ${-r * 0.1} L ${r * 0.52} ${-r * 0.4} L ${r * 0.3} ${-r * 0.2} L ${r * 0.1 + tx} ${-r * 0.42} L ${-r * 0.15 + tx} ${-r * 0.18} L ${-r * 0.35} ${-r * 0.4} L ${-r * 0.55} ${-r * 0.16} L ${-r * 0.75} ${-r * 0.34} L ${-r * 1.0} ${r * 0.15} Z`}
            fill={c}
          />
          <path d={`M ${-r * 0.4} ${-r * 0.9} Q 0 ${-r * 1.0} ${r * 0.35} ${-r * 0.85}`} stroke={lighten(c, 0.2)} strokeWidth={r * 0.05} fill="none" opacity={0.6} />
        </g>
      );
    case 'bun':
      return (
        <g>
          <path d={`${capTop} Q ${r * 0.6} ${-r * 0.7} ${r * 0.04 + tx} ${-r * 0.78} Q ${-r * 0.6} ${-r * 0.7} ${-r * 1.04} ${-r * 0.05} Z`} fill={c} />
          <path d={`M ${tx} ${-r * 1.06} L ${tx * 0.8} ${-r * 0.78}`} stroke={sh} strokeWidth={r * 0.04} />
        </g>
      );
    case 'short':
      return (
        <g>
          <path d={`${capTop} Q ${r * 0.8} ${-r * 0.62} ${r * 0.3 + tx} ${-r * 0.7} Q ${-r * 0.2} ${-r * 0.82} ${-r * 0.6} ${-r * 0.55} Q ${-r * 0.9} ${-r * 0.4} ${-r * 1.04} ${-r * 0.05} Z`} fill={c} />
          <path d={`M ${-r * 0.35} ${-r * 0.95} Q ${-r * 0.3} ${-r * 0.75} ${-r * 0.42} ${-r * 0.62}`} stroke={sh} strokeWidth={r * 0.04} fill="none" />
        </g>
      );
    case 'bald':
      return (
        <g>
          <path d={`M ${-r * 1.04} ${r * 0.15} Q ${-r * 1.12} ${-r * 0.35} ${-r * 0.82} ${-r * 0.52} L ${-r * 0.78} ${r * 0.0} Z`} fill={c} />
          <path d={`M ${r * 1.04} ${r * 0.15} Q ${r * 1.12} ${-r * 0.35} ${r * 0.82} ${-r * 0.52} L ${r * 0.78} ${r * 0.0} Z`} fill={c} />
          <ellipse cx={-r * 0.3} cy={-r * 0.72} rx={r * 0.25} ry={r * 0.1} fill="#fff" opacity={0.35} transform={`rotate(-25 ${-r * 0.3} ${-r * 0.72})`} />
        </g>
      );
    case 'fringe':
      return (
        <g>
          <path
            d={`${capTop} L ${r * 1.02} ${r * 0.2} Q ${r * 0.9} ${-r * 0.2} ${r * 0.55} ${-r * 0.3} Q ${r * 0.1} ${-r * 0.2} ${-r * 0.55 + tx} ${r * 0.02} Q ${-r * 0.3} ${-r * 0.45} ${-r * 1.04} ${-r * 0.05} Z`}
            fill={c}
          />
          <path d={`M ${-r * 0.2} ${-r * 0.9} Q ${r * 0.3} ${-r * 0.75} ${r * 0.6} ${-r * 0.45}`} stroke={lighten(c, 0.25)} strokeWidth={r * 0.05} fill="none" opacity={0.5} />
        </g>
      );
    case 'pigtails':
      return (
        <path
          d={`${capTop} L ${r * 0.95} ${-r * 0.3} Q ${r * 0.5} ${-r * 0.42} ${r * 0.45} ${-r * 0.4} L ${r * 0.3} ${-r * 0.42} L ${r * 0.15} ${-r * 0.4} L ${-r * 0.05} ${-r * 0.42} L ${-r * 0.25} ${-r * 0.4} L ${-r * 0.45} ${-r * 0.42} Q ${-r * 0.5} ${-r * 0.42} ${-r * 0.95} ${-r * 0.3} Z`}
          fill={c}
        />
      );
    case 'bob':
      return (
        <g>
          <path d={`${capTop} L ${r * 1.04} ${r * 0.45} Q ${r * 0.95} ${-r * 0.1} ${r * 0.7} ${-r * 0.38} L ${-r * 0.75} ${-r * 0.38} Q ${-r * 0.95} ${-r * 0.1} ${-r * 1.04} ${r * 0.45} Z`} fill={c} />
        </g>
      );
    case 'ponytail':
      return <path d={`${capTop} Q ${r * 0.5} ${-r * 0.6} 0 ${-r * 0.66} Q ${-r * 0.6} ${-r * 0.55} ${-r * 1.04} ${-r * 0.05} Z`} fill={c} />;
    case 'wrap': {
      const a = accent ?? '#F4A261';
      return (
        <g>
          <path d={`M ${-r * 1.08} ${-r * 0.3} C ${-r * 1.25} ${-r * 1.5} ${r * 1.25} ${-r * 1.5} ${r * 1.08} ${-r * 0.3} Q 0 ${-r * 0.62} ${-r * 1.08} ${-r * 0.3} Z`} fill={a} />
          <path d={`M ${-r * 0.2} ${-r * 1.2} Q ${r * 0.1} ${-r * 1.55} ${r * 0.45} ${-r * 1.25} Q ${r * 0.2} ${-r * 1.1} ${-r * 0.2} ${-r * 1.2} Z`} fill={darken(a, 0.15)} />
          {[
            [-0.6, -0.7],
            [-0.2, -0.95],
            [0.3, -0.9],
            [0.7, -0.62],
            [0, -0.55],
            [-0.75, -0.45],
          ].map(([x, y], i) => (
            <circle key={i} cx={x * r} cy={y * r} r={r * 0.07} fill={i % 2 ? '#2A9D8F' : '#E76F51'} />
          ))}
          <path d={`M ${-r * 1.0} ${-r * 0.3} Q 0 ${-r * 0.6} ${r * 1.0} ${-r * 0.3}`} stroke={darken(a, 0.2)} strokeWidth={r * 0.06} fill="none" />
        </g>
      );
    }
    default:
      return null;
  }
};

/* =========================================================
 * Formes utilitaires (exportées pour les accessoires)
 * ======================================================= */
export const starPath = (cx: number, cy: number, R: number, r: number, n = 5, rot = -90) => {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const rr = i % 2 === 0 ? R : r;
    const a = rad(rot + (i * 180) / n);
    d += `${i === 0 ? 'M' : 'L'} ${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr} `;
  }
  return d + 'Z';
};
export const heartPath = (cx: number, cy: number, s: number) =>
  `M ${cx} ${cy + s * 0.9} C ${cx - s * 1.6} ${cy - s * 0.1} ${cx - s * 0.9} ${cy - s * 1.3} ${cx} ${cy - s * 0.45} C ${cx + s * 0.9} ${cy - s * 1.3} ${cx + s * 1.6} ${cy - s * 0.1} ${cx} ${cy + s * 0.9} Z`;
export const flakePath = (cx: number, cy: number, s: number) => {
  let d = '';
  for (let i = 0; i < 3; i++) {
    const a = rad(i * 60);
    d += `M ${cx - Math.cos(a) * s} ${cy - Math.sin(a) * s} L ${cx + Math.cos(a) * s} ${cy + Math.sin(a) * s} `;
  }
  return d;
};
const zigzag = (x0: number, x1: number, y: number, a: number) => {
  let d = `M ${x0} ${y}`;
  const n = Math.round((x1 - x0) / 16);
  for (let i = 1; i <= n; i++) d += ` L ${x0 + i * 16} ${y + (i % 2 ? -a : a) * 0.5}`;
  return d;
};
export {blob};
