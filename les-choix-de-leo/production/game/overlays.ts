/*
 * Fenêtres par-dessus le jeu : sommaire, espace animateur, carnet de route,
 * ressources (numéros d'aide) et aide.
 */
import {app, go} from './app';
import {sfx} from './audio';
import {
  CHAPTERS,
  chapterSteps,
  choiceOf,
  EPILOGUE,
  KEYS,
  PROLOGUE,
  RESOURCES,
  SKILL_ORDER,
  SKILLS,
  SOURCES,
  stepId,
  TIMINGS,
  VIDEOS,
  videoOfChoice,
  type Step,
} from './data';
import {btn, h, icon, ICON, keyTone, letterBadge, powerBadge, raw, skillIconSvg, sprite, tone} from './dom';
import {printLog, printTeacherGuide} from './print';
import {choiceFor, isSeen, resetProgress, save, state} from './store';
import {askConfirm} from './dialog';

export type OverlayName = 'sommaire' | 'animateur' | 'carnet' | 'ressources' | 'aide';

let current: {name: OverlayName; el: HTMLElement} | null = null;
const listeners: ((name: OverlayName | null) => void)[] = [];
export const onOverlayChange = (fn: (name: OverlayName | null) => void) => listeners.push(fn);
export const currentOverlay = () => current?.name ?? null;

const fmtDur = (s: number) => (s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, '0')}`);

export const closeOverlay = () => {
  if (!current) return;
  const el = current.el;
  current = null;
  el.classList.add('closing');
  window.setTimeout(() => el.remove(), 220);
  app.screen?.onOverlay?.(false);
  for (const fn of listeners) fn(null);
};

export const openOverlay = (name: OverlayName, tab?: string) => {
  if (current?.name === name && !tab) return;
  const had = Boolean(current);
  if (current) {
    current.el.remove();
    current = null;
  }
  const {title, body, wide, actions} = BUILDERS[name](tab);
  const panel = h(
    'div.ov-panel',
    {class: `ov-${name}${wide ? ' wide' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title},
    h('header.ov-head', null, h('h2.ov-title', null, title), h('div.ov-actions', null, actions ?? null), btn(icon('close'), () => closeOverlay(), 'ov-close', {title: 'Fermer (Échap)', 'aria-label': 'Fermer'})),
    body,
  );
  const el = h('div.ov', {onclick: (e: MouseEvent) => e.target === el && closeOverlay()}, panel);
  app.stage.append(el);
  current = {name, el};
  if (!had) app.screen?.onOverlay?.(true);
  sfx('pop', 0.25);
  for (const fn of listeners) fn(name);
  (panel.querySelector('.ov-focus') as HTMLElement | null)?.focus();
};

export const toggleOverlay = (name: OverlayName) => (current?.name === name ? closeOverlay() : openOverlay(name));

type Built = {title: string; body: HTMLElement; wide?: boolean; actions?: HTMLElement[]};

/* ======================= Sommaire ======================= */

const STEP_ICON: Record<Step['kind'], keyof typeof ICON> = {
  home: 'home',
  video: 'play',
  chapter: 'flag',
  vote: 'vote',
  reflect: 'bubble',
  breath: 'breath',
  quiz: 'quiz',
  recap: 'star',
  end: 'star',
};

const stepItem = (s: Step, label: string, extra?: HTMLElement | null) => {
  const id = stepId(s);
  const here = stepId(app.step) === id;
  return h(
    'button.sm-item',
    {
      type: 'button',
      class: [here ? 'here' : '', isSeen(id) ? 'seen' : '', `k-${s.kind}`].join(' '),
      onclick: () => {
        closeOverlay();
        void go(s);
      },
    },
    h('span.sm-ico', null, raw(ICON[STEP_ICON[s.kind]], 'ico')),
    extra ?? null,
    h('span.sm-label', null, label),
    isSeen(id) ? h('span.sm-check', {title: 'Déjà vu'}, raw(ICON.check, 'ico')) : null,
  );
};

