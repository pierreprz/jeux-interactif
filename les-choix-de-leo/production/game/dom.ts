/*
 * Petits outils DOM et composants visuels partagés (badges, boutons, icônes).
 */
import {KEY_COLORS, SKILLS, type Key, type SkillId} from './data';

type Child = Node | string | number | null | undefined | false | Child[];
type Attrs = Record<string, unknown> & {class?: string; style?: string | Partial<CSSStyleDeclaration>};

/** Crée un élément : h('div.card.big', {onclick}, 'texte', autreElement). */
export function h<K extends keyof HTMLElementTagNameMap>(sel: K | `${K}.${string}` | `${K}#${string}`, attrs?: Attrs | null, ...kids: Child[]): HTMLElementTagNameMap[K];
export function h(sel: string, attrs?: Attrs | null, ...kids: Child[]): HTMLElement;
export function h(sel: string, attrs?: Attrs | null, ...kids: Child[]): HTMLElement {
  const [tagId, ...classes] = sel.split('.');
  const [tag, id] = tagId.split('#');
  const el = document.createElement(tag || 'div');
  if (id) el.id = id;
  if (classes.length) el.className = classes.join(' ');
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') el.className = [el.className, v as string].filter(Boolean).join(' ');
      else if (k === 'style') {
        if (typeof v === 'string') el.style.cssText = v;
        else Object.assign(el.style, v);
      } else if (k === 'html') el.innerHTML = v as string;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v as EventListener);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, String(v));
    }
  }
  add(el, kids);
  return el;
}

