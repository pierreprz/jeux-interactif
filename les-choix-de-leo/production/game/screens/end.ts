/*
 * Fin de l'aventure : les six super-pouvoirs de la classe, le chemin suivi,
 * le diplôme à imprimer et les ressources pour demander de l'aide.
 */
import {go, sleep, type Screen} from '../app';
import {playMusic, say, sfx} from '../audio';
import {CHAPTERS, choiceOf, SKILL_ORDER} from '../data';
import {btn, h, icon, letterBadge, powerBadge, sprite, tone} from '../dom';
import {choiceFor, powerLevel, save, state} from '../store';
import {backdrop, confetti} from './common';
import {openOverlay} from '../overlays';
import {printDiploma} from '../print';

export const endScreen = (): Screen => {
  let token = 0;
  const badges = SKILL_ORDER.map((p) => h('div.end-power', null, powerBadge(p, 120, {level: powerLevel(p), locked: powerLevel(p) === 0})));
  const nameInput = h('input.end-name', {
    type: 'text',
    placeholder: 'Nom de la classe (ex. : 6e B)',
    value: state.settings.className,
    maxlength: '40',
    'aria-label': 'Nom de la classe',
    oninput: (e: Event) => {
      state.settings.className = (e.target as HTMLInputElement).value;
      save();
    },
  });

  const el = h(
    'section.s-end',
    null,
    backdrop('#8E5CF7', '#2A1660', 'end', {n: 20}),
    h('header.heading.end-head', null, h('div.kicker', null, 'Fin de l’aventure'), h('h1.title', null, 'Bravo à toute la classe !')),
    h('div.end-powers', null, badges),
    h(
      'div.end-path',
      null,
      h('div.rc-card-title', null, 'Le chemin de la classe'),
      CHAPTERS.map((ch) => {
        const k = choiceFor(ch.num);
        return h(
          'div.end-step',
          {style: tone(ch.color, ch.colorDark)},
          h('span.end-num', null, String(ch.num)),
          h('span.end-ch', null, ch.title),
          k ? h('span.end-k', null, letterBadge(k, 40), choiceOf(ch.num, k).title) : h('span.end-k.none', null, '—'),
        );
      }),
    ),
    h(
      'div.end-help',
      null,
      h('div.end-help-title', null, 'Besoin d’en parler\u202f?'),
      h('div.end-help-sub', null, 'Fil Santé Jeunes, gratuit et anonyme :'),
      h('div.end-help-num', null, '0 800 235 236'),
      h('div.end-help-sub', null, 'Et toujours : un adulte de confiance, l’infirmière, le CPE, tes parents.'),
    ),
    sprite('classe', 'end-kids'),
    h(
      'footer.end-foot',
      null,
      nameInput,
      btn([icon('print'), h('span', null, 'Imprimer le diplôme')], () => printDiploma(), 'btn-primary'),
      btn([icon('book'), h('span', null, 'Carnet de route')], () => openOverlay('carnet'), 'btn-ghost light'),
      btn([icon('heart'), h('span', null, 'Ressources')], () => openOverlay('ressources'), 'btn-ghost light'),
      btn([icon('home'), h('span', null, 'Accueil')], () => go({kind: 'home'}), 'btn-ghost light'),
    ),
    confetti('end', 110),
  );

  return {
    el,
    async shown() {
      const my = ++token;
      playMusic('triumph', 0.3);
      sfx('applause', 0.4);
      await sleep(400);
      void say('bravo');
      for (const b of badges) {
        if (my !== token) return;
        b.classList.add('pop');
        sfx('sparkle', 0.2);
        await sleep(260);
      }
    },
    destroy() {
      token++;
    },
  };
};
