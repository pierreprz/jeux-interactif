import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {segOf, useAbsFrame, useTL} from '../timeline';
import {C, F, H, W, alpha, clamp, darken, ease, lighten} from '../theme';
import {heartPath, starPath} from './Character';
import {SKILLS, SkillId} from '../story/story';

/* =========================================================
 * Outils de texte
 * ======================================================= */
/** Contour épais de texte par ombres multiples (style jeu vidéo). */
export const outline = (c: string, px: number, drop = 0, dropC = 'rgba(0,0,0,0.25)') => {
  const sh: string[] = [];
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    sh.push(`${(Math.cos(a) * px).toFixed(1)}px ${(Math.sin(a) * px).toFixed(1)}px 0 ${c}`);
  }
  if (drop) sh.push(`0 ${px + drop}px 0 ${c}`, `0 ${px + drop + 6}px ${drop * 2}px ${dropC}`);
  return sh.join(', ');
};

export const CHAR_COLORS: Record<string, string> = {
  leo: '#F5A300',
  ines: '#16A89B',
  sami: '#E63946',
  jade: '#F25C9B',
  hugo: '#3A3F5C',
  yanis: '#2A9D8F',
  theo: '#6C7A93',
  maman: '#E76F51',
  papa: '#3F78A6',
  mamie: '#8E52D9',
  fred: '#C1121F',
  lucas: '#1B7F5A',
  lily: '#E63946',
  diallo: '#2A9D8F',
};
export const CHAR_NAMES: Record<string, string> = {
  leo: 'Léo',
  ines: 'Inès',
  sami: 'Sami',
  jade: 'Jade',
  hugo: 'Hugo',
  yanis: 'Yanis',
  theo: 'Théo',
  maman: 'Maman',
  papa: 'Papa',
  mamie: 'Mamie',
  fred: 'Tonton Fred',
  lucas: 'Lucas',
  lily: 'Lily',
  diallo: 'Mme Diallo',
};

/* =========================================================
 * Bulle de dialogue synchronisée sur un segment
 * ======================================================= */
export type BubbleStyle = 'speech' | 'shout' | 'thought' | 'whisper';