const buildSommaire = (): Built => {
  const col = (cls: string, color: string, head: HTMLElement[], items: HTMLElement[]) =>
    h('div.sm-col', {class: cls, style: tone(color)}, h('div.sm-head', null, head), h('div.sm-items', null, items));

  const cols = [
    col('', '#4F8BFF', [h('span.sm-num', null, '★'), h('span.sm-ct', null, 'Prologue')], [
      stepItem({kind: 'home'}, 'Accueil'),
      stepItem({kind: 'video', id: PROLOGUE.id}, 'Voici Léo (vidéo)'),
    ]),
    ...CHAPTERS.map((ch) =>
      col('', ch.color, [h('span.sm-num', null, String(ch.num)), h('span.sm-ct', null, ch.title), h('span.sm-theme', null, ch.theme)],
        chapterSteps(ch.num).map((s) => {
          if (s.kind === 'video' && s.id !== ch.situation.id) {
            const c = ch.choices.find((cc) => cc.video.id === s.id)!;
            return stepItem(s, c.title, letterBadge(c.key, 30));
          }
          if (s.kind === 'reflect') return stepItem(s, `Réflexion après ${s.key}`);
          if (s.kind === 'video') return stepItem(s, 'La situation (vidéo)');
          const labels: Partial<Record<Step['kind'], string>> = {chapter: 'Présentation', vote: 'Le vote 3, 2, 1', breath: 'La respiration de Léo', quiz: 'Vrai ou faux ?', recap: 'Bilan et super-pouvoirs'};
          return stepItem(s, labels[s.kind] ?? '');
        }),
      ),
    ),
    col('', '#8E5CF7', [h('span.sm-num', null, '★'), h('span.sm-ct', null, 'Épilogue')], [
      stepItem({kind: 'video', id: EPILOGUE.id}, 'Les super-pouvoirs (vidéo)'),
      stepItem({kind: 'end'}, 'Fin et diplôme'),
    ]),
  ];
  return {
    title: 'Sommaire',
    wide: true,
    body: h('div.ov-body.sm', null, h('p.ov-intro', null, 'Cliquez sur une étape pour y aller directement. Les étapes déjà vues sont cochées.'), h('div.sm-cols', null, cols)),
  };
};

/* ======================= Espace animateur ======================= */

const TABS: [string, string, keyof typeof ICON][] = [
  ['competences', 'Compétences par vidéo', 'grid'],
  ['deroule', 'Déroulé et pistes', 'flag'],
  ['cps', 'Les 6 compétences', 'star'],
  ['ressources', 'Ressources et sources', 'heart'],
  ['reglages', 'Réglages', 'gear'],
  ['raccourcis', 'Raccourcis clavier', 'keyboard'],
];

const matrix = () => {
  const headCells = SKILL_ORDER.map((id) =>
    h('th.mx-skill', {style: tone(SKILLS[id].color), title: SKILLS[id].label}, h('span.mx-ico', null, raw(skillIconSvg(id))), h('span.mx-sk', null, SKILLS[id].short)),
  );
  const rows: HTMLElement[] = [];
  let group = '';
  for (const v of VIDEOS) {
    const g = v.ch ? `Chapitre ${v.ch.num} — ${v.ch.title} (${v.ch.theme})` : v.id === PROLOGUE.id ? 'Prologue' : 'Épilogue';
    if (g !== group) {
      group = g;
      rows.push(h('tr.mx-group', {style: tone(v.ch?.color ?? (v.id === PROLOGUE.id ? '#4F8BFF' : '#8E5CF7'))}, h('td', {colspan: String(3 + SKILL_ORDER.length)}, g)));
    }
    rows.push(
      h(
        'tr.mx-row',
        {
          onclick: () => {
            closeOverlay();
            void go({kind: 'video', id: v.id});
          },
          title: 'Aller à cette vidéo',
        },
        h('td.mx-title', null, v.choice ? letterBadge(v.choice.key, 30) : null, h('span', null, v.choice ? v.choice.title : v.short)),
        h('td.mx-dur', null, TIMINGS[v.id] ? fmtDur(TIMINGS[v.id].duration) : ''),
        SKILL_ORDER.map((id) => h('td.mx-cell', {style: `--c:${SKILLS[id].color}`}, v.skills.includes(id) ? h('span.mx-dot', {title: SKILLS[id].label}, raw(skillIconSvg(id))) : null)),
        h('td.mx-obj', null, v.objectif),
      ),
    );
  }
  const totals = SKILL_ORDER.map((id) => h('td.mx-total', null, String(VIDEOS.filter((v) => v.skills.includes(id)).length)));
  return h(
    'div.mx-wrap',
    null,
    h('p.ov-intro', null, 'Chaque vidéo met en jeu une ou plusieurs compétences psychosociales (les « super-pouvoirs » de Léo). Cliquez sur une ligne pour lancer la vidéo.'),
    h(
      'table.mx',
      null,
      h('thead', null, h('tr', null, h('th.mx-th-title', null, 'Vidéo'), h('th', null, 'Durée'), headCells, h('th.mx-th-obj', null, 'Objectif pour l’animateur'))),
      h('tbody', null, rows),
      h('tfoot', null, h('tr', null, h('td', null, 'Nombre de vidéos'), h('td'), totals, h('td'))),
    ),
  );
};

