/*
 * Bilan de chapitre : super-pouvoirs gagnés (ils montent de niveau à chaque
 * chapitre), messages à retenir, choix de la classe.
 */
import {forward, sleep, type Screen} from '../app';
import {playMusic, say, sfx} from '../audio';
import {CHAPTERS, chapterOf, choiceOf, KEYS, SKILLS, videoOfChoice} from '../data';
import {btn, h, icon, keyTone, letterBadge, powerBadge, tone} from '../dom';
import {choiceFor, isSeen, markSeen, powerLevel, state} from '../store';
import {backdrop, confetti} from './common';
import {openOverlay} from '../overlays';

export const recapScreen = (num: number): Screen => {
  const ch = chapterOf(num);
  markSeen(`bilan/${num}`);
  const k = choiceFor(num);
  const votes = state.votes[`ch${num}`];
  const tot = votes ? votes.A + votes.B + votes.C : 0;
  let token = 0;

  const badges = ch.powers.map((p) => {
    const lvl = powerLevel(p);
    return h(
      'div.rc-power',
      null,
      powerBadge(p, 170, {level: lvl}),
      h('div.rc-power-desc', null, SKILLS[p].label),
    );
  });

  const nextCh = CHAPTERS[num];
  const el = h(
    'section.s-recap',
    {style: tone(ch.color, ch.colorDark)},
    backdrop(ch.color, ch.colorDark, `recap${num}`, {n: 14}),
    h('header.heading.rc-head', null, h('div.kicker', null, `Chapitre ${num} · ${ch.title}`), h('h1.title', null, 'Bilan du chapitre')),
    h('div.rc-powers', null, h('div.rc-label', null, 'Super-pouvoirs gagnés'), h('div.rc-badges', null, badges)),
    h(
      'div.rc-card',
      null,
      h('div.rc-card-title', null, 'À retenir'),
      h('ul.rc-list', null, ch.recap.map((t) => h('li', null, t))),
    ),
    h(
      'div.rc-class',
      null,
      h('div.rc-card-title', null, 'Le chemin de la classe'),
      k
        ? h('div.rc-choice', null, letterBadge(k, 64), h('div', null, h('div.rc-choice-t', null, choiceOf(num, k).title), h('div.rc-choice-l', null, choiceOf(num, k).label)))
        : h('div.rc-choice-l', null, 'Aucune suite choisie pour l’instant.'),
      tot
        ? h(
            'div.rc-votes',
            null,
            KEYS.map((kk) =>
              h('span.rc-vote', {style: `${keyTone(kk)};--p:${votes![kk] / tot}`}, h('b', null, kk), h('span.rc-vote-bar'), h('span.rc-vote-n', null, String(votes![kk]))),
            ),
          )
        : null,
      h(
        'div.rc-seen',
        null,
        'Suites regardées : ',
        KEYS.map((kk) => h('span.rc-seen-k', {class: isSeen(`video/${videoOfChoice(num, kk)}`) ? 'on' : ''}, kk)),
      ),
    ),
    h(
      'footer.rc-foot',
      null,
      btn([icon('book'), h('span', null, 'Carnet de route')], () => openOverlay('carnet'), 'btn-ghost light'),
      btn([h('span', null, nextCh ? `Chapitre ${nextCh.num} : ${nextCh.title}` : 'L’épilogue'), icon('next')], () => forward(), 'btn-primary huge'),
    ),
    confetti(`recap${num}`, 60),
  );

  return {
    el,
    async shown() {
      const my = ++token;
      playMusic('triumph', 0.22);
      sfx('levelup', 0.45);
      await sleep(500);
      void say('pouvoir');
      for (const b of badges) {
        if (my !== token) return;
        b.classList.add('pop');
        sfx('sparkle', 0.3);
        await sleep(650);
      }
    },
    destroy() {
      token++;
    },
  };
};