export const Bubble: React.FC<{
  seg: string;
  /** Pointe de la bulle (vers la bouche du personnage), en coordonnées de scène. */
  x: number;
  y: number;
  /** Côté où s'étend la bulle par rapport à la pointe. */
  side?: 'left' | 'right' | 'center';
  w?: number;
  size?: number;
  style?: BubbleStyle;
  /** Hauteur de la bulle au-dessus de la pointe. */
  lift?: number;
  /** Prolonge l'affichage après la fin du segment (images). */
  hold?: number;
  name?: boolean;
  text?: string;
  /** Apparition / disparition imposées (images absolues). */
  from?: number;
  to?: number;
}> = ({seg, x, y, side = 'right', w = 720, size = 46, style = 'speech', lift = 70, hold = 14, name = true, text, from, to}) => {
  const tl = useTL();
  const f = useAbsFrame();
  const s = segOf(tl, seg);
  const appear = from ?? s.start - 5;
  const disappear = to ?? s.end + hold;
  if (f < appear || f > disappear + 8) return null;
  const pin = interpolate(f, [appear, appear + 10], [0, 1], {...clamp, easing: ease.back});
  const pout = interpolate(f, [disappear, disappear + 8], [1, 0], {...clamp, easing: ease.in});
  const k = Math.min(pin, pout);
  const col = CHAR_COLORS[s.who] ?? C.ink;
  const words = text ? text.split(' ').map((t) => ({w: t, s: appear, e: appear})) : s.words;
  const bg = style === 'thought' ? '#F4F1FF' : style === 'shout' ? '#FFF3F0' : '#FFFFFF';
  const border = style === 'shout' ? '#FF5E5B' : style === 'thought' ? '#B7A6FF' : C.ink;
  const left = side === 'right' ? x - 90 : side === 'left' ? x - w + 90 : x - w / 2;
  const originX = side === 'right' ? 90 : side === 'left' ? w - 90 : w / 2;
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top: y - lift,
        width: w,
        transform: `translateY(-100%) scale(${k}) rotate(${style === 'shout' ? -1.5 : 0}deg)`,
        transformOrigin: `${originX}px calc(100% + ${lift}px)`,
        opacity: Math.min(1, k * 1.4),
        zIndex: 50,
      }}
    >
      {name && CHAR_NAMES[s.who] ? (
        <div
          style={{
            display: 'inline-block',
            marginLeft: side === 'left' ? 'auto' : 26,
            float: side === 'left' ? 'right' : undefined,
            marginRight: side === 'left' ? 26 : undefined,
            background: col,
            color: '#fff',
            fontFamily: F.round,
            fontWeight: 700,
            fontSize: 32,
            padding: '6px 22px 8px',
            borderRadius: '18px 18px 0 0',
            letterSpacing: 0.5,
          }}
        >
          {CHAR_NAMES[s.who]}
        </div>
      ) : null}
      <div
        style={{
          clear: 'both',
          position: 'relative',
          background: bg,
          border: `${style === 'shout' ? 7 : 5}px ${style === 'whisper' ? 'dashed' : 'solid'} ${border}`,
          borderRadius: style === 'thought' ? 70 : 38,
          padding: '22px 34px 26px',
          boxShadow: `0 12px 0 ${alpha('#000000', 0.12)}, 0 18px 40px ${alpha('#000000', 0.18)}`,
          fontFamily: F.round,
          fontWeight: 600,
          fontSize: size,
          lineHeight: 1.18,
          color: C.ink,
          fontStyle: style === 'thought' ? 'italic' : 'normal',
          textAlign: 'left',
        }}
      >
        {words.map((wd, i) => {
          const spoken = f >= wd.s - 2;
          const t = interpolate(f, [wd.s - 2, wd.s + 4], [0, 1], clamp);
          return (
            <span
              key={i}
              style={{
                opacity: spoken ? 0.35 + 0.65 * t : 0.35,
                display: 'inline-block',
                transform: `translateY(${spoken ? (1 - t) * -6 : 0}px)`,
                marginRight: '0.26em',
              }}
            >
              {wd.w}
            </span>
          );
        })}
        {style === 'thought' ? null : (
          <svg
            width={80}
            height={lift + 20}
            style={{position: 'absolute', left: originX - 40 + (side === 'right' ? -20 : side === 'left' ? 20 : 0), top: '100%', marginTop: -8, overflow: 'visible'}}
          >
            <path
              d={side === 'left' ? `M 12 0 L 64 0 L ${40 + 22} ${lift + 8} Z` : side === 'right' ? `M 16 0 L 68 0 L ${40 - 22} ${lift + 8} Z` : `M 14 0 L 66 0 L 40 ${lift + 8} Z`}
              fill={bg}
              stroke={border}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <rect x={14} y={-6} width={56} height={14} fill={bg} />
          </svg>
        )}
        {style === 'thought'
          ? [0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: originX - 14 + (side === 'right' ? -i * 18 : side === 'left' ? i * 18 : 0),
                  top: `calc(100% + ${8 + i * 22}px)`,
                  width: 30 - i * 8,
                  height: 30 - i * 8,
                  borderRadius: '50%',
                  background: bg,
                  border: `4px solid ${border}`,
                }}
              />
            ))
          : null}
      </div>
    </div>
  );
};

/* =========================================================
 * Cartouche de temps / lieu (« Samedi soir », « Le lendemain »)
 * ======================================================= */