const deroule = () =>
  h(
    'div.dr',
    null,
    h(
      'div.dr-intro',
      null,
      h('p', null, 'Durée totale : environ 1 h 30 à 2 h, à répartir en plusieurs séances (un chapitre par séance de 20 à 30 minutes, par exemple). Chaque chapitre se joue en entier en suivant le bouton « Continuer ».'),
      h('ol', null, [
        'La situation (vidéo) : Léo fait face à un choix.',
        'Le vote : lisez les réponses A, B, C, puis lancez « 3, 2, 1 ». Chacun montre 1, 2 ou 3 doigts.',
        'Parole aux élèves : quelques élèves expliquent leur choix. Pas de bonne ou de mauvaise réponse.',
        'La suite choisie (vidéo), puis la question de réflexion. Vous pouvez regarder les autres suites.',
        'Vrai ou faux ? : trois affirmations, vote avec le pouce.',
        'Le bilan : messages à retenir et super-pouvoirs gagnés.',
      ].map((t) => h('li', null, t))),
    ),
    CHAPTERS.map((ch) =>
      h(
        'section.dr-ch',
        {style: `--c:${ch.color}`},
        h('h3', null, `Chapitre ${ch.num} — ${ch.title}`, h('span.dr-theme', null, ch.theme), h('span.dr-dur', null, ch.teacher.duree)),
        h(
          'div.dr-grid',
          null,
          h('div', null, h('h4', null, 'Objectifs'), h('ul', null, ch.teacher.objectifs.map((t) => h('li', null, t)))),
          h('div', null, h('h4', null, 'Messages clés'), h('ul', null, ch.teacher.messagesCles.map((t) => h('li', null, t)))),
          h('div', null, h('h4', null, 'Points de vigilance'), h('ul', null, ch.teacher.vigilance.map((t) => h('li', null, t)))),
        ),
        h(
          'div.dr-choices',
          null,
          ch.choices.map((c) =>
            h(
              'div.dr-choice',
              {style: keyTone(c.key)},
              h('div.dr-choice-head', null, letterBadge(c.key, 40), h('b', null, c.title), h('span', null, c.label)),
              h('p', null, h('strong', null, 'Objectif : '), c.teacher.objectif),
              h('p', null, h('strong', null, 'Question : '), c.reflection.question, c.reflection.followUp ? ` ${c.reflection.followUp}` : ''),
              h('ul.dr-hints', null, c.reflection.hints.map((t) => h('li', null, t))),
              h('p', null, h('strong', null, 'À retenir : '), c.teacher.aRetenir),
            ),
          ),
        ),
        h(
          'div.dr-quiz',
          null,
          h('h4', null, 'Vrai ou faux ? (réponses)'),
          h('ul', null, ch.quiz.map((q) => h('li', null, h('b', {class: q.answer ? 'yes' : 'no'}, q.answer ? 'VRAI' : 'FAUX'), ` ${q.statement} — `, h('i', null, q.explanation)))),
        ),
      ),
    ),
  );

