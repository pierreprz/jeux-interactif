import React from 'react';
import {AbsoluteFill} from 'remotion';
import {VideoDef, at, useShot, lerp, Say, CamPos, Mini} from './common';
import {Camera, CamKey, Layer} from '../kit/stage';
import {Character, CharacterProps, exprKeys, poseKeys} from '../kit/Character';
import {CollegeExt, COLLEGE_FLOOR, Schoolyard, YARD_FLOOR, Classroom, CLASS_FLOOR, Desk, Corridor, CORRIDOR_FLOOR, Infirmary, INFIRMARY_FLOOR, NurseDesk} from '../kit/sets-school';
import {BedroomLeo, SamiRoom, MonitorBack, Salon, SALON_FLOOR} from '../kit/sets-home';
import {NeonWorld, SoftBg, Burst} from '../kit/sets-fx';
import {ChapterTitle, SuiteTitle, ThemeIcon} from '../kit/titles';
import {BigPhone, Bubble, ChatScreen, Checklist, KText, MoralPanel, NameTag, NotifBanner, QuestionOverlay, TimeTag, outline} from '../kit/ui';
import {Confetti, Floaters, PulseVignette, ScreenGlow, Sparkles, Tint, Zzz} from '../kit/fx';
import {Backpack, Basketball, Calendar, Controller, DigitalClock, HeartIcon, Magnifier, PhoneShape, Prop, VoltCan} from '../kit/props';
import {Cloud, Glow} from '../kit/scenery';
import {CHAPTERS} from '../story/story';
import {C, F, H, W, alpha, darken, ease} from '../theme';

const CH = CHAPTERS[1];
const CHAP = `Chapitre 2 — ${CH.title}`;
type CP = Partial<CharacterProps>;

/* ---------- Éléments communs ---------- */

/** Téléphone tenu à deux mains devant le torse. */
export const PHONE_LOW = {R: [12, -100] as [number, number], L: [12, -100] as [number, number]};

/** Léo assis dans son lit (couette au premier plan). */
export const LeoInBed: React.FC<{p?: CP; phone?: boolean; glow?: number}> = ({p = {}, phone, glow = 0}) => (
  <Layer depth={0.9}>
    <Character id="leo" x={1330} y={870} s={1} face={1} sit hideLegs expr="sleep" {...p} holdR={phone ? <PhoneShape w={44} h={80} glow={glow} /> : p.holdR} />
    <svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>
      <path d="M 1160 668 Q 1440 610 1920 650 L 1920 762 L 1160 762 Z" fill="#FFC233" />
      <path d="M 1160 668 Q 1440 610 1920 650 L 1920 672 Q 1440 632 1160 688 Z" fill="#FF8A3D" />
      <path d="M 1200 700 Q 1300 690 1400 705" stroke="#E0A520" strokeWidth={6} fill="none" opacity={0.6} />
    </svg>
  </Layer>
);

