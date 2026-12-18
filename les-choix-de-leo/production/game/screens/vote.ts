/*
 * Le vote : lecture des réponses → « 3, 2, 1… Votez ! » (avec les doigts)
 * → comptage facultatif → parole aux élèves → choix de la suite à regarder.
 */
import {go, sleep, type Screen} from '../app';
import {playMusic, say, sfx, stopVoice} from '../audio';
import {chapterOf, KEYS, videoOfChoice, type Key} from '../data';
import {btn, fill, h, handSvg, icon, keyTone, letterBadge, raw, tone} from '../dom';
import {isSeen, save, state} from '../store';
import {backdrop, readBtn} from './common';

type Phase = 'choices' | 'count' | 'voted' | 'talk';

const STARTERS = [
  'J’ai choisi … parce que …',
  'À la place de Léo, je me sentirais …',
  'Je ne suis pas d’accord avec … parce que …',
  'Ce qui pourrait l’aider, c’est …',
];

export const voteScreen = (num: number): Screen => {
  const ch = chapterOf(num);
  const chKey = `ch${num}`;
  let phase: Phase = 'choices';
  let token = 0; // annule les séquences en cours (lecture, compte à rebours)
  const saved = state.votes[chKey];
  const votes = saved ? {...saved} : {A: 0, B: 0, C: 0};

  /* ---------- Cartes ---------- */
  const counters = {} as Record<Key, HTMLElement>;
  const bars = {} as Record<Key, HTMLElement>;
  const cards = {} as Record<Key, HTMLElement>;

  const total = () => votes.A + votes.B + votes.C;
  const majority = (): Key | undefined => {
    if (!total()) return undefined;
    const best = Math.max(votes.A, votes.B, votes.C);
    const tops = KEYS.filter((k) => votes[k] === best);
    return tops.length === 1 ? tops[0] : undefined;
  };

  const bump = (k: Key, d: number) => {
    votes[k] = Math.max(0, Math.min(99, votes[k] + d));
    if (d > 0) sfx('coin', 0.3);
    refreshCounts();
  };

  const refreshCounts = () => {
    const t = total();
    const m = majority();
    for (const k of KEYS) {
      counters[k].textContent = String(votes[k]);
      bars[k].style.setProperty('--p', t ? String(votes[k] / t) : '0');
      bars[k].dataset.pct = t ? `${Math.round((votes[k] / t) * 100)} %` : '';
      cards[k].classList.toggle('top', k === m);
    }
    el.classList.toggle('has-votes', t > 0);
  };

  for (const c of ch.choices) {
    const k = c.key;
    counters[k] = h('span.vc-count', null, '0');
    bars[k] = h('span.vc-bar', null, h('span.vc-bar-fill'));
    cards[k] = h(
      'div.vcard',
      {style: keyTone(k), dataset: {key: k}},
      h('div.vc-top', null, letterBadge(k, 118), h('span.vc-hand', null, raw(handSvg((KEYS.indexOf(k) + 1) as 1 | 2 | 3)))),
      h('div.vc-title', null, c.title),
      h('div.vc-label', null, c.label),
      h(
        'div.vc-tally',
        null,
        btn('−', () => bump(k, -1), 'vc-minus', {title: `Retirer un vote ${k}`, 'aria-label': `Retirer un vote ${k}`}),
        counters[k],
        btn('+', () => bump(k, 1), 'vc-plus', {title: `Ajouter un vote ${k} (touche ${k})`, 'aria-label': `Ajouter un vote ${k}`}),
      ),
      bars[k],
      h('div.vc-go', null, isSeen(`video/${videoOfChoice(num, k)}`) ? h('span.vc-seen', null, icon('eye'), 'déjà vue') : null, h('span.vc-go-txt', null, 'Regarder cette suite'), icon('play')),
      h('span.vc-star', null, '★ Choix de la classe'),
    );
    cards[k].addEventListener('click', () => {
      if (phase === 'talk') choose(k);
      else if (phase === 'choices') readOne(k);
    });
  }

  /* ---------- Éléments ---------- */
  const kicker = h('div.kicker', null, `Chapitre ${num} · Le vote`);
  const title = h('h1.title', null, ch.question);
  const sub = h('p.vote-sub', null, 'Lisez les trois réponses. Au signal, chacun montre son choix avec ses doigts !');
  const big = h('div.count-big');
  const countLayer = h('div.count-layer', null, big);
  const startBtn = btn([icon('vote'), h('span', null, 'Lancer le vote : 3, 2, 1 !')], () => countdown(), 'btn-primary huge');
  const readAllBtn = readBtn(() => readAll(), 'Écouter les réponses');
  const toTalkBtn = btn([h('span', null, 'Parole aux élèves'), icon('next')], () => setPhase('talk'), 'btn-primary huge');
  const recountBtn = btn([icon('replay'), h('span', null, 'Revoter')], () => countdown(), 'btn-ghost');
  const skipVote = btn('Passer le vote', () => setPhase('talk'), 'btn-link');
  const tallyHint = h('div.tally-hint', null, 'Comptez les doigts levés (facultatif) : boutons + et −, ou touches A, B, C.');
  const talkBox = h(
    'div.talk',
    null,
    h('div.talk-head', null, h('span.talk-ico', null, icon('bubble')), h('div', null, h('div.talk-title', null, 'Parole aux élèves'), h('div.talk-q', null, 'Qui veut expliquer son choix ?'))),
    h('div.talk-starters', null, STARTERS.map((s) => h('span.starter', null, s))),
    h('div.talk-rule', null, 'On écoute, on ne se moque pas : chaque avis compte !'),
  );
  const footer = h('div.vote-foot');

  const el = h(
    'section.s-vote',
    {style: tone(ch.color, ch.colorDark)},
    backdrop(ch.color, ch.colorDark, `vote${num}`, {n: 12}),
    h('header.heading.vote-head', null, kicker, title, sub),
    talkBox,
    h('div.vcards', null, KEYS.map((k) => cards[k])),
    footer,
    countLayer,
  );

  /* ---------- Phases ---------- */
  const setPhase = (p: Phase) => {
    token++;
    stopVoice();
    phase = p;
    el.dataset.phase = p;
    for (const k of KEYS) cards[k].classList.remove('reading');
    if (p === 'choices') {
      title.textContent = ch.question;
      sub.textContent = 'Lisez les trois réponses. Au signal, chacun montre son choix avec ses doigts !';
      fill(footer, readAllBtn, h('div.foot-group', null, skipVote, startBtn));
    } else if (p === 'voted') {
      title.textContent = 'Gardez la main levée !';
      sub.textContent = 'Regardez autour de vous : quels choix voyez-vous ?';
      fill(footer, recountBtn, state.settings.tally ? tallyHint : h('div.tally-hint'), toTalkBtn);
      el.classList.toggle('tally-on', state.settings.tally);
    } else if (p === 'talk') {
      state.votes[chKey] = {...votes};
      save();
      title.textContent = 'Quelle suite regarde-t-on ?';
      sub.textContent = '';
      const m = majority();
      footer.replaceChildren(
        btn([icon('replay'), h('span', null, 'Revoter')], () => setPhase('choices'), 'btn-ghost'),
        h('div.talk-hint', null, m ? `Entrée : regarder la suite ${m}, choisie par la classe` : 'Cliquez sur une suite, ou appuyez sur A, B ou C'),
      );
      refreshCounts();
      void say('parole');
    }
  };

  const readOne = async (k: Key) => {
    const my = ++token;
    for (const kk of KEYS) cards[kk].classList.toggle('reading', kk === k);
    await say(`${chKey}-${k}`, true);
    if (my === token) cards[k].classList.remove('reading');
  };

  const readAll = async () => {
    const my = ++token;
    for (const k of KEYS) {
      if (my !== token) return;
      for (const kk of KEYS) cards[kk].classList.toggle('reading', kk === k);
      await say(`${chKey}-${k}`, true);
      if (my !== token) return;
      await sleep(250);
    }
    for (const kk of KEYS) cards[kk].classList.remove('reading');
  };

  const countdown = async () => {
    const my = ++token;
    stopVoice();
    phase = 'count';
    el.dataset.phase = 'count';
    for (const k of KEYS) cards[k].classList.remove('reading');
    countLayer.classList.add('on');
    for (const [n, clip] of [
      ['3', 'trois'],
      ['2', 'deux'],
      ['1', 'un'],
    ] as const) {
      if (my !== token) return;
      big.textContent = n;
      big.className = 'count-big pop';
      sfx('tick', 0.45);
      void say(clip);
      await sleep(1000);
      big.className = 'count-big';
    }
    if (my !== token) return;
    big.textContent = 'Votez !';
    big.className = 'count-big go pop';
    sfx('bell', 0.35);
    void say('votez');
    await sleep(1100);
    if (my !== token) return;
    countLayer.classList.remove('on');
    setPhase('voted');
  };

  const choose = (k: Key) => {
    token++;
    stopVoice();
    state.choice[chKey] = k;
    state.votes[chKey] = {...votes};
    save();
    sfx('success', 0.35);
    cards[k].classList.add('chosen');
    void go({kind: 'video', id: videoOfChoice(num, k)});
  };

  const defaultChoice = (): Key => majority() ?? KEYS.find((k) => !isSeen(`video/${videoOfChoice(num, k)}`)) ?? 'A';

  setPhase('choices');
  refreshCounts();

  return {
    el,
    shown() {
      playMusic(null);
      if (state.settings.readAloud) void readAll();
    },
    next() {
      if (phase === 'choices') void countdown();
      else if (phase === 'count') {
        token++;
        countLayer.classList.remove('on');
        setPhase('voted');
      } else if (phase === 'voted') setPhase('talk');
      else choose(defaultChoice());
      return true;
    },
    prev() {
      if (phase === 'choices') return false;
      if (phase === 'count' || phase === 'voted') {
        countLayer.classList.remove('on');
        setPhase('choices');
      } else setPhase('voted');
      return true;
    },
    onKey(e) {
      const map: Record<string, Key> = {a: 'A', b: 'B', c: 'C', 1: 'A', 2: 'B', 3: 'C', '&': 'A', 'é': 'B', '"': 'C'};
      const k = map[e.key.toLowerCase()];
      if (!k) return false;
      if (phase === 'talk') choose(k);
      else if (phase === 'voted') bump(k, e.shiftKey && /^[abc]$/i.test(e.key) ? -1 : 1);
      else if (phase === 'choices') void readOne(k);
      return true;
    },
    onOverlay(open) {
      if (open) {
        token++;
        stopVoice();
        if (phase === 'count') {
          countLayer.classList.remove('on');
          setPhase('voted');
        }
      }
    },
    destroy() {
      token++;
      if (total()) {
        state.votes[chKey] = {...votes};
        save();
      }
    },
  };
};
