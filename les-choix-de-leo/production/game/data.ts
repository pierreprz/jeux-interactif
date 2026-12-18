/*
 * Données du jeu : scénario (src/story/story.ts, source unique), minutage des
 * vidéos (build/timings.json, produit par scripts/tl.sh) et enchaînement des étapes.
 */
import {
  CHAPTERS,
  CHARACTERS,
  EPILOGUE,
  PROLOGUE,
  RESOURCES,
  SKILLS,
  SKILL_ORDER,
  type Chapter,
  type CharId,
  type Choice,
  type SkillId,
  type Video,
} from '../src/story/story';
import timingsRaw from '../build/timings.json';

export {CHAPTERS, CHARACTERS, EPILOGUE, PROLOGUE, RESOURCES, SKILLS, SKILL_ORDER};
export type {Chapter, CharId, Choice, SkillId, Video};

export type Key = 'A' | 'B' | 'C';
export const KEYS: Key[] = ['A', 'B', 'C'];
export const KEY_COLORS: Record<Key, string> = {A: '#FF5E5B', B: '#00B4D8', C: '#8E5CF7'};

/* ---------------- Minutage des vidéos ---------------- */

export type Word = [string, number, number];
export type TSeg = {id: string; who: CharId; kind: string | null; start: number; end: number; text: string; words: Word[]};
export type VTiming = {duration: number; segs: TSeg[]; poster: number};
export const TIMINGS = timingsRaw as unknown as Record<string, VTiming>;

export const CHAR_COLORS: Record<string, string> = {
  narr: '#FFFFFF',
  leo: '#FFB020',
  ines: '#2EC4B6',
  sami: '#E63946',
  jade: '#FF7EB6',
  hugo: '#7B61FF',
  yanis: '#FF8A3D',
  theo: '#3DBE8B',
  maman: '#EC4F9C',
  papa: '#4F7BFF',
  mamie: '#8E5CF7',
  fred: '#E5484D',
  lucas: '#00A6C8',
  lily: '#FF9EBB',
  diallo: '#2FA84F',
};

/* ---------------- Vidéos ---------------- */

export type VideoInfo = {
  id: string;
  title: string;
  short: string;
  skills: SkillId[];
  objectif: string;
  ch?: Chapter;
  choice?: Choice;
};

export const VIDEOS: VideoInfo[] = [
  {
    id: PROLOGUE.id,
    title: 'Prologue — Voici Léo',
    short: 'Prologue',
    skills: [],
    objectif: 'Découvrir Léo, ses amis et la règle du jeu : voter avec les doigts au signal « 3, 2, 1 ».',
  },
  ...CHAPTERS.flatMap((ch): VideoInfo[] => [
    {
      id: ch.situation.id,
      title: `Chapitre ${ch.num} — La situation`,
      short: 'La situation',
      skills: ch.situationSkills,
      objectif: ch.pitch,
      ch,
    },
    ...ch.choices.map(
      (c): VideoInfo => ({
        id: c.video.id,
        title: `Chapitre ${ch.num} — Suite ${c.key} : ${c.title}`,
        short: `Suite ${c.key} : ${c.title}`,
        skills: c.skills,
        objectif: c.teacher.objectif,
        ch,
        choice: c,
      }),
    ),
  ]),
  {
    id: EPILOGUE.id,
    title: 'Épilogue — Les super-pouvoirs de Léo',
    short: 'Épilogue',
    skills: [...SKILL_ORDER],
    objectif: 'Faire le bilan des six super-pouvoirs et savoir vers quels adultes se tourner en cas de souci.',
  },
];
export const VIDEO_BY_ID: Record<string, VideoInfo> = Object.fromEntries(VIDEOS.map((v) => [v.id, v]));

export const chapterOf = (num: number): Chapter => CHAPTERS[num - 1];
export const choiceOf = (num: number, key: Key): Choice => chapterOf(num).choices.find((c) => c.key === key)!;
export const videoOfChoice = (num: number, key: Key) => `ch${num}-${key.toLowerCase()}`;

/* ---------------- Étapes ----------------
 * Identifiants (aussi utilisés dans l'adresse : index.html#/vote/1) :
 *   accueil · video/<id> · chapitre/N · vote/N · reflexion/N/X
 *   respiration/N · quiz/N · bilan/N · fin
 */

