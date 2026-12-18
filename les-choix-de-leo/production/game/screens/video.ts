/*
 * Lecteur vidéo : sous-titres « karaoké » de la narration (mot à mot),
 * commandes qui s'effacent, carte de fin avec enchaînement automatique.
 */
import {forward, type Screen} from '../app';
import {CHARACTERS, TIMINGS, VIDEO_BY_ID, type TSeg} from '../data';
import {CHAR_COLORS} from '../data';
import {btn, h, icon, powerBadge} from '../dom';
import {save, state} from '../store';
import {stopMusic} from '../audio';

const fmt = (t: number) => {
  const s = Math.max(0, Math.floor(t));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const KIND_LABEL: Record<string, string> = {thought: 'pense', phone: 'message', ad: 'publicité', notif: 'notification'};

export const videoScreen = (id: string): Screen => {
  const info = VIDEO_BY_ID[id];
  const tm = TIMINGS[id] ?? {duration: 0, segs: [], poster: 0};
  const isSituation = Boolean(info.ch && !info.choice);
  const isSuite = Boolean(info.choice);

  const video = h('video.vid', {
    src: `videos/${id}.mp4`,
    poster: `videos/${id}.jpg`,
    preload: 'auto',
    playsinline: true,
    'aria-label': info.title,
  });

  /* ---------- Sous-titres ---------- */
  const capWho = h('span.cap-who');
  const capLine = h('span.cap-line');
  const cap = h('div.cap', {'aria-live': 'off'}, capWho, capLine);
  let segIdx = -1;
  let words: HTMLElement[] = [];
  let litUpTo = -1;

  const segAt = (t: number): number => {
    const segs = tm.segs;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const nextStart = i + 1 < segs.length ? segs[i + 1].start : Infinity;
      const hold = Math.max(0.1, Math.min(0.9, nextStart - s.end - 0.08));
      // Les répliques des personnages sont déjà dans les bulles de la vidéo :
      // on ne sous-titre que la narration (et la publicité).
      if (t >= s.start - 0.15 && t <= s.end + hold) return s.who === 'narr' ? i : -1;
    }
    return -1;
  };

  const showSeg = (i: number) => {
    segIdx = i;
    litUpTo = -1;
    if (i < 0) {
      cap.classList.remove('on');
      return;
    }
    const s: TSeg = tm.segs[i];
    const c = CHAR_COLORS[s.who] ?? '#FFFFFF';
    cap.style.setProperty('--who', c);
    cap.className = `cap on${s.kind ? ` k-${s.kind}` : ''}${s.who === 'narr' ? ' narr' : ''}`;
    if (s.who === 'narr' && s.kind !== 'ad') {
      capWho.textContent = '';
      capWho.style.display = 'none';
    } else {
      capWho.style.display = '';
      capWho.textContent = s.kind === 'ad' ? 'Publicité' : `${CHARACTERS[s.who]?.name ?? ''}${s.kind && KIND_LABEL[s.kind] ? ` (${KIND_LABEL[s.kind]})` : ''}`;
    }
    capLine.textContent = '';
    words = s.words.map(([w]) => h('span.w', null, w));
    words.forEach((w, k) => {
      if (k) capLine.append(' ');
      capLine.append(w);
    });
  };

  const updateCaptions = (t: number) => {
    const i = segAt(t);
    if (i !== segIdx) showSeg(i);
    if (i < 0) return;
    const ws = tm.segs[i].words;
    let upTo = -1;
    for (let k = 0; k < ws.length; k++) if (t >= ws[k][1] - 0.03) upTo = k;
    if (upTo !== litUpTo) {
      words.forEach((w, k) => w.classList.toggle('lit', k <= upTo));
      litUpTo = upTo;
    }
  };

  /* ---------- Commandes ---------- */
  const playBtn = btn(icon('play'), () => toggle(), 'vb-btn vb-play', {title: 'Lecture / pause (Espace)'});
  const backBtn = btn(icon('back10'), () => seek(video.currentTime - 10), 'vb-btn', {title: 'Reculer de 10 secondes (←)'});
  const fill = h('div.vb-fill');
  const knob = h('div.vb-knob');
  const ticks = h(
    'div.vb-ticks',
    null,
    tm.segs.map((s) => h('span.vb-tick', {style: `left:${(s.start / (tm.duration || 1)) * 100}%`})),
  );
  const track = h('div.vb-track', null, h('div.vb-rail', null, fill, ticks), knob);
  const time = h('span.vb-time', null, `0:00 / ${fmt(tm.duration)}`);
  const ccBtn = btn(icon('cc'), () => setCaptions(!state.settings.captions), 'vb-btn vb-cc', {title: 'Sous-titres de la narration (T)'});
  const skipBtn = btn([h('span', null, 'Passer'), icon('skip')], () => forward(), 'vb-skip', {title: 'Passer à l’étape suivante (N)'});
  const bar = h('div.vbar', null, playBtn, backBtn, track, time, ccBtn, skipBtn);

  const bigPlay = btn(icon('play'), () => play(), 'vbig', {title: 'Lecture', 'aria-label': 'Lecture'});

  /* ---------- Carte de fin ---------- */
  const nextLabel = isSituation ? 'À vous de voter !' : isSuite ? 'On en discute ?' : id === 'prologue' ? 'C’est parti !' : 'Le mot de la fin';
  const ring = h('span.ring', {html: '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/></svg>'});
  const contBtn = btn([h('span', null, 'Continuer'), icon('next'), ring], () => forward(), 'btn-primary big vend-next');
  const stayBtn = btn('Rester ici', () => cancelAuto(), 'btn-ghost vend-stay');
  const endCard = h(
    'div.vend',
    null,
    h(
      'div.vend-card',
      null,
      h('div.vend-kicker', null, info.title),
      h('div.vend-title', null, nextLabel),
      info.skills.length
        ? h('div.vend-skills', {class: info.skills.length > 3 ? 'many' : ''}, h('span.vend-sk-label', null, 'Super-pouvoirs en jeu :'), info.skills.map((k) => powerBadge(k, info.skills.length > 3 ? 84 : 100)))
        : null,
      h('div.vend-actions', null, btn([icon('replay'), h('span', null, 'Revoir')], () => restart(), 'btn-ghost'), stayBtn, contBtn),
    ),
  );

  const errBox = h(
    'div.verr',
    null,
    h('div.verr-card', null,
      h('div.verr-title', null, 'Vidéo introuvable'),
      h('p', null, `Le fichier « videos/${id}.mp4 » n’a pas pu être lu. Vérifiez que le dossier « videos » se trouve bien à côté du fichier index.html.`),
      h('div.verr-actions', null, btn('Réessayer', () => { video.load(); errBox.classList.remove('on'); }, 'btn-ghost'), btn('Passer cette vidéo', () => forward(), 'btn-primary')),
    ),
  );

  const el = h('section.s-video', {class: state.settings.captions ? 'cc-on' : ''}, video, cap, bigPlay, bar, endCard, errBox);

  /* ---------- Logique ---------- */
  let raf = 0;
  let autoTimer = 0;
  let wasPlaying = false;
  let dragging = false;

  const loop = () => {
    const t = video.currentTime;
    if (state.settings.captions) updateCaptions(t);
    const d = video.duration || tm.duration || 1;
    if (!dragging) {
      const p = Math.min(1, t / d);
      fill.style.width = `${p * 100}%`;
      knob.style.left = `${p * 100}%`;
    }
    time.textContent = `${fmt(t)} / ${fmt(d)}`;
    raf = requestAnimationFrame(loop);
  };

  const setPlayingUi = () => {
    const playing = !video.paused && !video.ended;
    playBtn.replaceChildren(icon(playing ? 'pause' : 'play'));
    el.classList.toggle('paused', video.paused && !video.ended);
    el.classList.toggle('playing', playing);
    document.getElementById('stage')?.classList.toggle('vid-paused', !playing);
  };

  const play = () => {
    endCard.classList.remove('on');
    cancelAuto();
    // Lecture refusée (lien direct sans clic préalable) : on affiche le gros bouton.
    video.play().catch(() => setPlayingUi());
  };
  const pause = () => video.pause();
  const toggle = () => (video.paused || video.ended ? play() : pause());
  const seek = (t: number) => {
    video.currentTime = Math.max(0, Math.min(t, (video.duration || tm.duration) - 0.05));
    if (video.currentTime < (video.duration || tm.duration) - 0.2) endCard.classList.remove('on');
  };
  const restart = () => {
    seek(0);
    play();
  };

  const setCaptions = (on: boolean) => {
    state.settings.captions = on;
    save();
    window.dispatchEvent(new Event('leo:toolbar'));
    el.classList.toggle('cc-on', on);
    ccBtn.classList.toggle('active', on);
    if (!on) showSeg(-1);
    else updateCaptions(video.currentTime);
  };
  ccBtn.classList.toggle('active', state.settings.captions);
  const onSettings = () => {
    el.classList.toggle('cc-on', state.settings.captions);
    ccBtn.classList.toggle('active', state.settings.captions);
    if (!state.settings.captions) showSeg(-1);
  };
  window.addEventListener('leo:settings', onSettings);

  const cancelAuto = () => {
    window.clearTimeout(autoTimer);
    autoTimer = 0;
    endCard.classList.remove('auto');
  };

  video.addEventListener('play', setPlayingUi);
  video.addEventListener('pause', setPlayingUi);
  video.addEventListener('ended', () => {
    setPlayingUi();
    showSeg(-1);
    endCard.classList.add('on');
    if (state.settings.autoNext) {
      endCard.classList.add('auto');
      autoTimer = window.setTimeout(() => forward(), 7000);
    }
  });
  video.addEventListener('error', () => errBox.classList.add('on'));
  video.addEventListener('click', toggle);
  endCard.addEventListener('pointerdown', (e) => {
    if (!(e.target as Element).closest('.vend-next')) cancelAuto();
  });

  // Barre de progression : clic ou glisser.
  const seekFromEvent = (e: PointerEvent) => {
    const r = track.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    fill.style.width = `${p * 100}%`;
    knob.style.left = `${p * 100}%`;
    return p * (video.duration || tm.duration);
  };
  track.addEventListener('pointerdown', (e) => {
    dragging = true;
    track.setPointerCapture(e.pointerId);
    seekFromEvent(e);
  });
  track.addEventListener('pointermove', (e) => {
    if (dragging) seekFromEvent(e);
  });
  track.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    seek(seekFromEvent(e));
  });

  return {
    el,
    immersive: true,
    shown() {
      stopMusic();
      raf = requestAnimationFrame(loop);
      play();
    },
    next() {
      if (video.ended || endCard.classList.contains('on')) return false;
      toggle();
      return true;
    },
    prev() {
      if (video.currentTime > 2.5 && !video.ended) {
        seek(video.currentTime - 10);
        return true;
      }
      if (video.ended) {
        restart();
        return true;
      }
      return false;
    },
    onKey(e) {
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'k') {
        toggle();
        return true;
      }
      if (k === 'n') {
        forward();
        return true;
      }
      if (k === 'r' || e.key === 'Home') {
        restart();
        return true;
      }
      if (k === 't') {
        setCaptions(!state.settings.captions);
        return true;
      }
      return false;
    },
    onOverlay(open) {
      if (open) {
        wasPlaying = !video.paused && !video.ended;
        pause();
        cancelAuto();
      } else if (wasPlaying) play();
    },
    destroy() {
      window.removeEventListener('leo:settings', onSettings);
      document.getElementById('stage')?.classList.remove('vid-paused');
      cancelAnimationFrame(raf);
      cancelAuto();
      video.pause();
      // On libère le fichier une fois l'écran parti (après la transition).
      window.setTimeout(() => {
        video.removeAttribute('src');
        video.load();
      }, 900);
    },
  };
};
