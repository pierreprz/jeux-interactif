/*
 * Vrai ou faux ? Trois affirmations par chapitre. La classe vote avec le pouce
 * (en haut = vrai, en bas = faux), puis on révèle la réponse et l'explication.
 */
import {app, forward, type Screen} from '../app';
import {playMusic, say, sfx, stopVoice} from '../audio';
import {chapterOf} from '../data';
import {btn, fill, h, icon, raw, thumbSvg, tone} from '../dom';
import {state} from '../store';
import {backdrop, readBtn} from './common';

export const quizScreen = (num: number): Screen => {
  const ch = chapterOf(num);
  const items = ch.quiz;
  let i = 0;
  let revealed = false;

  const progress = h('div.qz-progress');
  const counter = h('div.qz-counter');
  const statement = h('div.qz-statement');
  const stamp = h('div.qz-stamp');
  const explain = h('div.qz-explain');
  const card = h('div.qz-card', null, h('div.qz-quote', null, '“'), statement, stamp, explain);
  const thumbs = h(
    'div.qz-thumbs',
    null,
    h('div.qz-thumb.up', null, raw(thumbSvg(true)), h('span', null, 'Vrai')),
    h('div.qz-thumb.down', null, raw(thumbSvg(false)), h('span', null, 'Faux')),
  );
  const revealBtn = btn([icon('eye'), h('span', null, 'Révéler la réponse')], () => reveal(), 'btn-primary huge');
  const nextBtn = btn([h('span', null, 'Affirmation suivante'), icon('next')], () => go(i + 1), 'btn-primary huge');
  const endBtn = btn([h('span', null, 'Bilan du chapitre'), icon('next')], () => forward(), 'btn-primary huge');
  const prevBtn = btn([icon('prev')], () => go(i - 1), 'btn-ghost light qz-prev', {title: 'Affirmation précédente', 'aria-label': 'Affirmation précédente'});
  const listen = readBtn(() => void say(`${ch.id}-quiz${i + 1}`, true), 'Écouter');
  const foot = h('footer.qz-foot');

  const el = h(
    'section.s-quiz',
    {style: tone(ch.color, ch.colorDark)},
    backdrop(ch.color, ch.colorDark, `quiz${num}`, {n: 14}),
    h('header.heading.qz-head', null, h('div.kicker', null, `Chapitre ${num} · Vrai ou faux ?`), h('h1.title', null, 'Vrai ou faux ?'), counter),
    progress,
    card,
    thumbs,
    foot,
  );

  const render = (read = true) => {
    const q = items[i];
    revealed = false;
    el.classList.remove('revealed', 'is-true', 'is-false');
    counter.textContent = `Affirmation ${i + 1} sur ${items.length}`;
    progress.replaceChildren(...items.map((_, k) => h('span.qz-dot', {class: k < i ? 'done' : k === i ? 'now' : ''})));
    statement.textContent = q.statement;
    stamp.textContent = q.answer ? 'VRAI' : 'FAUX';
    fill(explain, h('p', null, q.explanation), q.source ? h('div.qz-source', null, `Source : ${q.source}`) : null);
    card.classList.remove('flip');
    void card.offsetWidth;
    card.classList.add('flip');
    foot.replaceChildren(i > 0 ? prevBtn : h('span'), listen, h('div.qz-hint', null, 'Pouce en haut : vrai. Pouce en bas : faux.'), revealBtn);
    if (read && state.settings.readAloud) void say(`${ch.id}-quiz${i + 1}`, true);
  };

  const reveal = (quiet = false) => {
    if (revealed) return;
    revealed = true;
    stopVoice();
    const q = items[i];
    el.classList.add('revealed', q.answer ? 'is-true' : 'is-false');
    if (!quiet) sfx(q.answer ? 'ding' : 'pop', 0.4);
    const last = i === items.length - 1;
    foot.replaceChildren(i > 0 ? prevBtn : h('span'), h('div.qz-hint', null, 'Qui avait trouvé ? Pourquoi ?'), last ? endBtn : nextBtn);
  };

  const go = (k: number) => {
    if (k < 0 || k >= items.length) return;
    stopVoice();
    i = k;
    render();
  };

  // En revenant du bilan, on retrouve la dernière affirmation déjà révélée.
  const back = app.dir === -1;
  if (back) {
    i = items.length - 1;
    render(false);
    reveal(true);
  } else render();

  return {
    el,
    shown() {
      playMusic(null);
      if (!back && !state.settings.readAloud) void say('vrai-ou-faux');
    },
    next() {
      if (!revealed) {
        reveal();
        return true;
      }
      if (i < items.length - 1) {
        go(i + 1);
        return true;
      }
      return false;
    },
    prev() {
      if (revealed) {
        render();
        return true;
      }
      if (i > 0) {
        go(i - 1);
        return true;
      }
      return false;
    },
    onKey(e) {
      const k = e.key.toLowerCase();
      if (k === 'v' || k === 'f') {
        reveal();
        return true;
      }
      return false;
    },
    destroy() {
      stopVoice();
    },
  };
};
