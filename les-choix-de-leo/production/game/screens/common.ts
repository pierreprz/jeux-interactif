/*
 * Éléments communs aux écrans : fonds animés, carte des chapitres, en-têtes.
 */
import {goId} from '../app';
import {CHAPTERS, type Key} from '../data';
import {h, ICON, raw, starPath, tone} from '../dom';
import {choiceFor, isSeen} from '../store';

/** Générateur pseudo-aléatoire déterministe (mêmes décors à chaque affichage). */
export const rng = (seed: string) => {
  let x = 2166136261;
  for (let i = 0; i < seed.length; i++) x = Math.imul(x ^ seed.charCodeAt(i), 16777619);
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 100000) / 100000;
  };
};

/** Petites formes qui flottent doucement (étoiles, bulles, anneaux, croix). */
export const deco = (seed: string, n = 16) => {
  const r = rng(seed);
  const shapes = [] as HTMLElement[];
  for (let i = 0; i < n; i++) {
    const kind = ['circle', 'ring', 'star', 'plus', 'circle', 'ring'][Math.floor(r() * 6)];
    const size = 18 + r() * 70;
    const style = `left:${(r() * 100).toFixed(1)}%;top:${(r() * 100).toFixed(1)}%;--sz:${size.toFixed(0)}px;--rot:${(r() * 360).toFixed(0)}deg;--dur:${(10 + r() * 14).toFixed(1)}s;--del:${(-r() * 20).toFixed(1)}s;--o:${(0.1 + r() * 0.22).toFixed(2)}`;
    const el =
      kind === 'star'
        ? h('span.dc.dc-star', {style}, raw(`<svg viewBox="-50 -50 100 100"><path d="${starPath(0, 0, 48, 20)}" fill="currentColor"/></svg>`))
        : h(`span.dc.dc-${kind}`, {style});
    shapes.push(el);
  }
  return h('div.deco', {'aria-hidden': 'true'}, shapes);
};

/** Fond « rayons de soleil » aux couleurs du chapitre. */
export const backdrop = (c: string, d: string, seed: string, opts: {rays?: boolean; n?: number} = {}) =>
  h('div.backdrop', {style: tone(c, d)}, opts.rays === false ? null : h('div.bd-rays'), h('div.bd-glow'), deco(seed, opts.n ?? 16));

/** Carte des 4 chapitres (progression). */
export const chapterMap = (current: number, opts: {compact?: boolean; clickable?: boolean} = {}) =>
  h(
    'nav.chap-map',
    {class: opts.compact ? 'compact' : '', 'aria-label': 'Chapitres'},
    h('div.cm-line'),
    CHAPTERS.map((ch) => {
      const done = isSeen(`bilan/${ch.num}`);
      const k: Key | undefined = choiceFor(ch.num);
      const node = h(
        opts.clickable ? 'button.cm-node' : 'div.cm-node',
        {
          class: [ch.num === current ? 'current' : '', done ? 'done' : ''].join(' '),
          style: tone(ch.color, ch.colorDark),
          type: opts.clickable ? 'button' : undefined,
          title: `Chapitre ${ch.num} — ${ch.title}`,
          onclick: opts.clickable ? () => goId(`chapitre/${ch.num}`) : undefined,
        },
        h('span.cm-dot', null, done ? raw(ICON.check, 'ico') : String(ch.num)),
        h('span.cm-txt', null, h('span.cm-title', null, ch.title), h('span.cm-theme', null, ch.theme)),
        k ? h('span.cm-choice', {title: `Choix de la classe : ${k}`}, k) : null,
      );
      return node;
    }),
  );

/** Titre d'écran : petite étiquette + grand titre. */
export const heading = (kicker: string, title: string, cls = '') =>
  h('header.heading', {class: cls}, kicker ? h('div.kicker', null, kicker) : null, h('h1.title', null, title));

/** Bouton « lire à voix haute ». */
export const readBtn = (onclick: () => void, label = 'Écouter') =>
  h('button.btn.btn-read', {type: 'button', onclick, title: 'Lire à voix haute'}, raw(ICON.speaker, 'ico'), h('span', null, label));

/** Confettis (CSS) qui tombent une fois. */
export const confetti = (seed: string, n = 70) => {
  const r = rng(seed);
  const colors = ['#FF5E5B', '#00B4D8', '#8E5CF7', '#FFD45C', '#3DDC97', '#FF7EB6', '#FFFFFF'];
  return h(
    'div.confetti',
    {'aria-hidden': 'true'},
    Array.from({length: n}, () =>
      h('span.cf', {
        style: `left:${(r() * 100).toFixed(1)}%;--c:${colors[Math.floor(r() * colors.length)]};--w:${(10 + r() * 14).toFixed(0)}px;--h:${(14 + r() * 18).toFixed(0)}px;--dur:${(2.6 + r() * 2.4).toFixed(2)}s;--del:${(r() * 1.4).toFixed(2)}s;--dx:${((r() - 0.5) * 300).toFixed(0)}px;--rot:${(r() * 720 - 360).toFixed(0)}deg`,
      }),
    ),
  );
};
