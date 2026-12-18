/*
 * Sons du jeu : bruitages, musique (une piste à la fois, en fondu) et voix de
 * la narratrice. Simples éléments <audio> : fonctionne aussi en ouvrant
 * index.html directement depuis une clé USB (file://).
 */
import {state} from './store';

const BASE = 'assets/';

/* ---------- Bruitages ---------- */

const pool = new Map<string, HTMLAudioElement>();
const sfxSrc = (name: string) => `${BASE}sfx/${name}.mp3`;

export const preloadSfx = (names: string[]) => {
  for (const n of names) {
    if (pool.has(n)) continue;
    const a = new Audio(sfxSrc(n));
    a.preload = 'auto';
    pool.set(n, a);
  }
};

export const sfx = (name: string, volume = 0.5) => {
  if (!state.settings.sound) return;
  const base = pool.get(name);
  const a = base ? (base.cloneNode(true) as HTMLAudioElement) : new Audio(sfxSrc(name));
  a.volume = volume;
  a.play().catch(() => undefined);
};

/* ---------- Musique ---------- */

const MUSIC_VOL = 0.32;
let music: HTMLAudioElement | null = null;
let musicName = '';
let duck = 1;

const fade = (a: HTMLAudioElement, to: number, ms: number, done?: () => void) => {
  const from = a.volume;
  const t0 = performance.now();
  const step = (t: number) => {
    const k = Math.min(1, (t - t0) / ms);
    a.volume = Math.max(0, Math.min(1, from + (to - from) * k));
    if (k < 1) requestAnimationFrame(step);
    else done?.();
  };
  requestAnimationFrame(step);
};

/** Change la musique de fond (null = silence). */
export const playMusic = (name: string | null, volume = MUSIC_VOL) => {
  const want = state.settings.music ? name : null;
  if (want === musicName && music) {
    fade(music, volume * duck, 400);
    return;
  }
  const old = music;
  if (old) fade(old, 0, 700, () => old.pause());
  music = null;
  musicName = want ?? '';
  if (!want) return;
  const a = new Audio(`${BASE}music/${want}.mp3`);
  a.loop = true;
  a.volume = 0;
  a.dataset.vol = String(volume);
  a.play()
    .then(() => fade(a, volume * duck, 900))
    .catch(() => undefined);
  music = a;
};

export const stopMusic = () => playMusic(null);

/**
 * Les navigateurs bloquent le son tant qu'on n'a pas cliqué ou appuyé sur une
 * touche : au premier geste, on relance la musique prévue.
 */
let unlocked = false;
export const unlockAudio = () => {
  if (unlocked) return;
  unlocked = true;
  const a = music;
  if (a && a.paused) {
    a.play()
      .then(() => fade(a, Number(a.dataset.vol ?? MUSIC_VOL) * duck, 900))
      .catch(() => {
        unlocked = false;
      });
  }
};

const setDuck = (d: number) => {
  duck = d;
  if (music) fade(music, Number(music.dataset.vol ?? MUSIC_VOL) * d, 250);
};

/* ---------- Voix ---------- */

let voice: HTMLAudioElement | null = null;
let voiceDone: (() => void) | null = null;

export const stopVoice = () => {
  if (voice) {
    voice.pause();
    voice = null;
  }
  setDuck(1);
  const d = voiceDone;
  voiceDone = null;
  d?.();
};

/**
 * Joue une phrase de la narratrice (assets/voix/<nom>.mp3).
 * La promesse se résout à la fin (ou à l'arrêt). `force` ignore le réglage « voix ».
 */
export const say = (name: string, force = false): Promise<void> => {
  stopVoice();
  if (!force && !state.settings.voice) return Promise.resolve();
  return new Promise((resolve) => {
    const a = new Audio(`${BASE}voix/${name}.mp3`);
    voice = a;
    voiceDone = resolve;
    setDuck(0.35);
    const end = () => {
      if (voice === a) {
        voice = null;
        setDuck(1);
      }
      if (voiceDone === resolve) voiceDone = null;
      resolve();
    };
    a.addEventListener('ended', end);
    a.addEventListener('error', end);
    a.play().catch(end);
  });
};

export const isSpeaking = () => voice !== null;

/** Coupe tout (changement d'écran, vidéo qui démarre…). */
export const hush = () => {
  stopVoice();
};