/** Carte « jeu » (interface de Royaume Néon). */
export const GameCard: React.FC<{x: number; y: number; at: number; title: string; sub?: string; color: string; icon?: React.ReactNode; r?: number; s?: number}> = ({x, y, at: t, title, sub, color, icon, r = 0, s = 1}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 12, 0, 1, ease.back);
  const pulse = 1 + Math.sin((f - t) * 0.25) * 0.03;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${k * pulse * s}) rotate(${r}deg)`,
        background: 'linear-gradient(160deg, #2B1B5E, #160B36)',
        border: `5px solid ${color}`,
        borderRadius: 28,
        padding: '22px 36px',
        boxShadow: `0 0 40px ${alpha(color, 0.7)}, 0 14px 0 ${darken(color, 0.5)}`,
        display: 'flex',
        alignItems: 'center',
        gap: 22,
        zIndex: 60,
      }}
    >
      {icon}
      <div>
        <div style={{fontFamily: F.title, fontSize: 54, color: '#FFFFFF', textShadow: `0 0 18px ${color}`, paddingTop: 6, whiteSpace: 'nowrap'}}>{title}</div>
        {sub ? <div style={{fontFamily: F.round, fontWeight: 700, fontSize: 32, color}}>{sub}</div> : null}
      </div>
    </div>
  );
};

/** Fauteuil de joueur (vu de face, derrière le personnage assis). */
export const GamerChair: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>
    <g transform={`translate(${x} ${y})`}>
      <rect x={-12} y={-210} width={24} height={150} fill="#2B2540" />
      <ellipse cx={0} cy={-60} rx={110} ry={16} fill="#2B2540" />
      <rect x={-118} y={-560} width={236} height={340} rx={60} fill="#E63946" />
      <rect x={-70} y={-520} width={140} height={260} rx={40} fill="#1D1B2E" />
      <rect x={-140} y={-262} width={280} height={56} rx={24} fill="#C92A36" />
    </g>
  </svg>
);

/** Petite flamme (série de jours). */
export const Flame: React.FC<{s?: number}> = ({s = 1}) => (
  <svg width={70 * s} height={84 * s} viewBox="-35 -50 70 84">
    <path d="M 0 -46 C 22 -20 32 -6 26 12 C 20 28 -20 30 -26 12 C -32 -4 -14 -14 -12 -30 C -4 -20 -2 -14 0 -46 Z" fill="#FF7A1A" />
    <path d="M 0 -14 C 12 0 14 8 10 16 C 6 24 -8 24 -12 16 C -14 8 -6 2 0 -14 Z" fill="#FFD166" />
  </svg>
);
export const Chest: React.FC<{s?: number}> = ({s = 1}) => (
  <svg width={84 * s} height={70 * s} viewBox="-42 -36 84 70">
    <rect x={-38} y={-8} width={76} height={40} rx={6} fill="#B5733E" />
    <path d="M -38 -8 Q 0 -40 38 -8 Z" fill="#D98E4A" />
    <rect x={-38} y={-10} width={76} height={8} fill="#FFD166" />
    <rect x={-7} y={-6} width={14} height={18} rx={3} fill="#FFD166" />
  </svg>
);

/** Petit visage de Sami pour les cartes de jeu. */
export const PlayBtn: React.FC = () => (
  <svg width={70} height={70} viewBox="-35 -35 70 70">
    <circle r={32} fill="#3DDC97" />
    <path d="M -10 -16 L 18 0 L -10 16 Z" fill="#FFFFFF" />
  </svg>
);

/* =====================================================================
 * SITUATION
 * =================================================================== */
const S1Late: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const t0 = S('s1');
  const run = Wd('s1', 'arrive') - 10;
  const sx = lerp(f, run, run + 50, 2250, 1330, (t) => t);
  const running = f > run && f < run + 48;
  const enc = Wd('s1', 'Encore');
  return (
    <AbsoluteFill>
      <Camera keys={[[t0 - 10, {x: 900, y: 520, z: 1.0}], [run, {x: 960, y: 540, z: 1.05}], [E('s1') + 10, {x: 1080, y: 560, z: 1.18}]]}>
        <CollegeExt />
        <Layer>
          <Character id="ines" x={800} y={COLLEGE_FLOOR} face={1} expr={exprKeys(f, [[0, 'smile'], [run + 40, 'surprised'], [enc, 'worried']])} />
          <Character id="leo" x={1020} y={COLLEGE_FLOOR} face={1} expr={exprKeys(f, [[0, 'happy'], [run + 40, 'surprised'], [enc, 'worried']])} look={f > run ? [0.8, 0] : [0, 0]} />
          <Character
            id="sami"
            x={sx}
            y={COLLEGE_FLOOR}
            face={-1}
            walk={running ? f / 7 : undefined}
            pose={running ? (Math.floor(f / 7) % 2 ? 'run1' : 'run2') : {R: [20, -40], L: [20, -40]}}
            expr={exprKeys(f, [[0, 'tired'], [run + 50, {browY: 0.1, browA: -0.4, eyeOpen: 0.45, eyeSmile: 0, mouthCurve: -0.2, mouthOpen: 0.55, mouthW: 0.8, teeth: 0, blush: 0.6, bags: 1, skew: 0}]])}
            lean={f > run + 48 ? 14 : 6}
            bob={f > run + 48 ? Math.sin(f * 0.5) * 4 : 0}
          />
        </Layer>
      </Camera>
      <TimeTag text="Lundi matin" at={t0 - 4} icon="sun" dur={90} />
      <NameTag name="Sami" sub="son copain depuis le primaire" x={1120} y={170} at={Wd('s1', 'Sami')} dur={90} color="#E63946" />
      <KText text="En retard… encore !" x={W / 2} y={150} at={enc - 2} size={96} color={C.sun} stroke="#7A2E00" />
    </AbsoluteFill>
  );
};

const S2Face: React.FC = () => {
  const {S, Wd, f} = useShot();
  const c = Wd('s2', 'cernes');
  const ring = (dx: number) => {
    const k = lerp(f, c, c + 12, 0, 1, ease.back);
    return <ellipse cx={dx} cy={0} rx={38 * k} ry={19 * k} fill="none" stroke="#FF4D4D" strokeWidth={7} strokeDasharray="14 10" />;
  };
  return (
    <AbsoluteFill>
      <SoftBg c1="#BFD7FF" c2="#6C7BD9" shapes={['#FFFFFF']} seed="cernes" />
      <Camera keys={[[S('s2') - 8, {x: 960, y: 565, z: 2.3}], [Wd('s2', 'maths') - 4, {x: 960, y: 560, z: 2.5}]]} drift={0.4}>
        <Layer>
          <Character id="sami" x={960} y={1000} face={1} turn={0} expr="tired" breathe={1.5} />
          <svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>
            <g transform="translate(960 570)">
              {ring(-50)}
              {ring(50)}
            </g>
          </svg>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

const S2Class: React.FC = () => {
  const {Wd, E, f} = useShot();
  const m = Wd('s2', 'maths');
  const sleep = Wd('s2', 'endort');
  return (
    <AbsoluteFill>
      <Camera keys={[[m - 8, {x: 960, y: 560, z: 1.08}], [E('s2') + 16, {x: 1260, y: 600, z: 1.42}]]}>
        <Classroom board="fractions" />
        <Layer>
          <Character id="prof" x={420} y={CLASS_FLOOR} face={1} pose="point" hands={{R: 'point'}} expr={exprKeys(f, [[0, 'neutral'], [sleep + 10, 'surprised']])} />
          <Character id="kid1" x={820} y={1000} face={1} sit expr="neutral" s={0.95} />
          <Character id="leo" x={1020} y={1000} face={1} sit expr={exprKeys(f, [[0, 'neutral'], [sleep + 6, 'worried']])} look={f > sleep ? [0.9, 0.2] : [-0.6, -0.2]} s={0.95} />
          <Desk x={920} y={790} w={420} paper />
          <Character
            id="sami"
            x={1290}
            y={1000}
            face={1}
            sit
            s={0.95}
            expr={exprKeys(f, [[0, 'tired'], [sleep, 'sleep']])}
            lean={lerp(f, sleep - 4, sleep + 14, 0, 50)}
            tilt={lerp(f, sleep - 4, sleep + 14, 0, 16)}
            pose={{R: [60, -70], L: [60, -70]}}
          />
          <Desk x={1380} y={790} w={460} paper />
          {f > sleep + 10 ? <Zzz x={1560} y={560} /> : null}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

/** Cour de récré : Léo, Inès et Sami près du préau. */
const Yard: React.FC<{keys: CamKey[]; leo?: CP; ines?: CP | false; sami?: CP | false; children?: React.ReactNode; kids?: boolean}> = ({keys, leo = {}, ines = {}, sami = {}, children, kids = true}) => (
  <Camera keys={keys}>
    <Schoolyard kids={kids} />
    <Layer>
      {ines !== false ? <Character id="ines" x={760} y={YARD_FLOOR} face={1} expr="smile" {...ines} /> : null}
      <Character id="leo" x={1000} y={YARD_FLOOR} face={1} expr="smile" {...leo} />
      {sami !== false ? <Character id="sami" x={1260} y={YARD_FLOOR} face={-1} expr="tired" {...sami} /> : null}
      {children}
    </Layer>
  </Camera>
);

const S345: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const cam: CamPos = {x: 1060, y: 520, z: 1.28};
  const roy = Wd('s4', 'Royaume');
  const serie = Wd('s4', 'série');
  const team = Wd('s4', 'équipe');
  const can = Wd('s5', 'canettes');
  return (
    <AbsoluteFill>
      <Yard
        keys={[[S('s3') - 10, {...cam, z: 1.18}], [S('s4'), cam], [E('s5') + 10, {...cam, z: 1.34}]]}
        leo={{expr: exprKeys(f, [[0, 'smile'], [S('s4') + 20, 'worried'], [can, 'surprised']]), look: [0.8, 0]}}
        ines={{expr: exprKeys(f, [[0, 'smile'], [S('s4') + 30, 'worried']]), look: [0.9, 0]}}
        sami={{
          expr: exprKeys(f, [[0, 'tired'], [S('s4'), {browY: -0.3, browA: -0.2, eyeOpen: 0.7, eyeSmile: 0.2, mouthCurve: 0.5, mouthOpen: 0, mouthW: 0.9, teeth: 0, blush: 0.3, bags: 1, skew: 0}], [S('s5'), 'tired']]),
          pose: f > can - 10 ? {R: [14, -92], L: [9, 4]} : poseKeys(f, [[0, 'idle'], [S('s4') + 10, 'shrug'], [S('s4') + 60, 'idle'], [team, 'heart']]),
          holdR: f > can - 10 ? <VoltCan glow={0.8} /> : undefined,
        }}
      />
      {f > roy - 6 ? (
        <div style={{position: 'absolute', left: 1372, top: 300, transformOrigin: '50% 50%', transform: `scale(${0.86 * lerp(f, roy - 6, roy + 8, 0, 1, ease.back)}) rotate(3deg)`, border: '10px solid #20F0FF', borderRadius: 24, boxShadow: '0 0 50px rgba(32,240,255,0.6)', background: '#000'}}>
          <Mini w={560} h={330} zoom={1.05} radius={12}>
            <NeonWorld />
          </Mini>
          <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontFamily: F.title, fontSize: 48, color: '#FFFFFF', textShadow: '0 0 16px #FF3CAC, 0 0 4px #000'}}>ROYAUME NÉON</div>
          {f > serie - 4 ? (
            <div style={{position: 'absolute', left: 30, bottom: -40, display: 'flex', alignItems: 'center', gap: 10, background: '#160B36', border: '4px solid #FF7A1A', borderRadius: 20, padding: '4px 20px', transform: `scale(${lerp(f, serie - 4, serie + 8, 0, 1, ease.back)})`}}>
              <Flame s={0.7} />
              <span style={{fontFamily: F.title, fontSize: 40, color: '#FFD166', paddingTop: 6}}>SÉRIE : 87 NUITS</span>
            </div>
          ) : null}
        </div>
      ) : null}
      <Say seg="s4" who="sami" x={1260} y={YARD_FLOOR} cam={cam} side="left" w={860} dx={-40} size={46} />
      <Say seg="s5" who="sami" x={1260} y={YARD_FLOOR} cam={cam} side="left" w={640} dx={-40} />
    </AbsoluteFill>
  );
};

const S6: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const bk = Wd('s6', 'basket');
  return (
    <AbsoluteFill>
      {f < bk - 4 ? (
        <Yard
          keys={[[S('s6') - 10, {x: 1100, y: 520, z: 1.3}], [bk, {x: 1140, y: 520, z: 1.36}]]}
          leo={{expr: 'worried', pose: 'reach', look: [0.8, 0]}}
          ines={{expr: 'worried'}}
          sami={{expr: 'annoyed', pose: 'crossed', face: 1, look: [0.6, 0]}}
        >
          <svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>
            <path d="M 1300 380 q 18 -30 36 0 q 18 -30 36 0" stroke="#3A3355" strokeWidth={7} fill="none" strokeLinecap="round" />
            <path d="M 1310 330 l 20 -20 m 10 30 l 26 -10" stroke="#3A3355" strokeWidth={7} strokeLinecap="round" />
          </svg>
        </Yard>
      ) : (
        <Camera keys={[[bk - 6, {x: 1500, y: 540, z: 1.15}], [E('s6') + 10, {x: 1540, y: 560, z: 1.25}]]}>
          <Schoolyard kids={false} />
          <Layer>
            <Character id="ines" x={1250} y={YARD_FLOOR} face={1} expr="neutral" pose="clap" />
            <Character id="sami" x={1500} y={YARD_FLOOR} face={1} expr="neutral" opacity={0.16} />
            <Character id="leo" x={1760} y={YARD_FLOOR} face={-1} expr="sad" pose="hold" holdR={<Basketball r={40} />} look={[-0.8, 0]} />
          </Layer>
        </Camera>
      )}
      {f > bk - 4 ? <KText text="Il ne vient plus au basket…" x={W / 2} y={150} at={bk} size={84} color="#FFFFFF" stroke="#1B2470" /> : null}
    </AbsoluteFill>
  );
};

const S7Night: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const vib = Wd('s7', 'vibre');
  const buzz = f > vib - 2 && f < vib + 70 ? Math.sin(f * 2.2) * 4 : 0;
  const glow = f > vib - 2 ? 1 : 0;
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s7') - 10, {x: 1180, y: 540, z: 1.05}], [vib - 4, {x: 1200, y: 470, z: 1.25}], [E('s7') + 20, {x: 1160, y: 440, z: 1.55}]]}>
        <BedroomLeo mood="night" clock="00:30" />
        <LeoInBed p={{expr: exprKeys(f, [[0, 'sleep'], [vib + 14, 'tired'], [vib + 40, 'surprised']]), tilt: lerp(f, vib + 10, vib + 30, -14, 0), look: [-0.9, 0.4]}} />
        <Layer depth={0.9}>
          <div style={{position: 'absolute', left: 1040 - 46 + buzz, top: 681, width: 92, height: 13, transform: `rotate(${buzz * 1.2}deg)`}}>
            <div style={{width: 92, height: 13, borderRadius: 5, background: '#15122A', boxShadow: glow ? '0 0 40px 14px rgba(92,225,255,0.55)' : 'none', border: '2px solid #2E2950'}}>
              <div style={{margin: '2px 3px', height: 5, borderRadius: 2, background: glow ? '#5CE1FF' : '#0B0820'}} />
            </div>
          </div>
          {glow ? (
            <svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>
              {[0, 1].map((i) => (
                <path key={i} d={`M ${980 - i * 18} ${672 - i * 6} q -10 10 0 20 M ${1100 + i * 18} ${672 - i * 6} q 10 10 0 20`} stroke="#5CE1FF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5 + Math.sin(f * 1.2) * 0.5} />
              ))}
            </svg>
          ) : null}
        </Layer>
      </Camera>
      <TimeTag text="Minuit et demi" at={Wd('s7', 'minuit') - 2} icon="moon" dur={80} />
    </AbsoluteFill>
  );
};

const S8Phone: React.FC = () => {
  const {S, E, f} = useShot();
  return (
    <AbsoluteFill>
      <Burst c1="#1B2470" c2="#0B0820" speed={0.1} />
      <BigPhone x={W / 2} y={H / 2 + 40 + lerp(f, S('s8') - 10, S('s8') + 6, 300, 0, ease.out)} w={560} h={980} s={1}>
        <ChatScreen contact="Sami" color="#E63946" time="00:30" msgs={[{from: 'them', text: 'T’es co ? Viens jouer, on a besoin de toi ! 🎮', at: S('s8') + 4}]} typingAt={S('s8') - 12} />
      </BigPhone>
      <NotifBanner at={S('s8') - 6} title="Royaume Néon" text="Ton équipe t’attend ! Raid dans 5 min" color="#FF3CAC" dur={E('s8') - S('s8') + 40} y={50} />
    </AbsoluteFill>
  );
};

const S9Worry: React.FC = () => {
  const {S, f} = useShot();
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s9') - 10, {x: 1330, y: 430, z: 2.0}], [S('s9') + 140, {x: 1330, y: 425, z: 2.2}]]}>
        <BedroomLeo mood="phone" clock="00:31" />
        <LeoInBed p={{expr: 'worried', pose: PHONE_LOW, look: [0.1, 0.7], turn: 0.15}} phone glow={1} />
        <Layer depth={0.9}>
          <Glow cx={1360} cy={560} r={260} color="#5CE1FF" o={0.35 + Math.sin(f * 0.2) * 0.04} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

export const CH2_SITUATION: VideoDef = {
  id: 'ch2-situation',
  opts: {lead: 5.2, tail: 3.2},
  shots: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {from: 0, render: () => <ChapterTitle num={2} title={CH.title} theme={CH.theme} color={CH.color} dark={CH.colorDark} icon={<ThemeIcon kind="screen" />} />},
      {from: S('s1', -8), render: () => <S1Late />, enter: {type: 'circle', color: CH.color}},
      {from: S('s2', -6), render: () => <S2Face />, enter: {type: 'zoom'}},
      {from: Wd('s2', 'maths', 0, -8), render: () => <S2Class />, enter: {type: 'whip', dir: 'left'}},
      {from: S('s3', -8), render: () => <S345 />, enter: {type: 'push', dir: 'left'}},
      {from: S('s6', -6), render: () => <S6 />, enter: {type: 'wipe', color: '#4F7BFF'}},
      {from: S('s7', -8), render: () => <S7Night />, enter: {type: 'fade', d: 20}},
      {from: S('s8', -12), render: () => <S8Phone />, enter: {type: 'zoom'}},
      {from: S('s9', -8), render: () => <S9Worry />, enter: {type: 'fade'}},
    ];
  },
  overlay: (tl) => <QuestionOverlay at={at(tl).Wd('s9', 'Que', 0, -4)} color={CH.color} text="Que doit faire Léo ?" />,
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'theme', from: 0, to: S('s3', 10), vol: 0.75, fadeIn: 10, fadeOut: 30, offset: 8},
      {track: 'game', from: S('s3', -10), to: S('s7', 10), vol: 0.75, fadeIn: 30, fadeOut: 30},
      {track: 'night', from: S('s7', -20), to: tl.duration, vol: 0.9, fadeIn: 30, fadeOut: 30},
    ];
  },
  sfx: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {sfx: 'magic', at: 6, vol: 0.45},
      {sfx: 'bell', at: S('s1', 10), vol: 0.5},
      {sfx: 'whoosh', at: Wd('s1', 'arrive') - 10, vol: 0.45},
      {sfx: 'pop', at: Wd('s1', 'Encore') - 2, vol: 0.5},
      {sfx: 'blip', at: Wd('s2', 'cernes'), vol: 0.5},
      {sfx: 'whoosh', at: Wd('s2', 'maths') - 12, vol: 0.4},
      {sfx: 'coin', at: Wd('s4', 'Royaume') - 4, vol: 0.4},
      {sfx: 'levelup', at: Wd('s4', 'série') - 4, vol: 0.35},
      {sfx: 'can', at: Wd('s5', 'canettes') - 8, vol: 0.6},
      {sfx: 'whoosh-down', at: Wd('s6', 'basket') - 6, vol: 0.35},
      {sfx: 'buzz', at: Wd('s7', 'vibre') - 2, vol: 0.8},
      {sfx: 'buzz', at: Wd('s7', 'vibre') + 26, vol: 0.7},
      {sfx: 'notif', at: S('s8', -6), vol: 0.6},
      {sfx: 'stinger', at: Wd('s9', 'Que') - 4, vol: 0.55},
    ];
  },
  poster: (tl) => at(tl).S('s8', 40),
};

/* =====================================================================
 * SUITE A — « Juste une partie… »
 * =================================================================== */
const A1: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s1') - 10, {x: 1300, y: 435, z: 1.6}], [E('s1') + 10, {x: 1330, y: 425, z: 1.85}]]}>
        <BedroomLeo mood="phone" clock="00:32" />
        <LeoInBed p={{expr: exprKeys(f, [[0, 'neutral'], [Wd('s1', 'Juste') - 6, 'smirk']]), pose: PHONE_LOW, look: [0.1, 0.7]}} phone glow={1} />
        <Layer depth={0.9}>
          <Glow cx={1360} cy={560} r={300} color="#5CE1FF" o={0.4} />
        </Layer>
      </Camera>
      <Bubble seg="s1" x={760} y={330} side="left" w={560} style="thought" size={52} text="Juste une partie…" from={Wd('s1', 'Juste') - 4} to={E('s1') + 14} />
    </AbsoluteFill>
  );
};

const A2Game: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const e1 = Wd('s2', 'Encore');
  const e2 = Wd('s2', 'Coffre');
  const e3 = Wd('s2', 'perds');
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s2') - 10, {z: 1.05}], [E('s2') + 10, {z: 1.18}]]} drift={0.8}>
        <NeonWorld />
      </Camera>
      <Tint c="#140A33" o={0.25} />
      <GameCard x={520} y={300} at={e1 - 4} title="ENCORE UNE !" color="#3DDC97" icon={<PlayBtn />} r={-4} />
      <GameCard x={1380} y={470} at={e2 - 4} title="COFFRE SURPRISE" sub={`dans 00:${String(Math.max(0, 600 - Math.floor((f - e2) / 3))).padStart(3, '0').slice(0, 1)}9:5${Math.floor(f / 8) % 10} min`} color="#FFD166" icon={<Chest />} r={3} />
      <GameCard x={700} y={720} at={e3 - 4} title="NE PERDS PAS TA SÉRIE !" sub="87 nuits d’affilée" color="#FF7A1A" icon={<Flame />} r={-2} />
    </AbsoluteFill>
  );
};

const A3Clock: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const p2 = Wd('s3', 'deux');
  const p5 = Wd('s3', 'cinq');
  const head = Wd('s3', 'relève');
  const times = [[0, '00:45'], [p2, '01:30'], [p5, '02:20'], [head, '03:00']] as const;
  const cur = [...times].reverse().find(([t]) => f >= t)![1];
  const n = f < p2 ? 1 : f < p5 ? 2 : 5;
  const tired = lerp(f, S('s3'), head, 0, 1);
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s3') - 8, {x: 1240, y: 445, z: 1.45}], [head - 4, {x: 1270, y: 428, z: 1.7}], [head + 12, {x: 1150, y: 475, z: 1.35}], [E('s3') + 10, {x: 1150, y: 470, z: 1.4}]]}>
        <BedroomLeo mood="phone" clock={cur} />
        <LeoInBed
          p={{
            expr: f > head ? 'shock' : {browY: -0.6 * tired, browA: -0.2, eyeOpen: 1 + tired * 0.3, eyeSmile: 0, mouthCurve: 0.2 - tired * 0.5, mouthOpen: 0, mouthW: 0.6, teeth: 0, blush: 0.2, bags: tired, skew: 0},
            pose: PHONE_LOW,
            look: f > head ? [-1, 0.2] : [0.1, 0.7],
          }}
          phone
          glow={1}
        />
        <Layer depth={0.9}>
          <Glow cx={1360} cy={560} r={300} color="#5CE1FF" o={0.4} />
          {f > head ? <Glow cx={1040} cy={650} r={120} color="#FF4D4D" o={0.6 + Math.sin(f * 0.4) * 0.2} /> : null}
        </Layer>
      </Camera>
      <div style={{position: 'absolute', right: 90, top: 70, textAlign: 'center', transform: `scale(${1 + (f % 20 < 3 ? 0.08 : 0)})`}}>
        <div style={{fontFamily: F.title, fontSize: 64, color: '#FFFFFF', textShadow: outline('#1B2470', 5, 4), paddingTop: 6}}>PARTIE</div>
        <div style={{fontFamily: F.title, fontSize: 200, lineHeight: 1, color: n === 5 ? '#FF4D4D' : C.sun, textShadow: outline('#1B2470', 9, 8)}}>{n}</div>
      </div>
      {f > head ? <KText text="3 h du matin !" x={W / 2} y={140} at={head + 2} size={110} color="#FF4D4D" stroke="#FFFFFF" /> : null}
    </AbsoluteFill>
  );
};

/** Trois cases de BD qui se succèdent. */
const Panels: React.FC<{items: {at: number; node: React.ReactNode; caption: string; focus: [number, number]; zoom?: number}[]}> = ({items}) => {
  const {f} = useShot();
  return (
    <>
      {items.map((it, i) => {
        const k = lerp(f, it.at, it.at + 12, 0, 1, ease.back);
        if (f < it.at) return null;
        return (
          <div key={i} style={{position: 'absolute', left: 70 + i * 600, top: 150 + (i % 2) * 40, transform: `scale(${k}) rotate(${(i - 1) * 2.5}deg)`, background: '#fff', padding: 12, borderRadius: 22, boxShadow: '0 24px 60px rgba(0,0,0,0.45)'}}>
            <Mini w={540} h={600} focus={it.focus} zoom={it.zoom ?? 1.8} radius={12}>
              {it.node}
            </Mini>
            <div style={{fontFamily: F.hand, fontWeight: 700, fontSize: 52, color: C.ink, textAlign: 'center', paddingTop: 8}}>{it.caption}</div>
          </div>
        );
      })}
    </>
  );
};

const A4Fog: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const cah = Wd('s4', 'oublie');
  const ner = Wd('s4', 'énerve');
  const bk = Wd('s4', 'rate');
  const fog = Wd('s4', 'brouillard');
  return (
    <AbsoluteFill>
      <SoftBg c1="#C9D3E6" c2="#7D8BA8" shapes={['#FFFFFF']} seed="fog" />
      {f < cah - 6 ? (
        <AbsoluteFill>
          <Camera keys={[[S('s4') - 8, {x: 1020, y: 520, z: 1.4}], [cah, {x: 1020, y: 520, z: 1.55}]]}>
            <Classroom board="fractions" />
            <Layer>
              <Character id="leo" x={1020} y={1000} face={1} sit expr="tired" tilt={Math.sin(f * 0.05) * 6} />
              <Desk x={1020} y={790} w={460} paper />
              {f > fog ? <Zzz x={1110} y={470} c="#FFFFFF" /> : null}
            </Layer>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{position: 'absolute', inset: 0, opacity: lerp(f, fog - 10, fog + 20, 0, 0.85)}}>
                <svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>
                  <Cloud x={700 + i * 220 + Math.sin(f * 0.02 + i) * 40} y={430 + (i % 2) * 120} s={1.6} o={0.55} c="#EEF2FA" />
                </svg>
              </div>
            ))}
          </Camera>
          <KText text="La tête dans le brouillard…" x={W / 2} y={140} at={fog - 2} size={84} color="#FFFFFF" stroke="#4A5A7A" />
        </AbsoluteFill>
      ) : (
        <Panels
          items={[
            {
              at: cah - 6,
              caption: 'cahier oublié',
              focus: [1060, 600],
              node: (
                <>
                  <Classroom board="none" />
                  <Layer>
                    <Character id="leo" x={950} y={1000} face={1} expr="scared" pose="shrug" />
                    <Prop x={1210} y={900} s={1.25}>
                      <Backpack c="#118AB2" open />
                    </Prop>
                  </Layer>
                </>
              ),
            },
            {
              at: ner - 6,
              caption: 'fâché contre Inès',
              focus: [960, 600],
              node: (
                <>
                  <Schoolyard kids={false} />
                  <Layer>
                    <Character id="ines" x={820} y={YARD_FLOOR} face={1} expr="sad" />
                    <Character id="leo" x={1100} y={YARD_FLOOR} face={-1} expr="angry" pose="stop" hands={{R: 'palm'}} />
                  </Layer>
                </>
              ),
            },
            {
              at: bk - 6,
              caption: 'tous ses paniers ratés',
              focus: [1600, 560],
              zoom: 1.5,
              node: (
                <>
                  <Schoolyard kids={false} />
                  <Layer>
                    <Character id="leo" x={1450} y={YARD_FLOOR} face={1} expr="annoyed" pose="cheer" />
                    <Prop x={1640 + Math.sin(f * 0.2) * 40} y={400 - Math.abs(Math.sin(f * 0.15)) * 120} s={1.2}>
                      <Basketball r={40} rot={f * 9} />
                    </Prop>
                  </Layer>
                </>
              ),
            },
          ]}
        />
      )}
      {f > cah - 6 ? <KText text="Le lendemain…" x={W / 2} y={90} at={cah - 6} size={70} color="#FFFFFF" stroke="#4A5A7A" /> : null}
      <Tint c="#A9B6CC" o={0.12} />
      <AbsoluteFill style={{opacity: f > E('s4') ? 1 : 0}} />
    </AbsoluteFill>
  );
};

const A5Sami: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const wait = Wd('s5', 'attend');
  const now = Wd('s5', 'maintenant');
  const msgs = [
    {from: 'them' as const, text: 'Léo ? T’es là ?', at: wait - 4},
    {from: 'them' as const, text: 'Allez, viens !!', at: wait + 14},
    {from: 'them' as const, text: 'On t’attend 😴', at: wait + 34},
  ];
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s5') - 10, {x: 920, y: 600, z: 1.2}], [wait - 8, {x: 860, y: 600, z: 1.32}], [E('s5') + 10, {x: 760, y: 590, z: 1.45}]]}>
        <SamiRoom />
        <Layer>
          <GamerChair x={720} y={1060} />
          <Character id="sami" x={720} y={1060} face={1} sit expr={exprKeys(f, [[0, 'tired'], [wait - 10, 'wideAwake']])} pose={{R: [30, -70], L: [30, -70]}} holdR={<Controller />} skinTint="#20F0FF" skinTintAmt={0.12} />
          <MonitorBack x={1420} y={760} s={0.95} />
          {[0, 1, 2, 3].map((i) => (
            <Prop key={i} x={420 + i * 62} y={905 - (i % 2) * 5} r={i % 2 ? 90 : 0} s={0.85}>
              <VoltCan s={0.9} />
            </Prop>
          ))}
        </Layer>
      </Camera>
      <TimeTag text="Chaque nuit…" at={wait - 4} icon="moon" dur={80} x={70} y={70} />
      {f > now - 6 ? (
        <BigPhone x={1520} y={600} w={420} h={760} r={6} s={lerp(f, now - 6, now + 8, 0.4, 1, ease.back)} glow="#E63946">
          <ChatScreen contact="Sami → Léo" color="#E63946" time="01:12" msgs={msgs} />
        </BigPhone>
      ) : null}
    </AbsoluteFill>
  );
};

const A6Loupe: React.FC = () => {
  const {S, E, f} = useShot();
  const t0 = S('s6');
  const mx = lerp(f, t0, E('s6'), 400, 1420, ease.inOut);
  const my = 520 + Math.sin((f - t0) * 0.08) * 160;
  return (
    <AbsoluteFill>
      <NeonWorld intensity={0.6} />
      <Tint c="#0B0820" o={0.45} />
      <GameCard x={520} y={300} at={0} title="ENCORE UNE !" color="#3DDC97" icon={<PlayBtn />} r={-4} s={0.85} />
      <GameCard x={1380} y={400} at={0} title="COFFRE SURPRISE" color="#FFD166" icon={<Chest />} r={3} s={0.85} />
      <GameCard x={760} y={700} at={0} title="NE PERDS PAS TA SÉRIE !" color="#FF7A1A" icon={<Flame />} r={-2} s={0.85} />
      <div style={{position: 'absolute', left: mx, top: my, transform: 'translate(-50%,-50%) rotate(-20deg)', zIndex: 80}}>
        <svg width={1} height={1} style={{overflow: 'visible'}}>
          <Magnifier r={150} color="#16B3A3" />
        </svg>
      </div>
      <KText text="Des pièges pour nous garder !" x={W / 2} y={960} at={t0 + 20} size={84} color="#FFFFFF" stroke="#0E5C55" />
    </AbsoluteFill>
  );
};

const A7Salon: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const put = Wd('s7', 'charge');
  const lx = lerp(f, S('s7') - 10, put - 10, 900, 360, (t) => t);
  const away = lerp(f, put + 20, put + 90, 360, -260, (t) => t);
  const x = f < put + 20 ? lx : away;
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s7') - 10, {x: 620, y: 520, z: 1.25}], [E('s7') + 30, {x: 520, y: 540, z: 1.2}]]}>
        <Salon night lamp charging={f > put} />
        <Layer>
          <Character
            id="leo"
            x={x}
            y={SALON_FLOOR}
            face={f < put + 20 ? -1 : -1}
            walk={(f > S('s7') - 10 && f < put - 12) || (f > put + 20 && f < put + 88) ? f / 13 : undefined}
            expr="proud"
            pose={f > put - 14 && f < put + 16 ? 'reach' : 'idle'}
            holdR={f < put ? <PhoneShape w={40} h={74} glow={0.3} /> : undefined}
          />
        </Layer>
      </Camera>
      <TimeTag text="Le soir suivant" at={S('s7') - 4} icon="moon" dur={80} />
      <MoralPanel at={Wd('s7', 'Loin') - 2} lines={['Les jeux sont conçus pour nous retenir.', 'La nuit, le téléphone dort… loin du lit !']} skill="critique" y={H * 0.72} />
    </AbsoluteFill>
  );
};

const suiteTitle = (key: 'A' | 'B' | 'C') => {
  const ch = CH.choices.find((c) => c.key === key)!;
  return {from: 0, render: () => <SuiteTitle letter={key} title={ch.title} chapter={CHAP} color={CH.color} />};
};

export const CH2_A: VideoDef = {
  id: 'ch2-a',
  opts: {lead: 3.8, tail: 3.4},
  shots: (tl) => {
    const {S, Wd} = at(tl);
    return [
      suiteTitle('A'),
      {from: S('s1', -8), render: () => <A1 />, enter: {type: 'circle', color: C.A}},
      {from: S('s2', -6), render: () => <A2Game />, enter: {type: 'zoom'}},
      {from: S('s3', -6), render: () => <A3Clock />, enter: {type: 'whip', dir: 'left'}},
      {from: S('s4', -8), render: () => <A4Fog />, enter: {type: 'wipe', color: '#C9D3E6'}},
      {from: S('s5', -8), render: () => <A5Sami />, enter: {type: 'push', dir: 'left'}},
      {from: S('s6', -6), render: () => <A6Loupe />, enter: {type: 'iris', x: 400, y: 520}},
      {from: Wd('s7', 'Le', 0, -8), render: () => <A7Salon />, enter: {type: 'fade'}},
    ];
  },
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'game', from: 0, to: S('s4', 10), vol: 0.85, fadeIn: 10, fadeOut: 30},
      {track: 'regret', from: S('s4', -20), to: S('s6', 30), vol: 0.85, fadeIn: 30, fadeOut: 30},
      {track: 'calm', from: S('s6', 0), to: tl.duration, vol: 0.85, fadeIn: 30, fadeOut: 40},
    ];
  },
  sfx: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {sfx: 'whoosh', at: 4, vol: 0.4},
      {sfx: 'blip', at: Wd('s2', 'Encore') - 4, vol: 0.55},
      {sfx: 'coin', at: Wd('s2', 'Coffre') - 4, vol: 0.5},
      {sfx: 'levelup', at: Wd('s2', 'perds') - 4, vol: 0.45},
      {sfx: 'tick', at: Wd('s3', 'deux') - 2, vol: 0.6},
      {sfx: 'tick', at: Wd('s3', 'cinq') - 2, vol: 0.6},
      {sfx: 'boom', at: Wd('s3', 'relève') - 2, vol: 0.5},
      {sfx: 'pop', at: Wd('s4', 'oublie') - 6, vol: 0.45},
      {sfx: 'pop', at: Wd('s4', 'énerve') - 6, vol: 0.45},
      {sfx: 'pop', at: Wd('s4', 'rate') - 6, vol: 0.45},
      {sfx: 'notif', at: Wd('s5', 'attend') - 4, vol: 0.5},
      {sfx: 'notif', at: Wd('s5', 'attend') + 14, vol: 0.45},
      {sfx: 'notif', at: Wd('s5', 'attend') + 34, vol: 0.4},
      {sfx: 'magic', at: S('s6', 4), vol: 0.4},
      {sfx: 'success', at: Wd('s7', 'Loin') - 2, vol: 0.45},
    ];
  },
  poster: (tl) => at(tl).Wd('s3', 'relève', 0, 8),
};

/* =====================================================================
 * SUITE B — parler à Sami
 * =================================================================== */
const B1: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const pose = Wd('s1', 'pose');
  const sl = Wd('s1', 'endort');
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s1') - 10, {x: 1240, y: 440, z: 1.55}], [E('s1') + 20, {x: 1200, y: 470, z: 1.35}]]}>
        <BedroomLeo mood="night" clock="00:31" />
        <LeoInBed
          p={{
            expr: exprKeys(f, [[0, 'thinking'], [pose, 'determined'], [sl - 6, 'sleep']]),
            pose: f < pose ? PHONE_LOW : poseKeys(f, [[pose, {R: [60, -40], L: [9, 4]}], [pose + 24, 'sitIdle']]),
            tilt: lerp(f, sl - 10, sl + 10, 0, -16),
            look: f < pose ? [0.1, 0.7] : [-0.9, 0.3],
          }}
          phone={f < pose}
          glow={1}
        />
        <Layer depth={0.9}>{f > pose + 6 ? <div style={{position: 'absolute', left: 1040 - 46, top: 681, width: 92, height: 13, borderRadius: 5, background: '#15122A', border: '2px solid #2E2950'}} /> : null}</Layer>
        <Layer depth={0.9}>{f > sl ? <Zzz x={1420} y={300} /> : null}</Layer>
      </Camera>
    </AbsoluteFill>
  );
};

const B2to6: React.FC = () => {
  const {S, E, f} = useShot();
  const cam: CamPos = {x: 1300, y: 500, z: 1.4};
  const walk = lerp(f, S('s2') + 10, S('s2') + 70, 0, 1, (t) => t);
  const lx = 1000 + walk * 160;
  const sx = 1260 + walk * 200;
  const walking = f > S('s2') + 10 && f < S('s2') + 68;
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s2') - 10, {x: 1150, y: 520, z: 1.15}], [S('s3') - 8, cam], [E('s6') + 10, {...cam, z: 1.48}]]}>
        <Schoolyard kids />
        <Layer>
          <Character id="ines" x={600} y={YARD_FLOOR} face={1} expr="smile" opacity={1 - walk * 0.4} />
          <Character
            id="leo"
            x={lx}
            y={YARD_FLOOR}
            face={1}
            walk={walking ? f / 13 : undefined}
            expr={exprKeys(f, [[0, 'neutral'], [S('s3'), 'caring'], [S('s4') + 6, 'surprised'], [S('s5'), {browY: 0, browA: -0.3, eyeOpen: 0.8, eyeSmile: 0.2, mouthCurve: 0.5, mouthOpen: 0, mouthW: 0.8, teeth: 0, blush: 0.4, bags: 0, skew: 0}], [S('s6'), 'caring']])}
            pose={f > S('s6') ? 'heart' : f > S('s3') ? 'reach' : 'idle'}
            breathe={f > S('s5') && f < E('s5') ? 3 : 1}
          />
          <Character
            id="sami"
            x={sx}
            y={YARD_FLOOR}
            face={-1}
            walk={walking ? f / 13 + 1 : undefined}
            expr={exprKeys(f, [[0, 'tired'], [S('s4') - 4, 'angry'], [E('s4') + 10, 'annoyed'], [S('s6') + 30, 'sad']])}
            pose={f > S('s4') - 4 && f < S('s6') ? 'crossed' : 'idle'}
            look={f > S('s6') + 30 ? [-0.2, 0.9] : [-0.8, 0]}
          />
          {f > S('s6') + 20 ? <Floaters x={1300} y={420} kind="heart" c="#FF5C8A" n={5} spread={220} /> : null}
        </Layer>
      </Camera>
      <TimeTag text="Le lendemain, à la récré" at={S('s2') - 4} icon="sun" dur={80} />
      <Say seg="s3" who="leo" x={lx} y={YARD_FLOOR} cam={cam} side="left" w={720} dx={-40} />
      <Say seg="s4" who="sami" x={sx} y={YARD_FLOOR} cam={cam} side="right" w={560} style="shout" dx={30} />
      <Say seg="s6" who="leo" x={lx} y={YARD_FLOOR} cam={cam} side="left" w={680} dx={-40} />
    </AbsoluteFill>
  );
};

const B7Confess: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const stop = Wd('s7', 'arrête');
  const heart = Wd('s7', 'cœur');
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s7') - 10, {x: 1360, y: 480, z: 1.8}], [E('s7') + 10, {x: 1380, y: 480, z: 2.0}]]}>
        <Schoolyard kids={false} />
        <Layer>
          <Character id="leo" x={1160} y={YARD_FLOOR} face={1} expr="caring" look={[0.8, 0.1]} />
          <Character id="sami" x={1460} y={YARD_FLOOR} face={-1} expr={exprKeys(f, [[0, 'sad'], [heart, 'scared']])} look={[-0.3, 0.9]} pose={f > heart ? 'heart' : 'idle'} />
        </Layer>
      </Camera>
      {f > stop - 6 ? (
        <div style={{position: 'absolute', left: 1120, top: 90, transform: `scale(${lerp(f, stop - 6, stop + 8, 0, 1, ease.back)})`, background: '#F4F1FF', border: '6px solid #B7A6FF', borderRadius: 80, padding: '30px 50px', display: 'flex', gap: 34, alignItems: 'center', boxShadow: '0 20px 50px rgba(0,0,0,0.3)'}}>
          <div style={{position: 'relative', width: 150, height: 150}}>
            <svg width={150} height={150} viewBox="-75 -75 150 150">
              <g transform={`rotate(${f * 4})`}>
                <path d="M 0 -60 A 60 60 0 1 1 -52 30" stroke="#7B2CBF" strokeWidth={10} fill="none" strokeLinecap="round" />
                <path d="M -52 30 l -6 -26 l 26 8 Z" fill="#7B2CBF" />
              </g>
            </svg>
            <div style={{position: 'absolute', left: 38, top: 44}}>
              <svg width={1} height={1} style={{overflow: 'visible'}}>
                <g transform="translate(37 30) scale(1.1)">
                  <Controller />
                </g>
              </svg>
            </div>
          </div>
          {f > heart - 6 ? (
            <div style={{display: 'flex', alignItems: 'center', gap: 10, transform: `scale(${lerp(f, heart - 6, heart + 8, 0, 1, ease.back)})`}}>
              <svg width={150} height={150} viewBox="-75 -75 150 150">
                <HeartIcon s={1.7} bpm={150} />
              </svg>
              <svg width={80} height={130} viewBox="-40 -65 80 130">
                <VoltCan glow={0.6} />
              </svg>
            </div>
          ) : null}
        </div>
      ) : null}
      {f > heart ? <PulseVignette bpm={150} amt={0.6} /> : null}
    </AbsoluteFill>
  );
};

const B8Plan: React.FC = () => {
  const {S, E, Wd} = useShot();
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s8') - 10, {x: 660, y: 520, z: 1.3}], [E('s8') + 10, {x: 640, y: 520, z: 1.36}]]}>
        <Schoolyard kids />
        <Layer>
          <Character id="leo" x={250} y={YARD_FLOOR + 90} face={1} sit expr="happy" pose={{R: [40, -40], L: [9, 4]}} />
          <Character id="sami" x={430} y={YARD_FLOOR + 90} face={-1} sit expr="smile" />
        </Layer>
      </Camera>
      <Checklist
        x={1390}
        y={170}
        w={760}
        rot={2}
        title="Notre plan"
        color="#4F7BFF"
        items={[
          {text: 'Jouer le mercredi après-midi', at: Wd('s8', 'mercredi') - 6},
          {text: 'La nuit : téléphone hors de la chambre', at: Wd('s8', 'laisser') - 4},
        ]}
      />
    </AbsoluteFill>
  );
};

const B9Adult: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const prop = Wd('s9', 'propose');
  const acc = Wd('s9', 'accepte');
  return (
    <AbsoluteFill>
      {f < prop - 8 ? (
        <Camera keys={[[S('s9') - 10, {x: 900, y: 520, z: 1.3}], [prop, {x: 860, y: 520, z: 1.4}]]}>
          <SamiRoom />
          <Layer>
            <Character id="sami" x={900} y={SALON_FLOOR} face={1} expr="worried" pose="hold" holdR={<PhoneShape w={40} h={74} glow={1} />} look={[0.3, 0.6]} />
            <Glow cx={920} cy={560} r={200} color="#5CE1FF" o={0.4} />
          </Layer>
        </Camera>
      ) : (
        <Camera keys={[[prop - 10, {x: 1040, y: 520, z: 1.25}], [E('s9') + 30, {x: 1040, y: 540, z: 1.15}]]}>
          <Corridor />
          <Layer>
            <Character id="leo" x={780} y={CORRIDOR_FLOOR} face={1} expr="caring" pose={f > acc ? 'idle' : 'point'} hands={{R: 'point'}} look={[0.6, 0]} />
            <Character id="sami" x={1010} y={CORRIDOR_FLOOR} face={-1} expr={exprKeys(f, [[0, 'worried'], [acc - 4, 'smile']])} pose={f > acc ? 'thumbs' : 'idle'} hands={{R: 'thumb'}} />
          </Layer>
        </Camera>
      )}
      <MoralPanel at={E('s9') - 30} lines={['Dire à un ami qu’on s’inquiète,', 'c’est être un vrai pote.']} skill="communiquer" y={H * 0.74} />
    </AbsoluteFill>
  );
};

export const CH2_B: VideoDef = {
  id: 'ch2-b',
  opts: {lead: 3.8, tail: 4.2},
  shots: (tl) => {
    const {S} = at(tl);
    return [
      suiteTitle('B'),
      {from: S('s1', -8), render: () => <B1 />, enter: {type: 'circle', color: C.B}},
      {from: S('s2', -8), render: () => <B2to6 />, enter: {type: 'wipe', color: C.sun}},
      {from: S('s7', -6), render: () => <B7Confess />, enter: {type: 'zoom'}},
      {from: S('s8', -8), render: () => <B8Plan />, enter: {type: 'push', dir: 'left'}},
      {from: S('s9', -8), render: () => <B9Adult />, enter: {type: 'fade'}},
    ];
  },
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'night', from: 0, to: S('s2', 10), vol: 0.8, fadeIn: 10, fadeOut: 30},
      {track: 'calm', from: S('s2', -10), to: S('s7', 0), vol: 0.75, fadeIn: 30, fadeOut: 30},
      {track: 'regret', from: S('s7', -20), to: S('s8', 10), vol: 0.75, fadeIn: 20, fadeOut: 30},
      {track: 'triumph', from: S('s8', -10), to: tl.duration, vol: 0.7, fadeIn: 30, fadeOut: 40},
    ];
  },
  sfx: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {sfx: 'whoosh', at: 4, vol: 0.4},
      {sfx: 'buzz', at: S('s1', 0), vol: 0.6},
      {sfx: 'bell', at: S('s2', 0), vol: 0.4},
      {sfx: 'boom', at: S('s4', -2), vol: 0.35},
      {sfx: 'sparkle', at: S('s6', 20), vol: 0.35},
      {sfx: 'heartbeat', at: Wd('s7', 'cœur') - 4, vol: 0.7},
      {sfx: 'ding', at: Wd('s8', 'mercredi') - 6, vol: 0.5},
      {sfx: 'ding', at: Wd('s8', 'laisser') - 4, vol: 0.5},
      {sfx: 'success', at: Wd('s9', 'accepte') - 2, vol: 0.5},
    ];
  },
  poster: (tl) => at(tl).S('s6', 20),
};

/* =====================================================================
 * SUITE C — alerter un adulte
 * =================================================================== */
const C123: React.FC = () => {
  const {S, Wd, f} = useShot();
  const knock = Wd('s3', 'frappe');
  const lx = lerp(f, S('s1') - 10, S('s1') + 60, 300, 820, (t) => t);
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s1') - 10, {x: 760, y: 520, z: 1.1}], [S('s2') - 6, {x: 900, y: 500, z: 1.35}], [knock + 10, {x: 980, y: 500, z: 1.45}]]}>
        <Corridor />
        <Layer>
          <Character
            id="leo"
            x={lx}
            y={CORRIDOR_FLOOR}
            face={1}
            walk={f < S('s1') + 58 ? f / 13 : undefined}
            expr={exprKeys(f, [[0, 'worried'], [S('s2') - 4, 'scared'], [knock - 10, 'determined']])}
            pose={poseKeys(f, [[0, 'idle'], [S('s2'), {R: [20, -110], L: [20, -110]}], [knock - 8, 'reach'], [knock + 20, 'idle']])}
            hands={{R: f > knock - 8 ? 'fist' : 'open'}}
          />
        </Layer>
      </Camera>
      <Say seg="s2" who="leo" x={820} y={CORRIDOR_FLOOR} cam={{x: 900, y: 500, z: 1.35}} side="left" w={620} style="thought" dx={-30} />
    </AbsoluteFill>
  );
};

const C4Nurse: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const cam: CamPos = {x: 800, y: 400, z: 1.12};
  const bal = Wd('s4', 'Balancer');
  const ale = Wd('s4', 'Alerter');
  const col = (t: number, title: string, sub: string, color: string, x: number) => {
    if (f < t - 4) return null;
    const k = lerp(f, t - 4, t + 10, 0, 1, ease.back);
    return (
      <div style={{position: 'absolute', left: x, top: 850, width: 520, transform: `scale(${k}) rotate(${x < 900 ? -2 : 2}deg)`, background: '#FFFFFF', borderRadius: 30, border: `8px solid ${color}`, padding: '20px 26px', textAlign: 'center', boxShadow: '0 16px 40px rgba(0,0,0,0.3)', zIndex: 70}}>
        <div style={{fontFamily: F.title, fontSize: 60, color, paddingTop: 6}}>{title}</div>
        <div style={{fontFamily: F.round, fontWeight: 700, fontSize: 40, color: C.ink}}>{sub}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s3') - 10, {x: 820, y: 430, z: 1.04}], [S('s4') - 8, cam], [E('s4') + 10, {...cam, z: 1.18}]]}>
        <Infirmary />
        <Layer>
          <Character id="diallo" x={980} y={INFIRMARY_FLOOR} face={-1} expr={exprKeys(f, [[0, 'caring'], [S('s4'), 'smile']])} pose={f > S('s4') ? (f > ale ? 'heart' : 'relaxed') : 'idle'} tilt={f < S('s4') ? Math.sin(f * 0.12) * 4 : 0} />
          <Character id="leo" x={560} y={INFIRMARY_FLOOR} face={1} expr={exprKeys(f, [[0, 'worried'], [S('s4') + 30, 'smile']])} talk={f > S('s3') + 50 && f < S('s4') - 10 ? Math.abs(Math.sin(f * 0.6)) * 0.6 : undefined} />
          <NurseDesk x={1300} y={720} />
        </Layer>
      </Camera>
      <NameTag name="Mme Diallo" sub="l’infirmière" x={1330} y={300} at={Wd('s3', 'Diallo')} dur={90} color="#06A77D" />
      {col(bal, 'BALANCER', 'pour faire punir', '#E5484D', 360)}
      {col(ale, 'ALERTER', 'pour protéger', '#2FA84F', 1060)}
      <Say seg="s4" who="diallo" x={980} y={INFIRMARY_FLOOR} cam={cam} side="left" w={1040} dx={-40} size={44} minY={318} />
    </AbsoluteFill>
  );
};

const C5Rules: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const call = Wd('s5', 'appelle');
  const rules = Wd('s5', 'règles');
  const together = Wd('s5', 'Ensemble');
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s5') - 10, {x: 820, y: 440, z: 1.1}], [rules - 10, {x: 880, y: 430, z: 1.05}], [E('s5') + 10, {x: 900, y: 430, z: 1.03}]]}>
        <Infirmary />
        <Layer>
          <Character id="sami" x={560} y={INFIRMARY_FLOOR} face={1} expr={exprKeys(f, [[0, 'worried'], [rules + 40, 'neutral']])} />
          <Character id="diallo" x={940} y={INFIRMARY_FLOOR} face={-1} expr="caring" pose={f > call - 6 && f < rules ? {R: [120, -118], L: [9, 4]} : 'relaxed'} holdR={f > call - 6 && f < rules ? <PhoneShape w={36} h={66} glow={0.3} /> : undefined} />
          <NurseDesk x={1300} y={720} />
        </Layer>
      </Camera>
      {f > together - 6 ? (
        <AbsoluteFill style={{transformOrigin: '1540px 300px', transform: `scale(${lerp(f, together - 6, together + 8, 0.3, 1, ease.back)})`, opacity: lerp(f, together - 6, together, 0, 1)}}>
          <Checklist
            x={1540}
            y={150}
            w={680}
            rot={-2}
            title="Les nouvelles règles"
            color="#2FA84F"
            items={[
              {text: 'Plus d’écrans après 21 h', at: Wd('s5', 'écrans') - 6},
              {text: 'Plus de canettes', at: Wd('s5', 'canettes') - 6},
            ]}
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const C6Avoid: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const ev = Wd('s6', 'évite');
  const sx = lerp(f, ev, ev + 70, 1250, 1800, (t) => t);
  return (
    <AbsoluteFill>
      <Yard
        keys={[[S('s6') - 10, {x: 1100, y: 520, z: 1.25}], [E('s6') + 10, {x: 1200, y: 530, z: 1.2}]]}
        ines={false}
        leo={{expr: exprKeys(f, [[0, 'smile'], [S('s6') + 30, 'sad']]), pose: f < S('s6') + 30 ? 'wave' : 'idle', look: [0.8, 0]}}
        sami={{x: sx, face: f > ev ? 1 : -1, expr: 'annoyed', pose: 'crossed', walk: f > ev && f < ev + 68 ? f / 13 : undefined}}
      />
      <div style={{position: 'absolute', right: 110, top: 110, transform: `scale(${lerp(f, ev - 6, ev + 8, 0, 1, ease.back)}) rotate(4deg)`}}>
        <svg width={1} height={1} style={{overflow: 'visible'}}>
          <g transform="translate(-110 60) scale(1.4)">
            <Calendar day="2" month="jours" />
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const C78Smile: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const bk = Wd('s7', 'basket');
  const shoot = bk + 4;
  const bt = lerp(f, shoot, shoot + 26, 0, 1, (t) => t);
  const cam: CamPos = {x: 1380, y: 480, z: 1.3};
  const merci = S('s8');
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s7') - 10, {x: 1450, y: 520, z: 1.1}], [merci - 10, {x: 1420, y: 510, z: 1.15}], [merci + 10, cam], [E('s8') + 40, {...cam, z: 1.4}]]}>
        <Schoolyard kids />
        <Layer>
          <Character id="ines" x={1060} y={YARD_FLOOR} face={1} expr="happy" pose={f > shoot + 26 && f < merci ? 'cheer' : 'clap'} />
          <Character id="leo" x={1230} y={YARD_FLOOR} face={1} expr={exprKeys(f, [[0, 'happy'], [merci, 'smile']])} pose={f > shoot + 26 && f < merci ? 'cheer' : 'idle'} />
          <Character
            id="sami"
            x={1500}
            y={YARD_FLOOR}
            face={f < merci - 10 ? 1 : -1}
            expr={exprKeys(f, [[0, 'happy'], [shoot + 26, 'laugh'], [merci, 'caring']])}
            pose={poseKeys(f, [[0, 'idle'], [shoot - 14, {R: [150, 170], L: [140, 160]}], [shoot + 6, 'cheer'], [merci - 8, 'heart']])}
            holdR={f > shoot - 14 && f < shoot ? <Basketball r={36} /> : undefined}
          />
          {f >= shoot && f < shoot + 30 ? (
            <Prop x={1530 + bt * 190} y={360 - Math.sin(bt * Math.PI) * 160 + bt * 100} s={1}>
              <Basketball r={36} rot={f * 10} />
            </Prop>
          ) : null}
          {f > shoot + 24 ? <Sparkles x={1720} y={470} r={140} n={9} start={shoot + 24} /> : null}
        </Layer>
      </Camera>
      <TimeTag text="Trois semaines plus tard" at={S('s7') - 4} icon="calendar" dur={90} />
      <Say seg="s8" who="sami" x={1500} y={YARD_FLOOR} cam={cam} side="right" w={680} dx={20} />
      <MoralPanel at={E('s8') + 14} lines={['Alerter un adulte, ce n’est pas balancer :', 'c’est protéger son ami.']} skill="aide" y={H * 0.74} />
      {f > E('s8') + 10 ? <Confetti start={E('s8') + 10} n={50} seed="c2c" /> : null}
    </AbsoluteFill>
  );
};

export const CH2_C: VideoDef = {
  id: 'ch2-c',
  opts: {lead: 3.8, tail: 5.0},
  shots: (tl) => {
    const {S} = at(tl);
    return [
      suiteTitle('C'),
      {from: S('s1', -8), render: () => <C123 />, enter: {type: 'circle', color: C.C}},
      {from: S('s3', 40), render: () => <C4Nurse />, enter: {type: 'push', dir: 'left'}},
      {from: S('s5', -6), render: () => <C5Rules />, enter: {type: 'fade'}},
      {from: S('s6', -8), render: () => <C6Avoid />, enter: {type: 'wipe', color: '#4F7BFF'}},
      {from: S('s7', -8), render: () => <C78Smile />, enter: {type: 'circle', color: C.sun}},
    ];
  },
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'tension', from: 0, to: S('s3', 40), vol: 0.7, fadeIn: 10, fadeOut: 30},
      {track: 'calm', from: S('s3', 20), to: S('s7', 0), vol: 0.75, fadeIn: 30, fadeOut: 30},
      {track: 'triumph', from: S('s7', -20), to: tl.duration, vol: 0.75, fadeIn: 20, fadeOut: 40},
    ];
  },
  sfx: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {sfx: 'whoosh', at: 4, vol: 0.4},
      {sfx: 'knock', at: Wd('s3', 'frappe') - 2, vol: 0.8},
      {sfx: 'pop', at: Wd('s4', 'Balancer') - 4, vol: 0.45},
      {sfx: 'ding', at: Wd('s4', 'Alerter') - 4, vol: 0.5},
      {sfx: 'ding', at: Wd('s5', 'écrans') - 6, vol: 0.45},
      {sfx: 'ding', at: Wd('s5', 'canettes') - 6, vol: 0.45},
      {sfx: 'whoosh-down', at: Wd('s6', 'évite'), vol: 0.35},
      {sfx: 'whoosh', at: Wd('s7', 'basket'), vol: 0.4},
      {sfx: 'applause', at: Wd('s7', 'basket') + 28, vol: 0.4},
      {sfx: 'success', at: S('s8', 0) + 110, vol: 0.45},
    ];
  },
  poster: (tl) => at(tl).Wd('s4', 'Alerter', 0, 20),
};

export const CH2_DEFS = [CH2_SITUATION, CH2_A, CH2_B, CH2_C];

void Glow;
void Sparkles;
void ScreenGlow;
void DigitalClock;
