/*
 * Les choix de Léo — application de jeu à projeter en classe.
 * Point d'entrée : construit la scène, la barre d'outils, le clavier, et
 * affiche l'étape demandée dans l'adresse (#/vote/1…) ou l'accueil.
 */
import './style.css';
import {app, fit, go, next, onStep, prev, themeOf, type Screen} from './app';
import {preloadSfx, sfx, unlockAudio, playMusic} from './audio';
import {chapterNumOf, chapterOf, parseStep, stepId, stepLabel, type Step} from './data';
import {h, raw, ICON} from './dom';
import {closeOverlay, currentOverlay, onOverlayChange, openOverlay, toggleOverlay} from './overlays';
import {save, state} from './store';
import {breathScreen} from './screens/breath';
import {chapterScreen} from './screens/chapter';
import {endScreen} from './screens/end';
import {homeScreen} from './screens/home';
import {quizScreen} from './screens/quiz';
import {recapScreen} from './screens/recap';
import {reflectScreen} from './screens/reflect';
import {videoScreen} from './screens/video';
import {voteScreen} from './screens/vote';

const factory = (s: Step): Screen => {
  switch (s.kind) {
    case 'home':
      return homeScreen();
    case 'video':
      return videoScreen(s.id);
    case 'chapter':
      return chapterScreen(s.ch);
    case 'vote':
      return voteScreen(s.ch);
    case 'reflect':
      return reflectScreen(s.ch, s.key);
    case 'breath':
      return breathScreen(s.ch);
    case 'quiz':
      return quizScreen(s.ch);
    case 'recap':
      return recapScreen(s.ch);
    case 'end':
      return endScreen();
  }
};

/* ---------------- Barre d'outils ---------------- */

const tool = (ic: keyof typeof ICON, label: string, key: string, onclick: () => void) =>
  h(
    'button.tool',
    {type: 'button', onclick, 'aria-label': label, dataset: {tip: key ? `${label} (${key})` : label}},
    raw(ICON[ic], 'ico'),
  );

const isFull = () => Boolean(document.fullscreenElement || (document as unknown as {webkitFullscreenElement?: Element}).webkitFullscreenElement);
const toggleFullscreen = () => {
  const d = document as unknown as {webkitExitFullscreen?: () => void};
  const e = document.documentElement as unknown as {webkitRequestFullscreen?: () => void};
  if (isFull()) (document.exitFullscreen?.() ?? d.webkitExitFullscreen?.());
  else (document.documentElement.requestFullscreen?.() ?? e.webkitRequestFullscreen?.())?.catch?.(() => undefined);
};