export const TimeTag: React.FC<{text: string; at: number; dur?: number; color?: string; icon?: 'clock' | 'moon' | 'sun' | 'calendar' | 'none'; x?: number; y?: number}> = ({
  text,
  at,
  dur = 90,
  color = C.sun,
  icon = 'clock',
  x = 70,
  y = 70,
}) => {
  const f = useAbsFrame();
  if (f < at - 2 || f > at + dur + 12) return null;
  const pin = interpolate(f, [at, at + 14], [0, 1], {...clamp, easing: ease.out});
  const pout = interpolate(f, [at + dur, at + dur + 12], [0, 1], {...clamp, easing: ease.in});
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translateX(${(1 - pin) * -500 + pout * -600}px) rotate(-3deg)`,
        background: color,
        borderRadius: 16,
        padding: '14px 30px 14px 22px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        boxShadow: `0 8px 0 ${darken(color, 0.25)}, 0 14px 30px rgba(0,0,0,0.25)`,
        zIndex: 60,
      }}
    >
      {icon !== 'none' ? (
        <svg width={52} height={52} viewBox="-26 -26 52 52">
          {icon === 'clock' ? (
            <>
              <circle r={22} fill="#fff" stroke={C.ink} strokeWidth={4} />
              <path d={`M 0 0 L 0 -14 M 0 0 L ${Math.cos(f * 0.2) * 10} ${Math.sin(f * 0.2) * 10}`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
            </>
          ) : null}
          {icon === 'moon' ? <path d="M 8 -20 A 22 22 0 1 0 20 10 A 16 16 0 1 1 8 -20 Z" fill="#fff" stroke={C.ink} strokeWidth={3} /> : null}
          {icon === 'sun' ? (
            <>
              <circle r={12} fill="#fff" stroke={C.ink} strokeWidth={3} />
              {new Array(8).fill(0).map((_, i) => (
                <rect key={i} x={-2} y={-24} width={4} height={8} rx={2} fill={C.ink} transform={`rotate(${i * 45})`} />
              ))}
            </>
          ) : null}
          {icon === 'calendar' ? (
            <>
              <rect x={-20} y={-18} width={40} height={38} rx={6} fill="#fff" stroke={C.ink} strokeWidth={3} />
              <rect x={-20} y={-18} width={40} height={12} rx={4} fill={C.A} />
            </>
          ) : null}
        </svg>
      ) : null}
      <div style={{fontFamily: F.title, fontSize: 46, color: C.ink, letterSpacing: 1, lineHeight: 1, paddingTop: 6}}>{text}</div>
    </div>
  );
};

/* =========================================================
 * Étiquette de présentation d'un personnage
 * ======================================================= */
export const NameTag: React.FC<{name: string; sub?: string; x: number; y: number; at: number; dur?: number; color?: string; side?: 'left' | 'right'}> = ({
  name,
  sub,
  x,
  y,
  at,
  dur = 100,
  color = C.A,
  side = 'right',
}) => {
  const f = useAbsFrame();
  if (f < at || f > at + dur + 10) return null;
  const pin = interpolate(f, [at, at + 12], [0, 1], {...clamp, easing: ease.back});
  const pout = interpolate(f, [at + dur, at + dur + 10], [1, 0], clamp);
  const k = Math.min(pin, pout);
  return (
    <div
      style={{
        position: 'absolute',
        left: side === 'right' ? x : undefined,
        right: side === 'left' ? W - x : undefined,
        top: y,
        transform: `scale(${k}) rotate(${side === 'right' ? 2 : -2}deg)`,
        transformOrigin: side === 'right' ? 'left center' : 'right center',
        zIndex: 55,
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: 22,
          padding: '12px 28px 14px',
          borderLeft: side === 'right' ? `14px solid ${color}` : undefined,
          borderRight: side === 'left' ? `14px solid ${color}` : undefined,
          boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
        }}
      >
        <div style={{fontFamily: F.title, fontSize: 70, color: C.ink, lineHeight: 1, paddingTop: 8}}>{name}</div>
        {sub ? <div style={{fontFamily: F.round, fontWeight: 600, fontSize: 38, color: darken(color, 0.15), marginTop: 2}}>{sub}</div> : null}
      </div>
    </div>
  );
};

/* =========================================================
 * Texte cinétique (mots qui rebondissent)
 * ======================================================= */
export const KText: React.FC<{
  text: string;
  x: number;
  y: number;
  at: number;
  size?: number;
  color?: string;
  stroke?: string;
  stagger?: number;
  dur?: number;
  font?: string;
  rot?: number;
  w?: number;
  /** Mots à colorer : index → couleur. */
  hi?: Record<number, string>;
  align?: 'center' | 'left' | 'right';
  wiggle?: boolean;
  exit?: number;
}> = ({text, x, y, at, size = 96, color = '#fff', stroke = C.ink, stagger = 3, font = F.title, rot = 0, w = 1700, hi = {}, align = 'center', wiggle = true, exit}) => {
  const f = useAbsFrame();
  if (f < at - 1) return null;
  if (exit !== undefined && f > exit + 12) return null;
  const words = text.split(' ');
  const out = exit !== undefined ? interpolate(f, [exit, exit + 10], [1, 0], {...clamp, easing: ease.in}) : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: align === 'center' ? x - w / 2 : align === 'left' ? x : x - w,
        top: y,
        width: w,
        transform: `translateY(-50%) rotate(${rot}deg) scale(${0.85 + 0.15 * out})`,
        opacity: out,
        textAlign: align,
        lineHeight: 1.08,
        zIndex: 70,
      }}
    >
      {words.map((word, i) => {
        const t0 = at + i * stagger;
        const p = interpolate(f, [t0, t0 + 12], [0, 1], {...clamp, easing: ease.back});
        const wob = wiggle ? Math.sin((f - t0) * 0.12 + i) * 2 : 0;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: font,
              fontSize: size,
              color: hi[i] ?? color,
              textShadow: outline(stroke, Math.max(4, size * 0.07), size * 0.06),
              transform: `translateY(${(1 - p) * 60}px) scale(${p}) rotate(${wob}deg)`,
              opacity: Math.min(1, p * 2),
              margin: `0 ${size * 0.12}px`,
              paddingTop: font === F.title ? size * 0.1 : 0,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

/* =========================================================
 * Pastilles A / B / C et icônes de compétences
 * ======================================================= */
export const LetterBadge: React.FC<{letter: 'A' | 'B' | 'C'; size?: number; fingers?: boolean}> = ({letter, size = 160, fingers}) => {
  const c = letter === 'A' ? C.A : letter === 'B' ? C.B : C.C;
  return (
    <div style={{position: 'relative', width: size, height: size}}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background: `radial-gradient(circle at 35% 30%, ${lighten(c, 0.3)}, ${c} 60%, ${darken(c, 0.2)})`,
          boxShadow: `0 ${size * 0.06}px 0 ${darken(c, 0.35)}, 0 ${size * 0.12}px ${size * 0.2}px rgba(0,0,0,0.3)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: F.title,
          fontSize: size * 0.62,
          color: '#fff',
          paddingTop: size * 0.08,
          textShadow: outline(darken(c, 0.45), size * 0.03),
        }}
      >
        {letter}
      </div>
      {fingers ? (
        <div style={{position: 'absolute', left: size * 0.62, top: size * 0.55}}>
          <VoteHand n={letter === 'A' ? 1 : letter === 'B' ? 2 : 3} size={size * 0.7} />
        </div>
      ) : null}
    </div>
  );
};

