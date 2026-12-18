/*
 * Cœur de l'application : la scène 1920×1080 mise à l'échelle de l'écran,
 * la navigation entre étapes (avec transitions) et l'historique.
 */
import {hush, sfx} from './audio';
import {chapterNumOf, chapterOf, nextStep, parseStep, prevStep, stepId, type Step} from './data';
import {h, tone} from './dom';
import {choiceFor, markSeen} from './store';

export interface Screen {
  el: HTMLElement;
  /** « Suivant » (clavier, télécommande) : true si l'écran l'a géré lui-même. */
  next?(): boolean;
  /** « Précédent » : true si l'écran l'a géré lui-même. */
  prev?(): boolean;
  /** Touche propre à l'écran : true si elle a été utilisée. */
  onKey?(e: KeyboardEvent): boolean;
  /** Une fenêtre (sommaire, animateur…) s'ouvre ou se ferme par-dessus. */
  onOverlay?(open: boolean): void;
  /** Appelé après l'affichage (fin de la transition). */
  shown?(): void;
  destroy?(): void;
  /** Interface qui s'efface quand la souris ne bouge pas (vidéos). */
  immersive?: boolean;
}

type Factory = (s: Step) => Screen;

export const W = 1920;
export const H = 1080;

export const app = {
  stage: null as unknown as HTMLElement,
  layer: null as unknown as HTMLElement,
  step: {kind: 'home'} as Step,
  screen: null as Screen | null,
  history: [] as Step[],
  factory: null as unknown as Factory,
  listeners: [] as ((s: Step) => void)[],
  busy: false,
  /** Sens de la dernière navigation (-1 : retour en arrière). */
  dir: 1 as 1 | -1,
};

export const onStep = (fn: (s: Step) => void) => app.listeners.push(fn);

/** Couleurs d'ambiance d'une étape (chapitre, prologue, épilogue). */
export const themeOf = (s: Step): {c: string; d: string} => {
  const n = chapterNumOf(s);
  if (n === 0) return {c: '#4F8BFF', d: '#1B2470'};
  if (n === 5) return {c: '#8E5CF7', d: '#2A1660'};
  const ch = chapterOf(n);
  return {c: ch.color, d: ch.colorDark};
};

/* ---------------- Mise à l'échelle ---------------- */

export const fit = () => {
  const s = Math.min(window.innerWidth / W, window.innerHeight / H);
  app.stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  document.documentElement.style.setProperty('--scale', String(s));
};

/* ---------------- Navigation ---------------- */

let queued: [Step, GoOpts] | null = null;

type GoOpts = {push?: boolean; dir?: 1 | -1; anim?: 'wipe' | 'slide' | 'none'};

const animFor = (from: Step, to: Step, dir: 1 | -1): GoOpts['anim'] => {
  if (to.kind === 'chapter' && dir === 1) return 'wipe';
  if (to.kind === 'end' || (to.kind === 'video' && to.id === 'epilogue' && dir === 1)) return 'wipe';
  if (from.kind === 'home' || to.kind === 'home') return 'wipe';
  return 'slide';
};

const wipe = (color: string, label: string) => {
  const el = h(
    'div.wipe',
    {style: tone(color)},
    h('div.wipe-band.b1'),
    h('div.wipe-band.b2'),
    h('div.wipe-band.b3'),
    label ? h('div.wipe-label', null, label) : null,
  );
  app.stage.append(el);
  return el;
};

export const go = async (to: Step, opts: GoOpts = {}) => {
  if (app.busy) {
    queued = [to, opts];
    return;
  }
  const from = app.step;
  const dir = opts.dir ?? 1;
  app.dir = dir;
  const push = opts.push ?? true;
  const anim = opts.anim ?? (app.screen ? animFor(from, to, dir) : 'none');
  hush();
  app.busy = true;
  if (push && app.screen && stepId(from) !== stepId(to)) {
    app.history.push(from);
    if (app.history.length > 80) app.history.shift();
  }
  const old = app.screen;
  old?.destroy?.();

  const make = () => {
    const sc = app.factory(to);
    app.step = to;
    app.screen = sc;
    sc.el.classList.add('screen');
    if (sc.immersive) app.stage.classList.add('immersive');
    else app.stage.classList.remove('immersive');
    const id = stepId(to);
    markSeen(id);
    try {
      history.replaceState(null, '', `#/${id}`);
    } catch {
      /* file:// sous certains navigateurs */
    }
    for (const fn of app.listeners) fn(to);
    return sc;
  };

  if (anim === 'wipe') {
    const t = themeOf(to);
    const n = chapterNumOf(to);
    const label = to.kind === 'chapter' ? `Chapitre ${n}` : to.kind === 'end' ? 'Bravo !' : to.kind === 'video' && to.id === 'epilogue' ? 'Épilogue' : '';
    const w = wipe(t.c, label);
    sfx('whoosh', 0.35);
    await sleep(520);
    old?.el.remove();
    const sc = make();
    app.layer.append(sc.el);
    await sleep(label ? 520 : 120);
    w.classList.add('out');
    await sleep(560);
    w.remove();
    app.busy = false;
    sc.shown?.();
  } else if (anim === 'slide' && old) {
    const sc = make();
    sc.el.classList.add(dir === 1 ? 'enter-r' : 'enter-l');
    old.el.classList.add(dir === 1 ? 'leave-l' : 'leave-r');
    app.layer.append(sc.el);
    await sleep(420);
    old.el.remove();
    sc.el.classList.remove('enter-r', 'enter-l');
    app.busy = false;
    sc.shown?.();
  } else {
    old?.el.remove();
    const sc = make();
    app.layer.append(sc.el);
    app.busy = false;
    sc.shown?.();
  }
  if (queued) {
    const [s, o] = queued;
    queued = null;
    void go(s, o);
  }
};

export const goId = (id: string, opts: GoOpts = {}) => {
  const s = parseStep(id);
  if (s) void go(s, opts);
};

export const next = () => {
  if (app.busy) return;
  if (app.screen?.next?.()) return;
  const n = nextStep(app.step, choiceFor);
  if (n) void go(n, {dir: 1});
};

export const prev = () => {
  if (app.busy) return;
  if (app.screen?.prev?.()) return;
  const back = app.history.pop();
  const p = back ?? prevStep(app.step, choiceFor);
  if (p) void go(p, {dir: -1, push: false});
};

/** Étape suivante « normale » (sans passer par l'écran courant). */
export const forward = () => {
  const n = nextStep(app.step, choiceFor);
  if (n) void go(n, {dir: 1});
};

export const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