export type Step =
  | {kind: 'home'}
  | {kind: 'video'; id: string}
  | {kind: 'chapter'; ch: number}
  | {kind: 'vote'; ch: number}
  | {kind: 'reflect'; ch: number; key: Key}
  | {kind: 'breath'; ch: number}
  | {kind: 'quiz'; ch: number}
  | {kind: 'recap'; ch: number}
  | {kind: 'end'};

export const stepId = (s: Step): string => {
  switch (s.kind) {
    case 'home':
      return 'accueil';
    case 'video':
      return `video/${s.id}`;
    case 'chapter':
      return `chapitre/${s.ch}`;
    case 'vote':
      return `vote/${s.ch}`;
    case 'reflect':
      return `reflexion/${s.ch}/${s.key}`;
    case 'breath':
      return `respiration/${s.ch}`;
    case 'quiz':
      return `quiz/${s.ch}`;
    case 'recap':
      return `bilan/${s.ch}`;
    case 'end':
      return 'fin';
  }
};

export const parseStep = (id: string): Step | null => {
  const p = id.replace(/^#?\/?/, '').split('/');
  const n = Number(p[1]);
  const okCh = n >= 1 && n <= CHAPTERS.length;
  switch (p[0]) {
    case 'accueil':
    case '':
      return {kind: 'home'};
    case 'video':
      return VIDEO_BY_ID[p[1]] ? {kind: 'video', id: p[1]} : null;
    case 'chapitre':
      return okCh ? {kind: 'chapter', ch: n} : null;
    case 'vote':
      return okCh ? {kind: 'vote', ch: n} : null;
    case 'reflexion':
      return okCh && KEYS.includes(p[2] as Key) ? {kind: 'reflect', ch: n, key: p[2] as Key} : null;
    case 'respiration':
      return okCh && chapterOf(n).activity === 'respiration' ? {kind: 'breath', ch: n} : null;
    case 'quiz':
      return okCh ? {kind: 'quiz', ch: n} : null;
    case 'bilan':
      return okCh ? {kind: 'recap', ch: n} : null;
    case 'fin':
      return {kind: 'end'};
  }
  return null;
};

/** Chapitre auquel appartient une étape (0 = prologue/accueil, 5 = épilogue/fin). */
export const chapterNumOf = (s: Step): number => {
  switch (s.kind) {
    case 'home':
      return 0;
    case 'end':
      return 5;
    case 'video': {
      if (s.id === PROLOGUE.id) return 0;
      if (s.id === EPILOGUE.id) return 5;
      return VIDEO_BY_ID[s.id]?.ch?.num ?? 0;
    }
    default:
      return s.ch;
  }
};

/** Étape suivante sur le chemin « normal » (le choix de la classe est passé en paramètre). */
export const nextStep = (s: Step, choiceFor: (ch: number) => Key | undefined): Step | null => {
  switch (s.kind) {
    case 'home':
      return {kind: 'video', id: PROLOGUE.id};
    case 'chapter':
      return {kind: 'video', id: chapterOf(s.ch).situation.id};
    case 'vote': {
      const k = choiceFor(s.ch);
      return k ? {kind: 'video', id: videoOfChoice(s.ch, k)} : null;
    }
    case 'reflect':
      return chapterOf(s.ch).activity === 'respiration' ? {kind: 'breath', ch: s.ch} : {kind: 'quiz', ch: s.ch};
    case 'breath':
      return {kind: 'quiz', ch: s.ch};
    case 'quiz':
      return {kind: 'recap', ch: s.ch};
    case 'recap':
      return s.ch < CHAPTERS.length ? {kind: 'chapter', ch: s.ch + 1} : {kind: 'video', id: EPILOGUE.id};
    case 'end':
      return null;
    case 'video': {
      if (s.id === PROLOGUE.id) return {kind: 'chapter', ch: 1};
      if (s.id === EPILOGUE.id) return {kind: 'end'};
      const v = VIDEO_BY_ID[s.id];
      if (!v?.ch) return null;
      if (!v.choice) return {kind: 'vote', ch: v.ch.num};
      return {kind: 'reflect', ch: v.ch.num, key: v.choice.key};
    }
  }
};

/** Étape précédente « logique » (utilisée quand l'historique est vide). */
export const prevStep = (s: Step, choiceFor: (ch: number) => Key | undefined): Step | null => {
  switch (s.kind) {
    case 'home':
      return null;
    case 'chapter':
      return s.ch === 1 ? {kind: 'video', id: PROLOGUE.id} : {kind: 'recap', ch: s.ch - 1};
    case 'vote':
      return {kind: 'video', id: chapterOf(s.ch).situation.id};
    case 'reflect':
      return {kind: 'video', id: videoOfChoice(s.ch, s.key)};
    case 'breath':
      return {kind: 'reflect', ch: s.ch, key: choiceFor(s.ch) ?? 'A'};
    case 'quiz':
      return chapterOf(s.ch).activity === 'respiration'
        ? {kind: 'breath', ch: s.ch}
        : {kind: 'reflect', ch: s.ch, key: choiceFor(s.ch) ?? 'A'};
    case 'recap':
      return {kind: 'quiz', ch: s.ch};
    case 'end':
      return {kind: 'video', id: EPILOGUE.id};
    case 'video': {
      if (s.id === PROLOGUE.id) return {kind: 'home'};
      if (s.id === EPILOGUE.id) return {kind: 'recap', ch: CHAPTERS.length};
      const v = VIDEO_BY_ID[s.id];
      if (!v?.ch) return null;
      if (!v.choice) return {kind: 'chapter', ch: v.ch.num};
      return {kind: 'vote', ch: v.ch.num};
    }
  }
};

/** Libellé court d'une étape (fil d'Ariane, sommaire, carnet). */
export const stepLabel = (s: Step): string => {
  switch (s.kind) {
    case 'home':
      return 'Accueil';
    case 'video':
      return VIDEO_BY_ID[s.id]?.short ?? 'Vidéo';
    case 'chapter':
      return 'Présentation';
    case 'vote':
      return 'Le vote';
    case 'reflect':
      return `Réflexion ${s.key}`;
    case 'breath':
      return 'La respiration de Léo';
    case 'quiz':
      return 'Vrai ou faux ?';
    case 'recap':
      return 'Bilan';
    case 'end':
      return 'Fin';
  }
};

/** Toutes les étapes d'un chapitre, dans l'ordre du sommaire. */
export const chapterSteps = (num: number): Step[] => {
  const ch = chapterOf(num);
  return [
    {kind: 'chapter', ch: num},
    {kind: 'video', id: ch.situation.id},
    {kind: 'vote', ch: num},
    ...ch.choices.flatMap((c): Step[] => [
      {kind: 'video', id: c.video.id},
      {kind: 'reflect', ch: num, key: c.key},
    ]),
    ...(ch.activity === 'respiration' ? [{kind: 'breath', ch: num} as Step] : []),
    {kind: 'quiz', ch: num},
    {kind: 'recap', ch: num},
  ];
};

/* ---------------- Sources (espace animateur) ---------------- */

export const SOURCES: {name: string; detail: string}[] = [
  {
    name: 'Santé publique France — Les compétences psychosociales (2022)',
    detail: 'Cadre de référence des CPS : compétences cognitives, émotionnelles et sociales. santepubliquefrance.fr',
  },
  {
    name: 'OFDT — Enquête EnCLASS 2022',
    detail: 'Usages de tabac, d’alcool et d’écrans chez les collégiens et lycéens. ofdt.fr',
  },
  {
    name: 'Loi visant à interdire les puffs (février 2025)',
    detail: 'Interdiction de la vente et de la distribution des dispositifs de vapotage à usage unique (« puffs ») en France. vie-publique.fr',
  },
  {
    name: 'Anses — Boissons dites « énergisantes »',
    detail: 'Avis et recommandations : déconseillées aux enfants et adolescents (caféine). anses.fr',
  },
  {
    name: 'EFSA — Avis scientifique sur la sécurité de la caféine (2015)',
    detail: 'Repère : 3 mg de caféine par kg de poids corporel et par jour au maximum pour un enfant. efsa.europa.eu',
  },
  {
    name: 'Code de la santé publique, art. L3342-1',
    detail: 'Vente d’alcool interdite aux mineurs. legifrance.gouv.fr',
  },
  {
    name: 'Fil Santé Jeunes — 0 800 235 236',
    detail: 'Écoute gratuite et anonyme pour les 12-25 ans. filsantejeunes.com',
  },
  {
    name: '3018 — e-Enfance',
    detail: 'Numéro national contre les violences numériques et le cyberharcèlement. e-enfance.org',
  },
  {
    name: 'Mallette des parents (ministère de l’Éducation nationale)',
    detail: 'Ressources pour accompagner les enfants sur les écrans, le sommeil et la santé. mallettedesparents.education.gouv.fr',
  },
];
