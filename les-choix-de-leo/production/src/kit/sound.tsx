import React from 'react';
import {Sequence, interpolate, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {Timeline} from '../timeline';
import {FPS} from '../theme';

/* =========================================================
 * Bande-son : voix + musiques (avec atténuation sous les voix)
 * + bruitages.
 * ======================================================= */
export type MusicTrack = 'theme' | 'party' | 'tension' | 'night' | 'game' | 'stress' | 'calm' | 'christmas' | 'regret' | 'triumph';
export type MusicCue = {
  track: MusicTrack;
  /** Image absolue de début. */
  from: number;
  /** Image absolue de fin (fondu de sortie inclus). */
  to: number;
  vol?: number;
  fadeIn?: number;
  fadeOut?: number;
  /** Décalage dans le morceau (s). */
  offset?: number;
};
export type SfxName =
  | 'whoosh'
  | 'whoosh-down'
  | 'pop'
  | 'blip'
  | 'heartbeat'
  | 'buzz'
  | 'can'
  | 'cough'
  | 'clink'
  | 'boom'
  | 'riser'
  | 'knock'
  | 'wind'
  | 'coin'
  | 'levelup'
  | 'gameover'
  | 'ding'
  | 'notif'
  | 'sparkle'
  | 'success'
  | 'tick'
  | 'tock'
  | 'applause'
  | 'bell'
  | 'jingle'
  | 'magic'
  | 'stinger';
export type SfxCue = {sfx: SfxName; at: number; vol?: number; rate?: number};

const TRACK_LEN: Record<MusicTrack, number> = {
  theme: 64.0,
  party: 71.6,
  tension: 49.7,
  night: 72.6,
  game: 57.7,
  stress: 69.2,
  calm: 77.7,
  christmas: 76.0,
  regret: 58.9,
  triumph: 62.6,
};

/** Activité vocale lissée (0..1) à l'image absolue f. */
const voiceActivity = (tl: Timeline, f: number) => {
  let v = 0;
  for (const s of tl.segs) {
    if (f >= s.start - 8 && f <= s.end + 10) {
      const a = interpolate(f, [s.start - 8, s.start, s.end, s.end + 10], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      v = Math.max(v, a);
    }
  }
  return v;
};

export const Soundtrack: React.FC<{tl: Timeline; music: MusicCue[]; sfx: SfxCue[]; musicBase?: number; duck?: number}> = ({tl, music, sfx, musicBase = 0.42, duck = 0.42}) => {
  return (
    <>
      {tl.segs.map((s) => (
        <Sequence key={'v' + s.id} from={s.start} durationInFrames={s.len + 6} name={`Voix ${s.id}`} layout="none">
          <Audio src={staticFile(`voice/${tl.videoId}/${s.id}.wav`)} volume={1} />
        </Sequence>
      ))}
      {music.map((m, i) => {
        const len = Math.max(1, m.to - m.from);
        const fi = m.fadeIn ?? 20;
        const fo = m.fadeOut ?? 30;
        const base = (m.vol ?? 1) * musicBase;
        const trackFrames = Math.floor(TRACK_LEN[m.track] * FPS) - 10;
        const offset = Math.round((m.offset ?? 0) * FPS);
        return (
          <Sequence key={'m' + i} from={m.from} durationInFrames={len} name={`Musique ${m.track}`} layout="none">
            <Audio
              src={staticFile(`music/${m.track}.wav`)}
              trimBefore={offset}
              loop={len + offset > trackFrames}
              volume={(f) => {
                const abs = m.from + f;
                const env = interpolate(f, [0, fi, len - fo, len], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
                const d = 1 - duck * voiceActivity(tl, abs);
                return base * env * d;
              }}
            />
          </Sequence>
        );
      })}
      {sfx.map((s, i) => (
        <Sequence key={'s' + i} from={Math.max(0, Math.round(s.at))} durationInFrames={Math.round(9 * FPS)} name={`Bruitage ${s.sfx}`} layout="none">
          <Audio src={staticFile(`sfx/${s.sfx}.wav`)} volume={s.vol ?? 0.6} playbackRate={s.rate ?? 1} />
        </Sequence>
      ))}
    </>
  );
};
