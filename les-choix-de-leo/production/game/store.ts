/*
 * Progression de la classe, gardée dans le navigateur (localStorage).
 * Rien ne quitte l'ordinateur : pas de compte, pas de serveur.
 */
import {CHAPTERS, type Key, type SkillId} from './data';

export type Settings = {
  /** Sous-titres sous les vidéos. */
  captions: boolean;
  /** Enchaîner automatiquement l'étape suivante à la fin d'une vidéo. */
  autoNext: boolean;
  /** Proposer de compter les votes (A, B, C). */
  tally: boolean;
  /** Bruitages de l'interface. */
  sound: boolean;
  /** Musique (accueil, respiration, bilans). */
  music: boolean;
  /** Voix de la narratrice (compte à rebours, consignes). */
  voice: boolean;
  /** Lire automatiquement les réponses et les questions à voix haute. */
  readAloud: boolean;
  /** Nom de la classe (carnet, diplôme). */
  className: string;
};

export type Votes = Record<Key, number>;

export type State = {
  v: 1;
  /** Étapes déjà vues (id → horodatage). */
  seen: Record<string, number>;
  /** Suite choisie par la classe, par chapitre (« ch1 » → « B »). */
  choice: Record<string, Key>;
  /** Votes comptés, par chapitre. */
  votes: Record<string, Votes>;
  /** Notes de l'animateur, par chapitre. */
  notes: Record<string, string>;
  /** Dernière étape affichée (pour « Reprendre »). */
  last: string;
  settings: Settings;
};

const KEY = 'les-choix-de-leo/v1';

const defaults = (): State => ({
  v: 1,
  seen: {},
  choice: {},
  votes: {},
  notes: {},
  last: '',
  settings: {
    captions: true,
    autoNext: true,
    tally: true,
    sound: true,
    music: true,
    voice: true,
    readAloud: false,
    className: '',
  },
});

const load = (): State => {
  const d = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return d;
    const s = JSON.parse(raw) as Partial<State>;
    return {...d, ...s, settings: {...d.settings, ...(s.settings ?? {})}};
  } catch {
    return d;
  }
};

export const state: State = load();

let timer = 0;
export const save = () => {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* navigation privée ou stockage plein : on continue sans sauvegarde */
    }
  }, 150);
};

export const markSeen = (id: string) => {
  state.seen[id] = Date.now();
  state.last = id;
  save();
};

export const isSeen = (id: string) => Boolean(state.seen[id]);

export const resetProgress = () => {
  const keep = state.settings;
  Object.assign(state, defaults(), {settings: keep});
  save();
};

export const choiceFor = (num: number): Key | undefined => state.choice[`ch${num}`];

/** Niveau d'un super-pouvoir : nombre de chapitres terminés (bilan vu) qui l'ont fait travailler. */
export const powerLevel = (id: SkillId): number =>
  CHAPTERS.filter((c) => c.powers.includes(id) && isSeen(`bilan/${c.num}`)).length;

export const hasProgress = () => Object.keys(state.seen).some((k) => k !== 'accueil');