/** Main qui montre 1, 2 ou 3 doigts. */
export const VoteHand: React.FC<{n: 1 | 2 | 3; size?: number; skin?: string}> = ({n, size = 200, skin = '#F5C9A3'}) => {
  const sh = darken(skin, 0.18);
  const up = [true, n >= 2, n >= 3, false];
  return (
    <svg width={size} height={size * 1.25} viewBox="-100 -150 200 250" style={{overflow: 'visible'}}>
      {[-45, -15, 15, 45].map((x, i) => {
        const h = up[i] ? [118, 128, 118, 96][i] : 40;
        return <rect key={i} x={x - 15} y={-20 - h} width={30} height={h + 30} rx={15} fill={up[i] ? skin : sh} stroke={darken(skin, 0.35)} strokeWidth={4} />;
      })}
      <path d="M -66 -20 Q -70 70 -10 90 L 30 90 Q 72 70 66 -20 Z" fill={skin} stroke={darken(skin, 0.35)} strokeWidth={4} />
      <path d="M -66 10 Q -96 -10 -82 -40 Q -60 -40 -40 0 Z" fill={skin} stroke={darken(skin, 0.35)} strokeWidth={4} />
      <rect x={-56} y={88} width={102} height={34} rx={12} fill="#FFC233" />
    </svg>
  );
};