const cps = () =>
  h(
    'div.cps',
    null,
    h('p.ov-intro', null, 'Les compétences psychosociales (CPS) sont des capacités qui aident à faire des choix favorables à sa santé et à son bien-être. Elles se développent en s’exerçant : c’est pour cela que les super-pouvoirs de Léo « montent de niveau » à chaque chapitre.'),
    h(
      'div.cps-grid',
      null,
      SKILL_ORDER.map((id) => {
        const sk = SKILLS[id];
        const where = CHAPTERS.filter((c) => c.powers.includes(id)).map((c) => `ch. ${c.num}`);
        const nVid = VIDEOS.filter((v) => v.skills.includes(id)).length;
        return h(
          'div.cps-card',
          {style: `--c:${sk.color}`},
          powerBadge(id, 110),
          h('div.cps-txt', null, h('h3', null, sk.label), h('p', null, sk.description), h('div.cps-where', null, `Super-pouvoir gagné : ${where.join(', ')} · présent dans ${nVid} vidéos`)),
        );
      }),
    ),
  );

const ressources = () =>
  h(
    'div.res',
    null,
    h('h3', null, 'Pour les élèves et les familles'),
    h('div.res-grid', null, RESOURCES.map((r) => h('div.res-card', null, h('b', null, r.name), h('span', null, r.detail)))),
    h('h3', null, 'Sources utilisées'),
    h('ul.res-src', null, SOURCES.map((s) => h('li', null, h('b', null, s.name), ` — ${s.detail}`))),
    h('p.res-note', null, 'Les vidéos, voix, musiques et illustrations ont été créées spécialement pour ce jeu. Les données chiffrées sont arrondies et adaptées à des élèves de 11-12 ans.'),
  );

const toggle = (key: keyof typeof state.settings, label: string, help: string) => {
  const input = h('input', {type: 'checkbox', checked: Boolean(state.settings[key]) || undefined}) as HTMLInputElement;
  input.checked = Boolean(state.settings[key]);
  input.addEventListener('change', () => {
    (state.settings as Record<string, unknown>)[key] = input.checked;
    save();
    for (const fn of listeners) fn(currentOverlay());
  });
  return h('label.set-row', null, h('span.set-txt', null, h('b', null, label), h('span', null, help)), h('span.switch', null, input, h('span.switch-ui')));
};

const reglages = () => {
  const name = h('input.set-input', {type: 'text', value: state.settings.className, placeholder: 'ex. : 6e B', maxlength: '40'}) as HTMLInputElement;
  name.addEventListener('input', () => {
    state.settings.className = name.value;
    save();
  });
  return h(
    'div.set',
    null,
    toggle('captions', 'Sous-titres de la narration', 'Affiche le texte de la narratrice, mot à mot. Les répliques des personnages sont déjà écrites dans les bulles des vidéos (touche T).'),
    toggle('autoNext', 'Enchaînement automatique', 'À la fin d’une vidéo, passe à l’étape suivante après quelques secondes (on peut rester).'),
    toggle('tally', 'Compter les votes', 'Après le « 3, 2, 1 », propose de noter le nombre de doigts levés pour A, B et C.'),
    toggle('readAloud', 'Lecture à voix haute automatique', 'La narratrice lit les réponses, les questions et le quiz (pratique pour les élèves qui lisent difficilement).'),
    toggle('voice', 'Voix de la narratrice', 'Compte à rebours, consignes de la respiration, encouragements.'),
    toggle('sound', 'Bruitages', 'Petits sons de l’interface.'),
    toggle('music', 'Musique', 'Musique douce à l’accueil, pendant la respiration et aux bilans.'),
    h('label.set-row', null, h('span.set-txt', null, h('b', null, 'Nom de la classe'), h('span', null, 'Apparaît sur le carnet de route et le diplôme.')), name),
    h(
      'div.set-row.danger',
      null,
      h('span.set-txt', null, h('b', null, 'Nouvelle partie'), h('span', null, 'Efface les étapes vues, les choix, les votes et les notes (les réglages sont conservés). Pratique pour une autre classe.')),
      btn('Réinitialiser', async () => {
        const yes = await askConfirm(
          'Effacer la progression ?',
          'Les étapes vues, les choix, les votes et les notes de la classe seront effacés. Les réglages sont conservés.',
          'Tout effacer',
        );
        if (yes) {
          resetProgress();
          closeOverlay();
          void go({kind: 'home'});
        }
      }, 'btn-danger'),
    ),
    h('p.set-note', null, 'Tout est enregistré uniquement dans ce navigateur, sur cet ordinateur. Aucune donnée n’est envoyée sur Internet.'),
  );
};

