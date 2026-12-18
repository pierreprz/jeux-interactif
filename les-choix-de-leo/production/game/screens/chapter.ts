/*
 * Carte de chapitre : titre, thème, enjeu, compétences, aperçu de la vidéo.
 */
import {forward, type Screen} from '../app';
import {playMusic} from '../audio';
import {chapterOf} from '../data';
import {btn, h, icon, skillChip, tone} from '../dom';
import {backdrop, chapterMap} from './common';

export const chapterScreen = (num: number): Screen => {
  const ch = chapterOf(num);
  const el = h(
    'section.s-chapter',
    {style: tone(ch.color, ch.colorDark)},
    backdrop(ch.color, ch.colorDark, `ch${num}`),
    h(
      'div.chap-main',
      null,
      h('div.chap-num', null, `Chapitre ${num}`),
      h('h1.chap-title', null, ch.title),
      h('div.chap-theme', null, ch.theme),
      h('p.chap-pitch', null, ch.pitch),
      h('div.chap-skills', null, h('span.label', null, 'Compétences en jeu'), h('div.chips', null, ch.situationSkills.map(skillChip))),
      btn([icon('play'), h('span', null, 'Regarder la situation')], () => forward(), 'btn-primary huge chap-go'),
    ),
    h(
      'button.chap-poster',
      {type: 'button', onclick: () => forward(), title: 'Regarder la situation'},
      h('img', {src: `videos/${ch.situation.id}.jpg`, alt: '', draggable: 'false'}),
      h('span.cp-play', null, icon('play')),
      h('span.cp-tape'),
    ),
    chapterMap(num, {compact: true}),
  );
  return {
    el,
    shown() {
      playMusic(null);
    },
  };
};
