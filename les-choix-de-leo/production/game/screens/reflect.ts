/*
 * Après une suite : question de réflexion pour la classe, « Le savais-tu ? »,
 * pistes pour l'animateur (masquées), accès aux autres suites.
 */
import {forward, go, type Screen} from '../app';
import {playMusic, say, sfx, stopVoice} from '../audio';
import {chapterOf, choiceOf, KEYS, videoOfChoice, type Key} from '../data';
import {btn, h, icon, keyTone, letterBadge, skillChip, sprite, tone} from '../dom';
import {choiceFor, isSeen, state} from '../store';
import {backdrop, readBtn} from './common';

export const reflectScreen = (num: number, key: Key): Screen => {
  const ch = chapterOf(num);
  const c = choiceOf(num, key);
  const classChoice = choiceFor(num);

  const hints = h(
    'div.rf-hints',
    null,
    h('div.rf-hints-title', null, 'Pistes pour l’animateur'),
    h('ul', null, c.reflection.hints.map((t) => h('li', null, t))),
    h('div.rf-retenir', null, h('strong', null, 'À retenir : '), c.teacher.aRetenir),
  );
  const hintsBtn = btn([icon('teacher'), h('span', null, 'Pistes pour l’animateur'), h('kbd', null, 'P')], () => toggleHints(), 'btn-chip rf-hints-btn');
  const toggleHints = () => {
    const on = !el.classList.contains('show-hints');
    el.classList.toggle('show-hints', on);
    sfx(on ? 'pop' : 'blip', 0.3);
  };

  const others = KEYS.filter((k) => k !== key).map((k) => {
    const oc = choiceOf(num, k);
    const seen = isSeen(`video/${videoOfChoice(num, k)}`);
    return h(
      'button.rf-other',
      {type: 'button', style: keyTone(k), onclick: () => go({kind: 'video', id: videoOfChoice(num, k)}), title: `Voir la suite ${k} (touche ${k})`},
      letterBadge(k, 58),
      h('span.rf-other-t', null, oc.title),
      seen ? h('span.rf-other-seen', null, icon('check')) : null,
    );
  });

  const nextLabel = ch.activity === 'respiration' ? 'La respiration de Léo' : 'Vrai ou faux ?';

  const el = h(
    'section.s-reflect',
    {style: `${tone(ch.color, ch.colorDark)};${keyTone(key)}`},
    backdrop(ch.color, ch.colorDark, `rf${num}${key}`, {n: 12}),
    h(
      'header.heading.rf-head',
      null,
      h('div.kicker', null, h('span', null, `Chapitre ${num} · Après la suite `), letterBadge(key, 44), h('span', null, ` ${c.title}`), classChoice === key ? h('span.rf-class', null, '★ choix de la classe') : null),
      h('h1.title', null, 'Et vous, qu’en pensez-vous ?'),
    ),
    h(
      'div.rf-bubble',
      null,
      h('div.rf-q', null, c.reflection.question),
      c.reflection.followUp ? h('div.rf-follow', null, c.reflection.followUp) : null,
      h('div.rf-tools', null, readBtn(() => void say(`${ch.id}-${key}-q`, true), 'Écouter la question'), hintsBtn),
    ),
    hints,
    h(
      'aside.rf-fact',
      null,
      h('div.rf-fact-title', null, c.fact.title),
      h('p.rf-fact-text', null, c.fact.text),
      c.fact.source ? h('div.rf-source', null, `Source : ${c.fact.source}`) : null,
    ),
    sprite(num === 3 ? 'leo-loupe' : 'leo-think', 'rf-leo'),
    h('div.rf-skills', null, h('span.label', null, 'Super-pouvoirs travaillés'), h('div.chips', null, c.skills.map(skillChip))),
    h(
      'footer.rf-foot',
      null,
      h('div.rf-others', null, h('span.label', null, 'Voir une autre suite'), others),
      btn([h('span', null, nextLabel), icon('next')], () => forward(), 'btn-primary huge rf-next'),
    ),
  );

  return {
    el,
    shown() {
      playMusic(null);
      if (state.settings.readAloud) void say(`${ch.id}-${key}-q`, true);
    },
    onKey(e) {
      const map: Record<string, Key> = {a: 'A', b: 'B', c: 'C', 1: 'A', 2: 'B', 3: 'C', '&': 'A', 'é': 'B', '"': 'C'};
      const k = map[e.key.toLowerCase()];
      if (k) {
        void go({kind: 'video', id: videoOfChoice(num, k)});
        return true;
      }
      if (e.key.toLowerCase() === 'p') {
        toggleHints();
        return true;
      }
      return false;
    },
    destroy() {
      stopVoice();
    },
  };
};