export const SHORTCUTS: [string, string][] = [
  ['→  Entrée  Page suivante', 'Étape suivante (une télécommande de présentation fonctionne aussi)'],
  ['←  Page précédente', 'Étape précédente'],
  ['Espace', 'Pause / lecture de la vidéo'],
  ['A  B  C  (ou 1 2 3)', 'Choisir une réponse, ajouter un vote, voir une autre suite'],
  ['N', 'Passer la vidéo'],
  ['R', 'Revoir la vidéo depuis le début'],
  ['T', 'Sous-titres oui / non'],
  ['P', 'Pistes pour l’animateur (écran de réflexion)'],
  ['F', 'Plein écran'],
  ['S', 'Sommaire'],
  ['M', 'Espace animateur'],
  ['J', 'Carnet de route'],
  ['H  ou  ?', 'Comment jouer ?'],
  ['.  (point)', 'Écran noir (pour capter l’attention), à nouveau pour revenir'],
  ['Échap', 'Fermer une fenêtre'],
];

const raccourcis = () =>
  h('div.keys', null, h('table.keys-table', null, SHORTCUTS.map(([k, d]) => h('tr', null, h('td', null, k.split('  ').map((kk) => h('kbd', null, kk))), h('td', null, d)))));

const buildAnimateur = (tab = 'competences'): Built => {
  const content = h('div.an-content');
  const tabBtns = TABS.map(([id, label, ic]) =>
    h('button.an-tab', {type: 'button', dataset: {tab: id}, onclick: () => show(id)}, raw(ICON[ic], 'ico'), h('span', null, label)),
  );
  const show = (id: string) => {
    for (const b of tabBtns) b.classList.toggle('on', b.dataset.tab === id);
    const f = {competences: matrix, deroule, cps, ressources, reglages, raccourcis}[id] ?? matrix;
    content.replaceChildren(f());
    content.scrollTop = 0;
  };
  show(tab);
  return {
    title: 'Espace animateur',
    wide: true,
    actions: [
      btn([icon('print'), h('span', null, 'Fiche animateur')], () => printTeacherGuide(), 'btn-chip'),
    ],
    body: h('div.ov-body.an', null, h('nav.an-tabs', null, tabBtns), content),
  };
};

/* ======================= Carnet de route ======================= */

const buildCarnet = (): Built => {
  const cards = CHAPTERS.map((ch) => {
    const k = choiceFor(ch.num);
    const v = state.votes[`ch${ch.num}`];
    const tot = v ? v.A + v.B + v.C : 0;
    const notes = h('textarea.cr-notes', {placeholder: 'Ce que les élèves ont dit, les idées à retenir…', rows: '3'}) as HTMLTextAreaElement;
    notes.value = state.notes[`ch${ch.num}`] ?? '';
    notes.addEventListener('input', () => {
      state.notes[`ch${ch.num}`] = notes.value;
      save();
    });
    return h(
      'div.cr-card',
      {style: `--c:${ch.color}`},
      h('div.cr-head', null, h('span.cr-num', null, String(ch.num)), h('span.cr-title', null, ch.title), isSeen(`bilan/${ch.num}`) ? h('span.cr-done', null, raw(ICON.check, 'ico'), 'terminé') : null),
      h(
        'div.cr-line',
        null,
        h('span.cr-l', null, 'Choix de la classe'),
        k ? h('span.cr-v', null, letterBadge(k, 36), choiceOf(ch.num, k).title) : h('span.cr-v.none', null, 'pas encore voté'),
      ),
      h('div.cr-line', null, h('span.cr-l', null, 'Votes'), tot ? h('span.cr-v', null, KEYS.map((kk) => h('span.cr-vote', {style: keyTone(kk)}, `${kk} : ${v![kk]}`))) : h('span.cr-v.none', null, 'non comptés')),
      h('div.cr-line', null, h('span.cr-l', null, 'Suites vues'), h('span.cr-v', null, KEYS.map((kk) => h('span.cr-seen', {class: isSeen(`video/${videoOfChoice(ch.num, kk)}`) ? 'on' : ''}, kk)))),
      notes,
    );
  });
  return {
    title: `Carnet de route${state.settings.className ? ` — ${state.settings.className}` : ''}`,
    wide: true,
    actions: [btn([icon('print'), h('span', null, 'Imprimer')], () => printLog(), 'btn-chip')],
    body: h('div.ov-body.cr', null, h('p.ov-intro', null, 'Le carnet garde la trace du chemin de la classe. Vous pouvez y noter les idées des élèves : elles restent enregistrées sur cet ordinateur.'), h('div.cr-grid', null, cards)),
  };
};

