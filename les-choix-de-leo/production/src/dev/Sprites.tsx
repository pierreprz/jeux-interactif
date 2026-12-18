import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Character, CharacterProps} from '../kit/Character';
import {Magnifier} from '../kit/props';
import {TimelineProvider} from '../timeline';
import {timelineOf} from '../videos/common';
import {EPILOGUE_DEF, HeroLeo, P_LOUPE, SERENE} from '../videos/epilogue';
import {ensureFonts} from '../theme';

ensureFonts();

/*
 * Personnages détourés (PNG transparents) pour habiller l'application de jeu.
 * Rendu : node scripts/render.mjs sprites
 */
type Pers = Partial<CharacterProps> & {id: string; x: number};
type SpriteDef = {chars?: Pers[]; hero?: boolean};

export const SPRITE_SIZE = {w: 1400, h: 1000};
const FLOOR = 960;

export const SPRITES: Record<string, SpriteDef> = {
  'leo-wave': {chars: [{id: 'leo', x: 700, s: 1.5, expr: 'happy', pose: 'wave'}]},
  'leo-think': {chars: [{id: 'leo', x: 700, s: 1.5, expr: 'thinking', pose: 'shrug', look: [0.3, -0.7], hands: {R: 'open', L: 'open'}}]},
  'leo-calm': {chars: [{id: 'leo', x: 700, s: 1.5, expr: SERENE, pose: 'heart', turn: 0}]},
  'leo-loupe': {
    chars: [
      {
        id: 'leo',
        x: 700,
        s: 1.5,
        expr: 'thinking',
        pose: P_LOUPE,
        turn: 0,
        holdR: (
          <g transform="translate(-52 -52)">
            <Magnifier r={40} />
          </g>
        ),
      },
    ],
  },
  'leo-hero': {hero: true},
  'leo-cheer': {chars: [{id: 'leo', x: 700, s: 1.5, expr: 'laugh', pose: 'cheer', turn: 0}]},
  'ines-wave': {chars: [{id: 'ines', x: 700, s: 1.5, expr: 'happy', pose: 'wave', face: -1}]},
  'sami-thumbs': {chars: [{id: 'sami', x: 700, s: 1.5, expr: 'happy', pose: 'thumbs', face: -1}]},
  'diallo-wave': {chars: [{id: 'diallo', x: 700, s: 1.12, expr: 'smile', pose: 'wave'}]},
  trio: {
    chars: [
      {id: 'ines', x: 420, s: 1.3, expr: 'happy', pose: 'hips'},
      {id: 'sami', x: 980, s: 1.3, expr: 'laugh', pose: 'thumbs', face: -1},
      {id: 'leo', x: 700, s: 1.38, expr: 'happy', pose: 'wave', turn: 0.15},
    ],
  },
  classe: {
    chars: [
      {id: 'kid1', x: 230, s: 1.05, expr: 'happy', pose: 'wave', seed: 1},
      {id: 'kid3', x: 470, s: 1.05, expr: 'thinking', pose: 'idle', look: [0.2, -0.6], seed: 2},
      {id: 'ines', x: 700, s: 1.08, expr: 'happy', pose: 'wave', face: -1, seed: 3},
      {id: 'kid2', x: 930, s: 1.05, expr: 'smile', pose: 'thumbs', face: -1, seed: 4},
      {id: 'kid4', x: 1170, s: 1.05, expr: 'laugh', pose: 'wave', face: -1, seed: 5},
    ],
  },
};

export const Sprite: React.FC<{name: string}> = ({name}) => {
  const def = SPRITES[name];
  if (!def) throw new Error('Sprite inconnu : ' + name);
  return (
    <AbsoluteFill>
      <TimelineProvider tl={timelineOf(EPILOGUE_DEF)}>
        {def.hero ? <HeroLeo x={700} y={FLOOR} s={1.5} k={1} p={{expr: 'proud', pose: 'hips'}} /> : null}
        {(def.chars ?? []).map((c, i) => (
          <Character key={i} y={FLOOR} shadow={false} {...c} />
        ))}
      </TimelineProvider>
    </AbsoluteFill>
  );
};
