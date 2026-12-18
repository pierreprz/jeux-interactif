/*
 * Activité du chapitre 3 : la respiration de Léo (4 s pour inspirer,
 * 6 s pour souffler, 5 fois), guidée par la voix et une bulle qui respire.
 */
import {forward, sleep, type Screen} from '../app';
import {playMusic, say, sfx, stopVoice} from '../audio';
import {chapterOf} from '../data';
import {btn, h, icon, sprite, tone} from '../dom';
import {backdrop} from './common';

const IN = 4;
const OUT = 6;
const CYCLES = 5;

export const breathScreen = (num: number): Screen => {
  const ch = chapterOf(num);
  let token = 0;
  let running = false;

  const word = h('div.br-word', null, 'Prêts ?');
  const count = h('div.br-num', null, '');
  const ball = h('div.br-ball');
  const dots = Array.from({length: CYCLES}, () => h('span.br-dot'));
  const startBtn = btn([icon('play'), h('span', null, 'Commencer')], () => void run(), 'btn-primary huge');
  const stopBtn = btn([icon('stop'), h('span', null, 'Arrêter')], () => stop(), 'btn-ghost light');
  const nextBtn = btn([h('span', null, 'Vrai ou faux ?'), icon('next')], () => forward(), 'btn-primary huge');
  const foot = h('footer.br-foot', null, startBtn, nextBtn);
  const endCard = h(
    'div.br-end',
    null,
    h('div.br-end-title', null, 'Bravo !'),
    h('p', null, 'Votre corps est plus calme. Cette respiration, vous pouvez l’utiliser avant un contrôle, ou chaque fois que le stress monte, discrètement, à votre place.'),
    h('div.br-meteo', null, h('span.label', null, 'Votre météo intérieure, maintenant ?'), h('div.br-weather', null, ['☀️', '🌤️', '🌧️', '⛈️'].map((e) => h('span', null, e)))),
  );

  const el = h(
    'section.s-breath',
    {style: tone('#2EC4B6', '#0D2B4D')},
    backdrop('#2EC4B6', '#0D2B4D', 'breath', {rays: false, n: 18}),
    h(
      'header.heading.br-head',
      null,
      h('div.kicker', null, `Chapitre ${num} · Activité pour toute la classe`),
      h('h1.title', null, 'La respiration de Léo'),
      h('p.br-sub', null, `Inspirez ${IN} secondes par le nez, soufflez ${OUT} secondes par la bouche. ${CYCLES} fois.`),
    ),
    sprite('leo-calm', 'br-leo'),
    h('div.br-stage', null, h('div.br-ring'), h('div.br-ring.r2'), ball, h('div.br-label', null, word, count)),
    h('div.br-dots', null, dots),
    endCard,
    foot,
  );
  el.style.setProperty('--chc', ch.color);

  const setBall = (scale: number, secs: number) => {
    ball.style.transitionDuration = `${secs}s`;
    ball.style.transform = `scale(${scale})`;
  };

  const tick = async (my: number, label: string, secs: number) => {
    word.textContent = label;
    for (let i = 1; i <= secs; i++) {
      if (my !== token) return false;
      count.textContent = String(i);
      count.classList.remove('pulse');
      void count.offsetWidth;
      count.classList.add('pulse');
      await sleep(1000);
    }
    return my === token;
  };

  const run = async () => {
    const my = ++token;
    running = true;
    el.classList.add('running');
    el.classList.remove('finished');
    foot.replaceChildren(stopBtn);
    dots.forEach((d) => d.classList.remove('done', 'now'));
    word.textContent = 'Écoutez…';
    count.textContent = '';
    setBall(0.5, 1.2);
    await say('respiration-intro');
    if (my !== token) return;
    await sleep(600);
    for (let c = 0; c < CYCLES; c++) {
      if (my !== token) return;
      dots[c].classList.add('now');
      setBall(1, IN);
      el.dataset.phase = 'in';
      void say('inspirez');
      if (!(await tick(my, 'Inspirez…', IN))) return;
      setBall(0.5, OUT);
      el.dataset.phase = 'out';
      void say('soufflez');
      if (!(await tick(my, 'Soufflez…', OUT))) return;
      dots[c].classList.remove('now');
      dots[c].classList.add('done');
      sfx('blip', 0.25);
    }
    if (my !== token) return;
    running = false;
    el.dataset.phase = '';
    word.textContent = 'Bravo !';
    count.textContent = '';
    setBall(0.72, 1.5);
    el.classList.remove('running');
    el.classList.add('finished');
    sfx('sparkle', 0.35);
    foot.replaceChildren(btn([icon('replay'), h('span', null, 'Recommencer')], () => void run(), 'btn-ghost light'), nextBtn);
    void say('respiration-fin');
  };

  const stop = () => {
    token++;
    running = false;
    stopVoice();
    el.classList.remove('running');
    el.dataset.phase = '';
    word.textContent = 'Prêts ?';
    count.textContent = '';
    setBall(0.5, 0.8);
    foot.replaceChildren(startBtn, nextBtn);
  };

  setBall(0.5, 0);

  return {
    el,
    shown() {
      playMusic('calm', 0.3);
    },
    next() {
      if (running) return true; // on ne coupe pas l'exercice par erreur
      if (!el.classList.contains('finished') && !el.dataset.started) {
        el.dataset.started = '1';
        void run();
        return true;
      }
      return false;
    },
    onKey(e) {
      if (e.key === 'Escape' && running) {
        stop();
        return true;
      }
      return false;
    },
    onOverlay(open) {
      if (open && running) stop();
    },
    destroy() {
      token++;
      stopVoice();
      playMusic(null);
    },
  };
};