/* ======================= Ressources (élèves) ======================= */

const buildRessources = (): Built => ({
  title: 'Besoin d’en parler ?',
  wide: true,
  body: h(
    'div.ov-body.rs',
    null,
    sprite('diallo-wave', 'rs-diallo'),
    h(
      'div.rs-main',
      null,
      h('p.rs-lead', null, 'Une question, un souci, un copain qui t’inquiète ? Tu n’es pas seul : des adultes sont là pour t’écouter et t’aider.'),
      h(
        'div.rs-grid',
        null,
        h('div.rs-card.big', {style: '--c:#2FA84F'}, h('div.rs-name', null, 'Fil Santé Jeunes'), h('div.rs-num', null, '0 800 235 236'), h('div.rs-sub', null, 'Gratuit, anonyme, 7 jours sur 7 de 9 h à 23 h. Aussi par tchat sur filsantejeunes.com')),
        h('div.rs-card.big', {style: '--c:#5B6CFF'}, h('div.rs-name', null, '3018'), h('div.rs-num', null, '3018'), h('div.rs-sub', null, 'Harcèlement, problème sur Internet ou les réseaux. Gratuit, anonyme, 7 jours sur 7.')),
        h('div.rs-card', {style: '--c:#FF8A3D'}, h('div.rs-name', null, 'Au collège'), h('div.rs-sub', null, 'L’infirmière ou l’infirmier, le CPE, ton professeur principal, l’assistante sociale, la psychologue.')),
        h('div.rs-card', {style: '--c:#EC4F9C'}, h('div.rs-name', null, 'À la maison'), h('div.rs-sub', null, 'Tes parents, tes grands-parents, un grand frère ou une grande sœur, un adulte de confiance.')),
      ),
      h('p.rs-note', null, 'Alerter pour protéger quelqu’un, ce n’est pas « balancer » : c’est l’aider.'),
    ),
  ),
});

/* ======================= Aide ======================= */

const buildAide = (): Built => ({
  title: 'Comment jouer ?',
  wide: true,
  body: h(
    'div.ov-body.hp',
    null,
    h(
      'div.hp-steps',
      null,
      [
        ['play', 'Regardez', 'Une courte vidéo raconte ce qui arrive à Léo.'],
        ['vote', 'Votez', 'Au signal « 3, 2, 1 », montrez 1 doigt pour A, 2 pour B, 3 pour C.'],
        ['bubble', 'Expliquez', 'Quelques élèves disent pourquoi ils ont fait ce choix.'],
        ['eye', 'Découvrez', 'La suite montre les conséquences du choix. On en discute ensemble.'],
      ].map(([ic, t, d], i) =>
        h('div.hp-step', null, h('span.hp-n', null, String(i + 1)), h('span.hp-ico', null, raw(ICON[ic as keyof typeof ICON], 'ico')), h('b', null, t), h('p', null, d)),
      ),
    ),
    h('div.hp-rule', null, h('span.hp-star', null, raw(ICON.star, 'ico')), 'Ici, pas de gagnant ni de perdant : chaque choix a des conséquences, et chaque avis compte.'),
    h('h3', null, 'Pour l’animateur'),
    raccourcis(),
  ),
});

const BUILDERS: Record<OverlayName, (tab?: string) => Built> = {
  sommaire: buildSommaire,
  animateur: buildAnimateur,
  carnet: buildCarnet,
  ressources: buildRessources,
  aide: buildAide,
};