export const SkillIcon: React.FC<{id: SkillId; size?: number; color?: string}> = ({id, size = 120, color = '#FFFFFF'}) => {
  const c = color;
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100">
      {id === 'pression' ? <path d="M 0 -36 L 30 -24 Q 30 18 0 38 Q -30 18 -30 -24 Z" fill={c} /> : null}
      {id === 'emotions' ? (
        <>
          <circle cx={-10} cy={-10} r={18} fill={c} />
          {new Array(8).fill(0).map((_, i) => (
            <rect key={i} x={-12} y={-40} width={4} height={10} rx={2} fill={c} transform={`rotate(${i * 45} -10 -10)`} />
          ))}
          <path d="M -14 30 Q -26 30 -26 18 Q -26 4 -10 6 Q -4 -8 12 -6 Q 28 -6 28 10 Q 40 12 38 24 Q 36 32 26 32 Z" fill={c} opacity={0.92} />
        </>
      ) : null}
      {id === 'confiance' ? <path d={starPath(0, 2, 40, 17)} fill={c} /> : null}
      {id === 'critique' ? (
        <>
          <circle cx={-6} cy={-6} r={24} fill="none" stroke={c} strokeWidth={10} />
          <rect x={10} y={10} width={12} height={32} rx={6} fill={c} transform="rotate(-45 16 26)" />
        </>
      ) : null}
      {id === 'communiquer' ? (
        <>
          <path d="M -36 -26 Q -36 -36 -26 -36 L 26 -36 Q 36 -36 36 -26 L 36 10 Q 36 20 26 20 L -6 20 L -24 36 L -20 20 L -26 20 Q -36 20 -36 10 Z" fill={c} />
          <circle cx={-14} cy={-8} r={5} fill={alpha('#000000', 0.25)} />
          <circle cx={0} cy={-8} r={5} fill={alpha('#000000', 0.25)} />
          <circle cx={14} cy={-8} r={5} fill={alpha('#000000', 0.25)} />
        </>
      ) : null}
      {id === 'aide' ? (
        <>
          <path d={heartPath(0, -6, 18)} fill={c} />
          <path d="M -40 26 Q -20 12 0 22 Q 20 12 40 26 L 40 38 L -40 38 Z" fill={c} opacity={0.9} />
        </>
      ) : null}
    </svg>
  );
};

/** Badge de « super-pouvoir » (compétence). */
export const PowerBadge: React.FC<{id: SkillId; size?: number; label?: boolean; glow?: number}> = ({id, size = 200, label = true, glow = 0}) => {
  const sk = SKILLS[id];
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: size * 1.6}}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background: `radial-gradient(circle at 35% 30%, ${lighten(sk.color, 0.35)}, ${sk.color} 62%, ${darken(sk.color, 0.25)})`,
          boxShadow: `0 ${size * 0.05}px 0 ${darken(sk.color, 0.4)}, 0 0 ${size * 0.5 * glow}px ${alpha(sk.color, 0.9)}, 0 ${size * 0.1}px ${size * 0.2}px rgba(0,0,0,0.3)`,
          border: `${size * 0.05}px solid #fff`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <SkillIcon id={id} size={size * 0.62} />
      </div>
      {label ? (
        <div
          style={{
            marginTop: size * 0.08,
            background: '#fff',
            borderRadius: 999,
            padding: `${size * 0.03}px ${size * 0.1}px ${size * 0.04}px`,
            fontFamily: F.round,
            fontWeight: 700,
            fontSize: size * 0.17,
            color: darken(sk.color, 0.3),
            whiteSpace: 'nowrap',
            boxShadow: '0 6px 18px rgba(0,0,0,0.2)',
          }}
        >
          {sk.power}
        </div>
      ) : null}
    </div>
  );
};

/* =========================================================
 * Grand téléphone (vue écran)
 * ======================================================= */