const boot = () => {
  const stage = h('div#stage');
  const layer = h('div.layer');
  app.stage = stage;
  app.layer = layer;
  app.factory = factory;

  /* Fil d'Ariane */
  const crumbDot = h('span.crumb-dot');
  const crumbText = h('span.crumb-text');
  const crumbStep = h('span.crumb-step');
  const crumb = h('button.crumb', {type: 'button', onclick: () => openOverlay('sommaire'), title: 'Sommaire (S)'}, crumbDot, crumbText, crumbStep);

  /* Barre d'outils */
  const ccBtn = tool('cc', 'Sous-titres de la narration', 'T', () => {
    state.settings.captions = !state.settings.captions;
    save();
    refreshTools();
    window.dispatchEvent(new Event('leo:settings'));
  });
  const soundBtn = tool('sound', 'Musique et bruitages', '', () => {
    const on = !(state.settings.sound || state.settings.music);
    state.settings.sound = on;
    state.settings.music = on;
    save();
    refreshTools();
    if (!on) playMusic(null);
    else app.screen?.shown?.();
  });
  const fullBtn = tool('full', 'Plein écran', 'F', toggleFullscreen);
  const toolbar = h(
    'nav.toolbar',
    {'aria-label': 'Outils'},
    tool('home', 'Accueil', '', () => void go({kind: 'home'})),
    tool('list', 'Sommaire', 'S', () => toggleOverlay('sommaire')),
    tool('book', 'Carnet de route', 'J', () => toggleOverlay('carnet')),
    tool('teacher', 'Espace animateur', 'M', () => toggleOverlay('animateur')),
    tool('heart', 'Besoin d’en parler ?', '', () => toggleOverlay('ressources')),
    h('span.tool-sep'),
    ccBtn,
    soundBtn,
    tool('help', 'Comment jouer ?', 'H', () => toggleOverlay('aide')),
    fullBtn,
  );

  /* Flèches de navigation (souris) */
  const navPrev = h('button.nav-arrow.prev', {type: 'button', onclick: () => prev(), 'aria-label': 'Étape précédente', title: 'Étape précédente (←)'}, raw(ICON.prev, 'ico'));
  const blackout = h('div.blackout', {onclick: () => setBlackout(false)}, h('span', null, 'Écran noir — appuyez sur « . » ou cliquez pour revenir'));

  const refreshTools = () => {
    ccBtn.classList.toggle('active', state.settings.captions);
    const soundOn = state.settings.sound || state.settings.music;
    soundBtn.replaceChildren(raw(soundOn ? ICON.sound : ICON.mute, 'ico'));
    soundBtn.classList.toggle('off', !soundOn);
    fullBtn.replaceChildren(raw(isFull() ? ICON.exitFull : ICON.full, 'ico'));
    fullBtn.dataset.tip = isFull() ? 'Quitter le plein écran (F)' : 'Plein écran (F)';
  };
  onOverlayChange(() => refreshTools());
  window.addEventListener('leo:toolbar', () => refreshTools());
  document.addEventListener('fullscreenchange', refreshTools);
  document.addEventListener('webkitfullscreenchange', refreshTools);

  onStep((s) => {
    const n = chapterNumOf(s);
    const t = themeOf(s);
    stage.style.setProperty('--theme', t.c);
    stage.style.setProperty('--theme-d', t.d);
    stage.dataset.kind = s.kind;
    crumb.style.setProperty('--c', t.c);
    if (s.kind === 'home') {
      crumb.classList.add('hidden');
    } else {
      crumb.classList.remove('hidden');
      crumbDot.textContent = n >= 1 && n <= 4 ? String(n) : '★';
      crumbText.textContent = n >= 1 && n <= 4 ? chapterOf(n).title : n === 0 ? 'Prologue' : 'Épilogue';
      crumbStep.textContent = s.kind === 'chapter' ? '' : stepLabel(s);
    }
    navPrev.classList.toggle('hidden', s.kind === 'home');
    document.title = s.kind === 'home' ? 'Les choix de Léo' : `${crumbText.textContent}${crumbStep.textContent ? ` · ${crumbStep.textContent}` : ''} — Les choix de Léo`;
    refreshTools();
  });

  stage.append(layer, crumb, toolbar, navPrev, blackout);
  document.body.append(stage);
  fit();
  window.addEventListener('resize', fit);

  /* ---------------- Écran noir ---------------- */
  const setBlackout = (on: boolean) => {
    blackout.classList.toggle('on', on);
    app.screen?.onOverlay?.(on);
  };

  /* ---------------- Interface qui s'efface (vidéos) ---------------- */
  let idle = 0;
  const wake = () => {
    stage.classList.add('ui-awake');
    window.clearTimeout(idle);
    idle = window.setTimeout(() => stage.classList.remove('ui-awake'), 2600);
  };
  stage.addEventListener('pointermove', wake);
  stage.addEventListener('pointerdown', wake);

  /* Un clic de souris ne laisse pas le focus sur le bouton (sinon Espace le ré-active). */
  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest?.('button');
    if (b && (e as MouseEvent).detail > 0) (b as HTMLButtonElement).blur();
  });

  /* ---------------- Clavier et télécommande ---------------- */
  document.addEventListener('keydown', (e) => {
    unlockAudio();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target as HTMLElement;
    const tag = t?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t?.isContentEditable) {
      if (e.key === 'Escape') t.blur();
      return;
    }
    const key = e.key;
    const lower = key.length === 1 ? key.toLowerCase() : key;
    const onButton = tag === 'BUTTON' || tag === 'A';

    if (blackout.classList.contains('on')) {
      if (key === '.' || key === 'Escape' || key === 'b' || key === 'B') setBlackout(false);
      e.preventDefault();
      return;
    }

    if (currentOverlay()) {
      if (key === 'Escape') {
        closeOverlay();
        e.preventDefault();
      } else if (lower === 's') toggleOverlay('sommaire');
      else if (lower === 'm') toggleOverlay('animateur');
      else if (lower === 'j') toggleOverlay('carnet');
      else if (lower === 'h' || key === '?') toggleOverlay('aide');
      else if (lower === 'f') toggleFullscreen();
      return;
    }

    if ((key === ' ' || key === 'Enter') && onButton) return; // laisse le bouton réagir
    if (app.screen?.onKey?.(e)) {
      e.preventDefault();
      return;
    }
    switch (lower) {
      case 'ArrowRight':
      case 'PageDown':
      case 'Enter':
      case ' ':
        e.preventDefault();
        next();
        break;
      case 'ArrowLeft':
      case 'PageUp':
      case 'Backspace':
        e.preventDefault();
        prev();
        break;
      case 'f':
        toggleFullscreen();
        break;
      case 's':
        openOverlay('sommaire');
        break;
      case 'm':
        openOverlay('animateur');
        break;
      case 'j':
        openOverlay('carnet');
        break;
      case 'h':
      case '?':
        openOverlay('aide');
        break;
      case 't':
        state.settings.captions = !state.settings.captions;
        save();
        refreshTools();
        window.dispatchEvent(new Event('leo:settings'));
        sfx('blip', 0.3);
        break;
      case '.':
        setBlackout(true);
        break;
      case 'Home':
        void go({kind: 'home'});
        break;
      default:
        return;
    }
  });
  document.addEventListener('pointerdown', unlockAudio, {capture: true});

  preloadSfx(['pop', 'blip', 'tick', 'coin', 'whoosh', 'sparkle', 'ding', 'bell', 'success']);

  // Dans l'aperçu en ligne de Claude, une nouvelle version recharge la page :
  // on mémorise l'étape en cours pour y revenir (sans effet ailleurs).
  type HotData = {step?: string};
  type Hot = {snapshot?: (fn: () => HotData) => void; ready?: (fn: (d?: HotData) => void) => void; data?: HotData};
  const hot = (window as unknown as {claude?: {hot?: Hot}}).claude?.hot;
  hot?.snapshot?.(() => ({step: `#/${stepId(app.step)}`}));
  let booted = false;
  const boot = (d?: HotData) => {
    if (booted) return;
    booted = true;
    const fromHash = location.hash.length > 2 ? parseStep(location.hash) : null;
    const start = fromHash ?? (d?.step ? parseStep(d.step) : null) ?? {kind: 'home' as const};
    void go(start, {anim: 'none', push: false});
  };
  if (hot?.ready) {
    hot.ready(boot);
    window.setTimeout(() => boot(), 1500);
  } else boot(hot?.data);

  // Adresse modifiée à la main (ou lien direct vers une étape).
  window.addEventListener('hashchange', () => {
    const s = parseStep(location.hash);
    if (s && stepId(s) !== stepId(app.step)) {
      closeOverlay();
      void go(s);
    }
  });
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