export const add = (el: Element, kids: Child[]) => {
  for (const k of kids.flat(Infinity as 1) as Child[]) {
    if (k === null || k === undefined || k === false) continue;
    el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
  return el;
};

/** Élément à partir de code SVG/HTML. */
export const raw = (html: string, cls = ''): HTMLElement => {
  const el = document.createElement('span');
  el.className = `raw ${cls}`.trim();
  el.innerHTML = html;
  return el;
};

export const clear = (el: Element) => {
  while (el.firstChild) el.removeChild(el.firstChild);
};

/** Remplace le contenu d'un élément (les valeurs nulles sont ignorées). */
export const fill = (el: Element, ...kids: Child[]) => {
  clear(el);
  return add(el, kids);
};

export const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

/* ---------------- Couleurs ---------------- */

const hex = (c: string) => {
  const n = parseInt(c.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number) => {
  const [r1, g1, b1] = hex(a);
  const [r2, g2, b2] = hex(b);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
};
export const lighten = (c: string, t: number) => mix(c, '#FFFFFF', t);
export const darken = (c: string, t: number) => mix(c, '#000000', t);
export const alpha = (c: string, a: number) => {
  const [r, g, b] = hex(c);
  return `rgba(${r},${g},${b},${a})`;
};

/** Variables CSS d'une couleur d'ambiance (sans color-mix, pour les navigateurs plus anciens). */
export const tone = (c: string, d?: string) =>
  `--c:${c};--d:${d ?? darken(c, 0.5)};--cl:${lighten(c, 0.42)};--cd:${darken(c, 0.32)}`;
export const keyTone = (k: Key) => {
  const c = KEY_COLORS[k];
  return `--k:${c};--kd:${darken(c, 0.32)};--kl:${lighten(c, 0.85)}`;
};

/* ---------------- Formes ---------------- */

const rad = (d: number) => (d * Math.PI) / 180;
export const starPath = (cx: number, cy: number, R: number, r: number, n = 5, rot = -90) => {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const rr = i % 2 === 0 ? R : r;
    const a = rad(rot + (i * 180) / n);
    d += `${i === 0 ? 'M' : 'L'} ${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)} `;
  }
  return d + 'Z';
};
export const heartPath = (cx: number, cy: number, s: number) =>
  `M ${cx} ${cy + s * 0.9} C ${cx - s * 1.6} ${cy - s * 0.1} ${cx - s * 0.9} ${cy - s * 1.3} ${cx} ${cy - s * 0.45} C ${cx + s * 0.9} ${cy - s * 1.3} ${cx + s * 1.6} ${cy - s * 0.1} ${cx} ${cy + s * 0.9} Z`;

/** Icône d'une compétence (mêmes dessins que dans les vidéos). */
export const skillIconSvg = (id: SkillId, c = '#FFFFFF') => {
  const dots = 'rgba(0,0,0,0.25)';
  const body: Record<SkillId, string> = {
    pression: `<path d="M 0 -36 L 30 -24 Q 30 18 0 38 Q -30 18 -30 -24 Z" fill="${c}"/>`,
    emotions:
      `<circle cx="-10" cy="-10" r="18" fill="${c}"/>` +
      Array.from({length: 8}, (_, i) => `<rect x="-12" y="-40" width="4" height="10" rx="2" fill="${c}" transform="rotate(${i * 45} -10 -10)"/>`).join('') +
      `<path d="M -14 30 Q -26 30 -26 18 Q -26 4 -10 6 Q -4 -8 12 -6 Q 28 -6 28 10 Q 40 12 38 24 Q 36 32 26 32 Z" fill="${c}" opacity="0.92"/>`,
    confiance: `<path d="${starPath(0, 2, 40, 17)}" fill="${c}"/>`,
    critique:
      `<circle cx="-6" cy="-6" r="24" fill="none" stroke="${c}" stroke-width="10"/>` +
      `<rect x="10" y="10" width="12" height="32" rx="6" fill="${c}" transform="rotate(-45 16 26)"/>`,
    communiquer:
      `<path d="M -36 -26 Q -36 -36 -26 -36 L 26 -36 Q 36 -36 36 -26 L 36 10 Q 36 20 26 20 L -6 20 L -24 36 L -20 20 L -26 20 Q -36 20 -36 10 Z" fill="${c}"/>` +
      `<circle cx="-14" cy="-8" r="5" fill="${dots}"/><circle cx="0" cy="-8" r="5" fill="${dots}"/><circle cx="14" cy="-8" r="5" fill="${dots}"/>`,
    aide: `<path d="${heartPath(0, -6, 18)}" fill="${c}"/><path d="M -40 26 Q -20 12 0 22 Q 20 12 40 26 L 40 38 L -40 38 Z" fill="${c}" opacity="0.9"/>`,
  };
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true">${body[id]}</svg>`;
};

/** Main qui montre 1, 2 ou 3 doigts. */
export const handSvg = (n: 1 | 2 | 3, skin = '#F5C9A3') => {
  const sh = darken(skin, 0.18);
  const st = darken(skin, 0.35);
  const up = [true, n >= 2, n >= 3, false];
  const fingers = [-45, -15, 15, 45]
    .map((x, i) => {
      const hh = up[i] ? [118, 128, 118, 96][i] : 40;
      return `<rect x="${x - 15}" y="${-20 - hh}" width="30" height="${hh + 30}" rx="15" fill="${up[i] ? skin : sh}" stroke="${st}" stroke-width="4"/>`;
    })
    .join('');
  return `<svg viewBox="-100 -150 200 250" aria-hidden="true">${fingers}<path d="M -66 -20 Q -70 70 -10 90 L 30 90 Q 72 70 66 -20 Z" fill="${skin}" stroke="${st}" stroke-width="4"/><path d="M -66 10 Q -96 -10 -82 -40 Q -60 -40 -40 0 Z" fill="${skin}" stroke="${st}" stroke-width="4"/><rect x="-56" y="88" width="102" height="34" rx="12" fill="#FFC233"/></svg>`;
};

/** Pouce levé (vrai) ou baissé (faux). */
export const thumbSvg = (upward: boolean, skin = '#F5C9A3') => {
  const st = darken(skin, 0.35);
  const g = `<g transform="${upward ? '' : 'rotate(180)'}"><rect x="-46" y="-10" width="92" height="84" rx="26" fill="${skin}" stroke="${st}" stroke-width="5"/><rect x="-22" y="-88" width="36" height="96" rx="18" fill="${skin}" stroke="${st}" stroke-width="5"/>${[8, 30, 52].map((y) => `<path d="M -46 ${y} L -10 ${y}" stroke="${st}" stroke-width="4" stroke-linecap="round"/>`).join('')}<rect x="-62" y="-14" width="22" height="92" rx="9" fill="${upward ? '#2FA84F' : '#FF8A3D'}"/></g>`;
  return `<svg viewBox="-100 -100 200 200" aria-hidden="true">${g}</svg>`;
};

/* ---------------- Composants ---------------- */

export const letterBadge = (k: Key, size = 120) =>
  h(
    'span.letter',
    {style: `--c:${KEY_COLORS[k]};--c2:${darken(KEY_COLORS[k], 0.35)};--c3:${lighten(KEY_COLORS[k], 0.3)};--s:${size}px`},
    k,
  );

export const powerBadge = (id: SkillId, size = 150, opts: {label?: boolean; level?: number; locked?: boolean} = {}) => {
  const sk = SKILLS[id];
  return h(
    'span.power',
    {
      class: opts.locked ? 'locked' : '',
      style: `--c:${sk.color};--c2:${darken(sk.color, 0.4)};--c3:${lighten(sk.color, 0.35)};--s:${size}px`,
      title: `${sk.power} — ${sk.label}`,
    },
    h('span.power-disc', null, raw(skillIconSvg(id))),
    opts.level && opts.level > 1 ? h('span.power-level', null, `niv. ${opts.level}`) : null,
    opts.label === false ? null : h('span.power-name', null, sk.power),
  );
};

/** Pastille « compétence » compacte (icône + nom court). */
export const skillChip = (id: SkillId) => {
  const sk = SKILLS[id];
  return h('span.skill-chip', {style: `--c:${sk.color};--c2:${darken(sk.color, 0.3)}`, title: sk.label}, h('span.skill-ico', null, raw(skillIconSvg(id))), sk.short);
};

export const sprite = (name: string, cls = '') => h('img.sprite', {src: `assets/img/${name}.png`, alt: '', class: cls, draggable: 'false'});

export const btn = (label: Child, onclick: (e: MouseEvent) => void, cls = '', attrs: Attrs = {}) =>
  h('button.btn', {type: 'button', class: cls, onclick, ...attrs}, label);

/* ---------------- Icônes (traits) ---------------- */

const I = (d: string, extra = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}${extra}</svg>`;

export const ICON = {
  home: I('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>'),
  list: I('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor"/>'),
  book: I('<path d="M4 4h10a4 4 0 014 4v12H8a4 4 0 01-4-4z"/><path d="M8 4v12a4 4 0 004 4"/>'),
  teacher: I('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/><path d="M22 9v6"/>'),
  cc: I('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 10.2a2.4 2.4 0 100 3.6M17 10.2a2.4 2.4 0 100 3.6"/>'),
  sound: I('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>'),
  mute: I('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>'),
  full: I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  exitFull: I('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'),
  heart: I(`<path d="${heartPath(12, 12.5, 6.2)}"/>`),
  help: I('<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.5a2.6 2.6 0 115 1c-.6 1.2-2.5 1.6-2.5 3.2"/><circle cx="12" cy="17.2" r="0.9" fill="currentColor"/>'),
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/></svg>',
  back10: I('<path d="M3.5 12a8.5 8.5 0 102.5-6"/><path d="M3 3v5h5"/>', '<text x="12.2" y="15.6" text-anchor="middle" font-size="7.5" font-weight="800" fill="currentColor" stroke="none" font-family="Fredoka, sans-serif">10</text>'),
  skip: I('<path d="M5 5l9 7-9 7z" fill="currentColor"/><path d="M18 5v14"/>'),
  replay: I('<path d="M3.5 12a8.5 8.5 0 102.5-6"/><path d="M3 3v5h5"/>'),
  next: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  prev: I('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  speaker: I('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7"/>'),
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
  print: I('<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>'),
  check: I('<path d="M5 12.5l4.5 4.5L19 7"/>'),
  eye: I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  lock: I('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'),
  vote: I('<path d="M8 13V5.5a1.5 1.5 0 013 0V12"/><path d="M11 11.5V4.5a1.5 1.5 0 013 0V12"/><path d="M14 11.5V6a1.5 1.5 0 013 0v7.5c0 4-2.5 7-6.5 7-3 0-4.5-1.5-6-4L3 13a1.5 1.5 0 012.5-1.5L8 14"/>'),
  bubble: I('<path d="M4 5h16v11H9l-5 4z"/>'),
  breath: I('<path d="M3 8h10a3 3 0 10-3-3"/><path d="M3 12h15a3 3 0 11-3 3"/><path d="M3 16h7"/>'),
  quiz: I('<path d="M5 12.5l4.5 4.5L19 7"/>'),
  star: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${starPath(12, 12.5, 10, 4.3)}" fill="currentColor"/></svg>`,
  film: I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>'),
  flag: I('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
  gear: I('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'),
  keyboard: I('<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7 14h10"/>'),
  grid: I('<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>'),
  phone: I('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/>'),
};

export const icon = (name: keyof typeof ICON, cls = '') => raw(ICON[name], `ico ${cls}`);