export const BigPhone: React.FC<{x: number; y: number; w?: number; h?: number; r?: number; s?: number; children: React.ReactNode; glow?: string}> = ({
  x,
  y,
  w = 560,
  h = 1000,
  r = 0,
  s = 1,
  children,
  glow = '#5CE1FF',
}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${r}deg) scale(${s})`, zIndex: 40}}>
    <div style={{position: 'absolute', inset: -60, borderRadius: 120, background: `radial-gradient(closest-side, ${alpha(glow, 0.45)}, transparent)`}} />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 72,
        background: '#15122A',
        boxShadow: '0 30px 80px rgba(0,0,0,0.5), inset 0 0 0 4px #2E2950',
      }}
    />
    <div style={{position: 'absolute', left: 22, top: 22, right: 22, bottom: 22, borderRadius: 54, overflow: 'hidden', background: '#0B0820'}}>{children}</div>
    <div style={{position: 'absolute', left: w / 2 - 70, top: 34, width: 140, height: 34, borderRadius: 20, background: '#15122A'}} />
  </div>
);

/** Écran de messagerie. */
export const ChatScreen: React.FC<{
  contact: string;
  color?: string;
  msgs: {from: 'them' | 'me'; text: string; at: number}[];
  typingAt?: number;
  time?: string;
}> = ({contact, color = '#E63946', msgs, typingAt, time = '00:30'}) => {
  const f = useAbsFrame();
  const firstAt = msgs.length ? msgs[0].at : 0;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#1D2147, #12142E)', fontFamily: F.round}}>
      <div style={{position: 'absolute', left: 40, top: 26, color: '#fff', fontWeight: 700, fontSize: 26}}>{time}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 80, height: 120, display: 'flex', alignItems: 'center', gap: 20, padding: '0 34px', background: 'rgba(255,255,255,0.06)'}}>
        <div style={{width: 76, height: 76, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: F.title, fontSize: 40, paddingTop: 6}}>
          {contact[0]}
        </div>
        <div>
          <div style={{color: '#fff', fontWeight: 700, fontSize: 36}}>{contact}</div>
          <div style={{color: '#3DDC97', fontWeight: 600, fontSize: 24}}>● en ligne</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 26, right: 26, top: 230, display: 'flex', flexDirection: 'column', gap: 18}}>
        {msgs.map((m, i) => {
          if (f < m.at) return null;
          const p = interpolate(f, [m.at, m.at + 10], [0, 1], {...clamp, easing: ease.back});
          const me = m.from === 'me';
          return (
            <div
              key={i}
              style={{
                alignSelf: me ? 'flex-end' : 'flex-start',
                maxWidth: '82%',
                background: me ? '#3A86FF' : '#FFFFFF',
                color: me ? '#fff' : C.ink,
                borderRadius: me ? '30px 30px 8px 30px' : '30px 30px 30px 8px',
                padding: '20px 26px',
                fontWeight: 600,
                fontSize: 38,
                lineHeight: 1.2,
                transform: `scale(${p})`,
                transformOrigin: me ? 'right bottom' : 'left bottom',
                boxShadow: '0 6px 16px rgba(0,0,0,0.25)',
              }}
            >
              {m.text}
            </div>
          );
        })}
        {typingAt !== undefined && f >= typingAt && f < firstAt ? (
          <div style={{alignSelf: 'flex-start', background: '#fff', borderRadius: 30, padding: '20px 26px', display: 'flex', gap: 10}}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{width: 16, height: 16, borderRadius: '50%', background: '#8D99AE', transform: `translateY(${Math.sin(f * 0.4 - i) * 6}px)`}} />
            ))}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/** Bannière de notification. */
export const NotifBanner: React.FC<{at: number; title: string; text: string; icon?: React.ReactNode; color?: string; dur?: number; y?: number}> = ({at, title, text, icon, color = '#7B2CBF', dur = 9999, y = 60}) => {
  const f = useAbsFrame();
  if (f < at) return null;
  const p = interpolate(f, [at, at + 12], [0, 1], {...clamp, easing: ease.back});
  const out = interpolate(f, [at + dur, at + dur + 10], [0, 1], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        left: 20,
        right: 20,
        top: y,
        transform: `translateY(${(1 - p) * -220 - out * 220}px)`,
        background: 'rgba(255,255,255,0.97)',
        borderRadius: 30,
        padding: '18px 22px',
        display: 'flex',
        gap: 18,
        alignItems: 'center',
        boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
        fontFamily: F.round,
        zIndex: 30,
      }}
    >
      <div style={{width: 72, height: 72, borderRadius: 20, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, flexShrink: 0}}>
        {icon ?? (
          <svg width={50} height={50} viewBox="-30 -30 60 60">
            <path d="M -24 -4 Q -28 -18 -14 -18 L 14 -18 Q 28 -18 24 -4 L 20 10 Q 17 18 9 12 L 4 7 L -4 7 L -9 12 Q -17 18 -20 10 Z" fill="#FFFFFF" />
            <circle cx={-12} cy={-7} r={4} fill={color} />
            <circle cx={13} cy={-10} r={3} fill={color} />
            <circle cx={13} cy={-2} r={3} fill={color} />
          </svg>
        )}
      </div>
      <div style={{minWidth: 0}}>
        <div style={{fontWeight: 700, fontSize: 30, color: C.ink}}>{title}</div>
        <div style={{fontWeight: 600, fontSize: 28, color: '#4A4E69', lineHeight: 1.15}}>{text}</div>
      </div>
    </div>
  );
};

/* =========================================================
 * Jauge (stress, énergie…)
 * ======================================================= */
export const Meter: React.FC<{x: number; y: number; value: number; label: string; colors?: [string, string, string]; w?: number}> = ({
  x,
  y,
  value,
  label,
  colors = ['#3DDC97', '#FFD166', '#FF4D4D'],
  w = 520,
}) => {
  const v = Math.max(0, Math.min(1.15, value));
  const c = v < 0.4 ? colors[0] : v < 0.75 ? colors[1] : colors[2];
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, zIndex: 60}}>
      <div style={{fontFamily: F.title, fontSize: 40, color: '#fff', textShadow: outline(C.ink, 4, 3), marginBottom: 10, paddingTop: 4}}>{label}</div>
      <div style={{height: 54, borderRadius: 27, background: '#1B1530', padding: 7, boxShadow: '0 8px 20px rgba(0,0,0,0.3)'}}>
        <div
          style={{
            height: '100%',
            width: `${Math.min(1, v) * 100}%`,
            borderRadius: 22,
            background: `linear-gradient(90deg, ${colors[0]}, ${c})`,
            boxShadow: v > 1 ? `0 0 30px ${colors[2]}` : undefined,
          }}
        />
      </div>
    </div>
  );
};

/* =========================================================
 * Carnet / liste avec coches manuscrites
 * ======================================================= */
export const Checklist: React.FC<{x: number; y: number; title: string; items: {text: string; at: number}[]; w?: number; color?: string; rot?: number; icon?: React.ReactNode}> = ({
  x,
  y,
  title,
  items,
  w = 900,
  color = '#EC4F9C',
  rot = -2,
  icon,
}) => {
  const f = useAbsFrame();
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y,
        width: w,
        transform: `rotate(${rot}deg)`,
        background: '#FFFDF5',
        borderRadius: 18,
        padding: '34px 50px 40px 90px',
        boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
        backgroundImage: 'repeating-linear-gradient(transparent 0 66px, #BFDBFE 66px 69px)',
        zIndex: 60,
      }}
    >
      <div style={{position: 'absolute', left: 64, top: 0, bottom: 0, width: 4, background: '#FCA5A5'}} />
      <div style={{fontFamily: F.hand, fontWeight: 700, fontSize: 64, color, display: 'flex', alignItems: 'center', gap: 16}}>
        {icon}
        {title}
      </div>
      {items.map((it, i) => {
        const p = interpolate(f, [it.at, it.at + 14], [0, 1], {...clamp, easing: ease.out});
        const chk = interpolate(f, [it.at + 10, it.at + 22], [0, 1], clamp);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 18, opacity: p, transform: `translateX(${(1 - p) * 40}px)`}}>
            <svg width={56} height={56} viewBox="0 0 56 56">
              <rect x={4} y={4} width={48} height={48} rx={10} fill="none" stroke={C.ink} strokeWidth={5} />
              <path d="M 12 30 L 24 42 L 46 12" stroke="#2FA84F" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={60} strokeDashoffset={60 * (1 - chk)} />
            </svg>
            <div style={{fontFamily: F.hand, fontWeight: 700, fontSize: 58, color: C.ink, lineHeight: 1}}>{it.text}</div>
          </div>
        );
      })}
    </div>
  );
};

/* =========================================================
 * Panneau « morale » de fin de suite
 * ======================================================= */
export const MoralPanel: React.FC<{at: number; lines: string[]; skill?: SkillId; color?: string; y?: number}> = ({at, lines, skill, color = '#FFFFFF', y = 540}) => {
  const f = useAbsFrame();
  if (f < at) return null;
  const p = interpolate(f, [at, at + 16], [0, 1], {...clamp, easing: ease.back});
  const sk = skill ? SKILLS[skill] : null;
  return (
    <div
      style={{
        position: 'absolute',
        left: W / 2 - 760,
        top: y,
        width: 1520,
        transform: `translateY(-50%) scale(${p})`,
        opacity: Math.min(1, p * 1.5),
        display: 'flex',
        alignItems: 'center',
        gap: 50,
        background: alpha('#FFFFFF', 0.96),
        borderRadius: 48,
        padding: '40px 60px',
        boxShadow: `0 16px 0 ${alpha('#000000', 0.12)}, 0 30px 80px rgba(0,0,0,0.3)`,
        border: `8px solid ${sk ? sk.color : color}`,
        zIndex: 80,
      }}
    >
      {sk ? (
        <div style={{flexShrink: 0}}>
          <PowerBadge id={sk.id} size={190} />
        </div>
      ) : null}
      <div>
        {lines.map((l, i) => {
          const q = interpolate(f, [at + 10 + i * 18, at + 26 + i * 18], [0, 1], {...clamp, easing: ease.out});
          return (
            <div key={i} style={{fontFamily: F.round, fontWeight: 700, fontSize: 58, lineHeight: 1.15, color: i === 0 ? C.ink : darken(sk?.color ?? '#5B6CFF', 0.2), opacity: q, transform: `translateY(${(1 - q) * 20}px)`, marginTop: i ? 14 : 0}}>
              {l}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Carte « Le savais-tu ? » à l'intérieur d'une vidéo. */
export const FactCard: React.FC<{at: number; title: string; text: string; color?: string; x?: number; y?: number; w?: number; dur?: number}> = ({
  at,
  title,
  text,
  color = '#16B3A3',
  x = W - 700,
  y = 120,
  w = 620,
  dur = 9999,
}) => {
  const f = useAbsFrame();
  if (f < at || f > at + dur + 12) return null;
  const p = interpolate(f, [at, at + 14], [0, 1], {...clamp, easing: ease.back});
  const out = interpolate(f, [at + dur, at + dur + 12], [1, 0], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        transform: `scale(${p * out}) rotate(2deg)`,
        transformOrigin: 'top right',
        background: '#FFFFFF',
        borderRadius: 32,
        padding: '26px 34px 30px',
        boxShadow: `0 12px 0 ${darken(color, 0.3)}, 0 24px 60px rgba(0,0,0,0.3)`,
        border: `6px solid ${color}`,
        zIndex: 75,
      }}
    >
      <div style={{fontFamily: F.title, fontSize: 40, color, paddingTop: 4}}>{title}</div>
      <div style={{fontFamily: F.round, fontWeight: 600, fontSize: 36, color: C.ink, lineHeight: 1.2, marginTop: 8}}>{text}</div>
    </div>
  );
};

/* =========================================================
 * Écran d'avertissement « Que doit faire Léo ? » (fin des situations)
 * ======================================================= */
export const QuestionOverlay: React.FC<{at: number; color: string; text?: string}> = ({at, color, text = 'Que doit faire Léo ?'}) => {
  const f = useCurrentFrame();
  const local = f;
  const p = interpolate(local, [at, at + 14], [0, 1], {...clamp, easing: ease.out});
  if (local < at) return null;
  return (
    <AbsoluteFill style={{zIndex: 90}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at center, ${alpha(color, 0.0)} 20%, ${alpha(darken(color, 0.5), 0.85)} 100%)`, opacity: p}} />
      <KText text={text} x={W / 2} y={H * 0.2} at={at + 4} size={120} color="#FFFFFF" stroke={darken(color, 0.55)} />
      <div style={{position: 'absolute', left: W / 2 - 420, top: H * 0.62, width: 840, display: 'flex', justifyContent: 'space-between'}}>
        {(['A', 'B', 'C'] as const).map((l, i) => {
          const q = interpolate(local, [at + 16 + i * 6, at + 30 + i * 6], [0, 1], {...clamp, easing: ease.back});
          const bob = Math.sin((local - at) * 0.15 + i) * 8;
          return (
            <div key={l} style={{transform: `translateY(${bob}px) scale(${q})`}}>
              <LetterBadge letter={l} size={190} fingers />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const SafeTitle: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{position: 'absolute', inset: 0}}>{children}</div>;
