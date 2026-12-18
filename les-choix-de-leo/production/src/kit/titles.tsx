import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, F, H, W, alpha, clamp, darken, ease, lighten} from '../theme';
import {Burst, SoftBg} from './sets-fx';
import {KText, LetterBadge, outline} from './ui';
import {Character} from './Character';
import {Confetti, Sparkles} from './fx';

/** Carte de titre de chapitre. */
export const ChapterTitle: React.FC<{num: number; title: string; theme: string; color: string; dark: string; icon?: React.ReactNode}> = ({
  num,
  title,
  theme,
  color,
  dark,
  icon,
}) => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, 90], [1.12, 1], {...clamp, easing: ease.out});
  const badge = interpolate(f, [2, 16], [0, 1], {...clamp, easing: ease.back});
  const th = interpolate(f, [26, 40], [0, 1], {...clamp, easing: ease.out});
  return (
    <AbsoluteFill style={{transform: `scale(${zoom})`}}>
      <Burst c1={color} c2={dark} speed={0.25} />
      <Sparkles x={W / 2} y={H / 2 - 60} r={720} n={14} c="#FFFFFF" seed={`ct${num}`} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div
          style={{
            transform: `scale(${badge}) rotate(${(1 - badge) * -40}deg)`,
            background: '#FFFFFF',
            borderRadius: 999,
            padding: '14px 46px 10px',
            fontFamily: F.title,
            fontSize: 58,
            color: dark,
            letterSpacing: 4,
            boxShadow: `0 10px 0 ${darken(dark, 0.3)}, 0 20px 40px rgba(0,0,0,0.3)`,
            marginBottom: 30,
          }}
        >
          CHAPITRE {num}
        </div>
      </AbsoluteFill>
      <KText text={title} x={W / 2} y={H / 2 + 70} at={10} size={150} color="#FFFFFF" stroke={darken(dark, 0.2)} stagger={4} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: H / 2 + 230,
          textAlign: 'center',
          opacity: th,
          transform: `translateY(${(1 - th) * 30}px)`,
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 18,
            background: alpha(darken(dark, 0.3), 0.55),
            borderRadius: 999,
            padding: '12px 40px',
            fontFamily: F.round,
            fontWeight: 700,
            fontSize: 44,
            color: '#FFFFFF',
          }}
        >
          {icon}
          {theme}
        </span>
      </div>
    </AbsoluteFill>
  );
};

/** Carte de titre d'une suite (A, B ou C). */
export const SuiteTitle: React.FC<{letter: 'A' | 'B' | 'C'; title: string; chapter: string; color: string}> = ({letter, title, chapter, color}) => {
  const f = useCurrentFrame();
  const lc = letter === 'A' ? C.A : letter === 'B' ? C.B : C.C;
  const b = interpolate(f, [0, 14], [0, 1], {...clamp, easing: ease.back});
  const t = interpolate(f, [8, 22], [0, 1], {...clamp, easing: ease.out});
  return (
    <AbsoluteFill>
      <SoftBg c1={lighten(lc, 0.15)} c2={darken(lc, 0.35)} shapes={['#FFFFFF', color]} seed={`st${letter}`} />
      <div style={{position: 'absolute', left: 230, top: H / 2 - 160, transform: `scale(${b}) rotate(${(1 - b) * 120}deg)`}}>
        <LetterBadge letter={letter} size={320} />
      </div>
      <div style={{position: 'absolute', left: 640, top: H / 2 - 170, width: 1150, opacity: t, transform: `translateX(${(1 - t) * 60}px)`}}>
        <div style={{fontFamily: F.round, fontWeight: 700, fontSize: 40, color: alpha('#FFFFFF', 0.9), letterSpacing: 1}}>{chapter}</div>
        <div style={{fontFamily: F.title, fontSize: 64, color: '#FFFFFF', marginTop: 6, paddingTop: 6, textShadow: outline(darken(lc, 0.5), 5, 4)}}>SUITE {letter}</div>
      </div>
      <KText text={title} x={640} y={H / 2 + 110} at={12} size={104} align="left" w={1240} color="#FFFFFF" stroke={darken(lc, 0.5)} stagger={3} />
    </AbsoluteFill>
  );
};

/** Logo d'ouverture du jeu (prologue). */
export const LogoIntro: React.FC = () => {
  const f = useCurrentFrame();
  const leo = interpolate(f, [8, 30], [0, 1], {...clamp, easing: ease.back});
  const tag = interpolate(f, [40, 56], [0, 1], {...clamp, easing: ease.out});
  return (
    <AbsoluteFill>
      <Burst c1="#5BC8FF" c2="#3A4FD8" speed={0.2} />
      <Confetti start={6} n={90} seed="logo" dur={140} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 140, textAlign: 'center'}}>
        <KText text="Les choix" x={W / 2} y={170} at={4} size={150} color="#FFFFFF" stroke="#1B2470" stagger={4} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: W / 2 - 600,
          top: 270,
          width: 1200,
          textAlign: 'center',
          whiteSpace: 'nowrap',
          transform: `scale(${leo}) rotate(${(1 - leo) * -10}deg)`,
          fontFamily: F.title,
          fontSize: 250,
          color: C.sun,
          textShadow: outline('#1B2470', 14, 12),
          paddingTop: 30,
        }}
      >
        de Léo
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', opacity: tag, transform: `translateY(${(1 - tag) * 30}px)`}}>
        <span style={{background: '#FFFFFF', color: '#1B2470', borderRadius: 999, padding: '16px 50px', fontFamily: F.round, fontWeight: 700, fontSize: 56, boxShadow: '0 10px 0 #1B2470'}}>
          Et toi, tu ferais quoi ?
        </span>
      </div>
      <Character id="leo" x={W / 2 - 640} y={1130} s={1.05} expr="happy" pose="wave" bob={-Math.abs(Math.sin(f * 0.12)) * 10} />
      <Character id="ines" x={W / 2 + 650} y={1130} s={1.0} expr="smile" pose="hips" face={-1} />
    </AbsoluteFill>
  );
};

/** Petite icône pictogramme pour la carte de chapitre. */
export const ThemeIcon: React.FC<{kind: 'puff' | 'screen' | 'can' | 'glass'}> = ({kind}) => (
  <svg width={54} height={54} viewBox="-30 -30 60 60">
    {kind === 'puff' ? <rect x={-9} y={-26} width={18} height={52} rx={8} fill="#FFFFFF" /> : null}
    {kind === 'screen' ? (
      <>
        <rect x={-16} y={-26} width={32} height={52} rx={6} fill="#FFFFFF" />
        <rect x={-11} y={-19} width={22} height={34} rx={3} fill={alpha('#000000', 0.25)} />
      </>
    ) : null}
    {kind === 'can' ? (
      <>
        <rect x={-13} y={-24} width={26} height={48} rx={6} fill="#FFFFFF" />
        <path d="M 2 -14 L -6 2 L 0 2 L -3 14 L 7 -4 L 1 -4 Z" fill={alpha('#000000', 0.35)} />
      </>
    ) : null}
    {kind === 'glass' ? <path d="M -16 -24 L 16 -24 Q 14 0 0 4 Q -14 0 -16 -24 Z M -2 4 L 2 4 L 2 22 L 10 26 L -10 26 L -2 22 Z" fill="#FFFFFF" /> : null}
  </svg>
);
