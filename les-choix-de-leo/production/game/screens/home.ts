/*
 * Écran d'accueil : titre, « Commencer / Reprendre », choix du chapitre.
 */
import {go, goId, type Screen} from '../app';
import {playMusic, sfx} from '../audio';
import {CHAPTERS, parseStep, stepLabel, chapterNumOf, PROLOGUE} from '../data';
import {btn, h, icon, sprite, tone} from '../dom';
import {hasProgress, resetProgress, state} from '../store';
import {backdrop} from './common';
import {openOverlay} from '../overlays';
import {askConfirm} from '../dialog';

export const homeScreen = (): Screen => {
  const last = parseStep(state.last || '');
  const canResume = hasProgress() && last && last.kind !== 'home';
  const resumeLabel = (() => {
    if (!last || !canResume) return '';
    const n = chapterNumOf(last);
    const where = n >= 1 && n <= 4 ? `Chapitre ${n} · ` : '';
    return `${where}${stepLabel(last)}`;
  })();

  const start = () => {
    sfx('success', 0.4);
    void go({kind: 'video', id: PROLOGUE.id});
  };

  const actions = canResume
    ? [
        btn([icon('play'), h('span', null, 'Reprendre'), h('small', null, resumeLabel)], () => goId(state.last), 'btn-primary huge home-go'),
        btn('Nouvelle partie', async () => {
          const yes = await askConfirm(
            'Nouvelle partie ?',
            'Les étapes vues, les choix, les votes et les notes de la classe seront effacés. Les réglages sont conservés.',
            'Tout effacer et commencer',
          );
          if (yes) {
            resetProgress();
            start();
          }
        }, 'btn-ghost light'),
      ]
    : [btn([icon('play'), h('span', null, 'Commencer l’aventure')], start, 'btn-primary huge home-go')];

  const tiles = CHAPTERS.map((ch) =>
    h(
      'button.home-tile',
      {
        type: 'button',
        style: tone(ch.color, ch.colorDark),
        onclick: () => goId(`chapitre/${ch.num}`),
        title: `Aller au chapitre ${ch.num}`,
      },
      h('span.ht-num', null, String(ch.num)),
      h('span.ht-txt', null, h('span.ht-title', null, ch.title), h('span.ht-theme', null, ch.theme)),
      state.seen[`bilan/${ch.num}`] ? h('span.ht-done', null, icon('check')) : null,
    ),
  );

  const el = h(
    'section.s-home',
    null,
    backdrop('#4F8BFF', '#1B2470', 'home', {n: 22}),
    h(
      'div.home-main',
      null,
      h('div.home-kicker', null, 'Une aventure dont vous êtes les héros'),
      h('h1.logo', null, h('span.logo-1', null, 'Les choix'), h('span.logo-2', null, 'de Léo')),
      h('p.home-sub', null, 'Puff, alcool, boissons énergisantes, écrans : à chaque étape, la classe décide !'),
      h('div.home-actions', null, actions),
      h(
        'div.home-links',
        null,
        btn([icon('help'), h('span', null, 'Comment jouer ?')], () => openOverlay('aide'), 'btn-chip'),
        btn([icon('list'), h('span', null, 'Sommaire')], () => openOverlay('sommaire'), 'btn-chip'),
        btn([icon('teacher'), h('span', null, 'Espace animateur')], () => openOverlay('animateur'), 'btn-chip'),
      ),
    ),
    h('div.home-hero', null, h('div.home-halo'), sprite('trio', 'home-trio')),
    h('div.home-tiles', null, tiles),
  );

  return {
    el,
    shown() {
      playMusic('theme', 0.28);
    },
  };
};
