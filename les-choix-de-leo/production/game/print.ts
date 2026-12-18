/*
 * Documents à imprimer : fiche animateur complète, carnet de route, diplôme.
 * On remplit un conteneur réservé à l'impression puis on appelle window.print().
 */
import {
  CHAPTERS,
  choiceOf,
  KEYS,
  RESOURCES,
  SKILL_ORDER,
  SKILLS,
  SOURCES,
  TIMINGS,
  VIDEOS,
  videoOfChoice,
} from './data';
import {h, letterBadge, powerBadge, raw, skillIconSvg} from './dom';
import {choiceFor, isSeen, state} from './store';
import {toast} from './dialog';

const root = () => {
  let el = document.getElementById('print');
  if (!el) {
    el = h('div#print');
    document.body.append(el);
  }
  return el;
};

const doPrint = (kind: 'guide' | 'carnet' | 'diplome', content: HTMLElement, landscape = false) => {
  const el = root();
  el.replaceChildren(content);
  el.className = `print-${kind}`;
  const page = h('style#print-page', null, `@page { size: A4 ${landscape ? 'landscape' : 'portrait'}; margin: ${landscape ? '8mm' : '14mm 14mm 16mm'}; }`);
  document.head.append(page);
  document.body.classList.add('printing');
  const done = () => {
    document.body.classList.remove('printing');
    page.remove();
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  // Si le navigateur refuse d'ouvrir l'impression (jeu affiché dans un cadre
  // protégé, comme un aperçu en ligne), on le dit au lieu de ne rien faire.
  let opened = false;
  const onBefore = () => {
    opened = true;
  };
  window.addEventListener('beforeprint', onBefore, {once: true});
  // Laisse le temps aux images de se charger.
  window.setTimeout(() => {
    try {
      window.print();
    } catch {
      /* refusé */
    }
    window.setTimeout(() => {
      window.removeEventListener('beforeprint', onBefore);
      if (!opened) {
        done();
        toast('L’impression est bloquée dans cette fenêtre. Ouvrez le jeu téléchargé (fichier index.html) pour imprimer.');
      }
    }, 1200);
  }, 250);
};

const today = () => new Date().toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'});
const dur = (s: number) => {
  const t = Math.round(s);
  return t < 60 ? `${t} s` : `${Math.floor(t / 60)} min ${String(t % 60).padStart(2, '0')} s`;
};

export const printTeacherGuide = () => {
  const matrix = h(
    'table.p-matrix',
    null,
    h('thead', null, h('tr', null, h('th', null, 'Vidéo'), h('th', null, 'Durée'), SKILL_ORDER.map((id) => h('th', {style: `color:${SKILLS[id].color}`}, SKILLS[id].short)))),
    h(
      'tbody',
      null,
      VIDEOS.map((v) =>
        h(
          'tr',
          null,
          h('td', null, v.title),
          h('td', null, TIMINGS[v.id] ? dur(TIMINGS[v.id].duration) : ''),
          SKILL_ORDER.map((id) => h('td.c', null, v.skills.includes(id) ? h('span.p-dot', {style: `background:${SKILLS[id].color}`}) : '')),
        ),
      ),
    ),
  );

  const content = h(
    'div.p-doc',
    null,
    h('h1', null, 'Les choix de Léo — Fiche animateur'),
    h('p.p-sub', null, 'Jeu interactif de prévention des conduites addictives (puff et cigarette électronique, alcool, boissons énergisantes, écrans et jeux en ligne) · Classe de 6e · Compétences psychosociales'),
    h('h2', null, 'Principe'),
    h('ul', null, [
      'L’histoire de Léo, 11 ans, en 4 chapitres. Chaque chapitre : une vidéo de situation, un vote à main levée (1, 2 ou 3 doigts au signal « 3, 2, 1 »), la parole aux élèves, la suite choisie, une question de réflexion, un vrai/faux et un bilan.',
      'Pas de gagnant ni de perdant : chaque choix a des conséquences, et on peut regarder les autres suites.',
      'Durée : 15 à 25 minutes par chapitre ; l’ensemble peut se faire en une séance de 2 h ou en plusieurs séances.',
      'Navigation : flèches ou télécommande de présentation, Espace pour la pause, S pour le sommaire, M pour l’espace animateur, F pour le plein écran.',
    ].map((t) => h('li', null, t))),
    h('h2', null, 'Posture d’animation'),
    h('ul', null, [
      'Accueillir toutes les réponses sans jugement, reformuler, faire circuler la parole.',
      'Ne pas faire peur : miser sur les compétences et sur la norme réelle (par exemple, plus de 95 % des élèves de 6e n’ont jamais essayé la cigarette, selon l’enquête EnCLASS 2022).',
      'Ne pas demander aux élèves de parler de leurs propres consommations ni de celles de leur famille.',
      'Si un élève se confie ou semble en difficulté : l’écouter à part, et en parler à l’infirmière ou au CPE.',
    ].map((t) => h('li', null, t))),
    h('h2', null, 'Compétences travaillées dans chaque vidéo'),
    matrix,
    ...CHAPTERS.map((ch) =>
      h(
        'section.p-ch',
        null,
        h('h2', {style: `border-color:${ch.color}`}, `Chapitre ${ch.num} — ${ch.title} `, h('small', null, `${ch.theme} · ${ch.teacher.duree}`)),
        h('p', null, h('b', null, 'Situation : '), ch.pitch),
        h('div.p-cols', null,
          h('div', null, h('h3', null, 'Objectifs'), h('ul', null, ch.teacher.objectifs.map((t) => h('li', null, t)))),
          h('div', null, h('h3', null, 'Messages clés'), h('ul', null, ch.teacher.messagesCles.map((t) => h('li', null, t)))),
        ),
        h('h3', null, 'Points de vigilance'),
        h('ul', null, ch.teacher.vigilance.map((t) => h('li', null, t))),
        ...ch.choices.map((c) =>
          h(
            'div.p-choice',
            null,
            h('h3', null, `Suite ${c.key} — ${c.title} `, h('small', null, c.label)),
            h('p', null, h('b', null, 'Objectif : '), c.teacher.objectif),
            h('p', null, h('b', null, 'Question pour la classe : '), c.reflection.question, c.reflection.followUp ? ` ${c.reflection.followUp}` : ''),
            h('ul', null, c.reflection.hints.map((t) => h('li', null, t))),
            h('p', null, h('b', null, 'Le savais-tu ? '), c.fact.text, c.fact.source ? ` (${c.fact.source})` : ''),
            h('p', null, h('b', null, 'À retenir : '), c.teacher.aRetenir),
          ),
        ),
        h('h3', null, 'Vrai ou faux ?'),
        h('ul', null, ch.quiz.map((q) => h('li', null, h('b', null, q.answer ? 'VRAI — ' : 'FAUX — '), q.statement, h('br'), h('i', null, q.explanation)))),
        h('h3', null, 'À retenir (bilan)'),
        h('ul', null, ch.recap.map((t) => h('li', null, t))),
      ),
    ),
    h('h2', null, 'Les six compétences psychosociales (« super-pouvoirs »)'),
    h('div.p-skills', null, SKILL_ORDER.map((id) => h('div.p-skill', null, h('span.p-ico', {style: `background:${SKILLS[id].color}`}, raw(skillIconSvg(id))), h('div', null, h('b', null, `${SKILLS[id].power} — ${SKILLS[id].label}`), h('p', null, SKILLS[id].description))))),
    h('h2', null, 'Ressources'),
    h('ul', null, RESOURCES.map((r) => h('li', null, h('b', null, r.name), ` : ${r.detail}`))),
    h('h2', null, 'Sources'),
    h('ul.p-small', null, SOURCES.map((s) => h('li', null, h('b', null, s.name), ` — ${s.detail}`))),
  );
  doPrint('guide', content);
};

export const printLog = () => {
  const content = h(
    'div.p-doc',
    null,
    h('h1', null, `Carnet de route${state.settings.className ? ` — ${state.settings.className}` : ''}`),
    h('p.p-sub', null, `Les choix de Léo · imprimé le ${today()}`),
    ...CHAPTERS.map((ch) => {
      const k = choiceFor(ch.num);
      const v = state.votes[`ch${ch.num}`];
      const tot = v ? v.A + v.B + v.C : 0;
      return h(
        'section.p-log',
        {style: `border-color:${ch.color}`},
        h('h2', null, `Chapitre ${ch.num} — ${ch.title}`),
        h('p', null, h('b', null, 'Choix de la classe : '), k ? `${k} — ${choiceOf(ch.num, k).title} (${choiceOf(ch.num, k).label})` : 'pas encore voté'),
        h('p', null, h('b', null, 'Votes : '), tot ? KEYS.map((kk) => `${kk} : ${v![kk]}`).join(' · ') : 'non comptés'),
        h('p', null, h('b', null, 'Suites regardées : '), KEYS.filter((kk) => isSeen(`video/${videoOfChoice(ch.num, kk)}`)).join(', ') || 'aucune'),
        h('p', null, h('b', null, 'Notes : ')),
        h('div.p-notes', null, state.notes[`ch${ch.num}`] || ''),
      );
    }),
  );
  doPrint('carnet', content);
};

export const printDiploma = () => {
  const name = state.settings.className.trim();
  const content = h(
    'div.p-diploma',
    null,
    h('div.pd-frame'),
    h('div.pd-kicker', null, 'Les choix de Léo'),
    h('div.pd-title', null, 'Diplôme des super-pouvoirs'),
    h('div.pd-text', null, name ? `La classe de ${name}` : 'La classe de ……………………………'),
    h('div.pd-text2', null, 'a terminé l’aventure et s’est entraînée à utiliser ses six super-pouvoirs :'),
    h('div.pd-badges', null, SKILL_ORDER.map((id) => powerBadge(id, 110))),
    h('div.pd-foot', null, h('span', null, `Le ${today()}`), h('span', null, 'Signature : ……………………………')),
    h('div.pd-letters', null, KEYS.map((k) => letterBadge(k, 46))),
  );
  doPrint('diplome', content, true);
};
