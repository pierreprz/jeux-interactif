import React from 'react';
import {AbsoluteFill} from 'remotion';
import {VideoDef, at, useShot, lerp, Mini} from './common';
import {Camera, Layer} from '../kit/stage';
import {Character, EXPR, Expr, Pose, exprKeys, poseKeys, starPath} from '../kit/Character';
import {CollegeExt} from '../kit/sets-school';
import {PartyInside, PARTYIN_FLOOR} from '../kit/sets-party';
import {BedroomLeo, SamiRoom, MonitorBack} from '../kit/sets-home';
import {ChristmasDining, SnowFall} from '../kit/sets-xmas';
import {Burst, SoftBg, SpotBg} from '../kit/sets-fx';
import {KText, LetterBadge, PowerBadge, SkillIcon, TimeTag, outline} from '../kit/ui';
import {Confetti, Floaters, Sparkles} from '../kit/fx';
import {Controller, Coupe, Magnifier, Puff} from '../kit/props';
import {GamerChair} from './ch2';
import {LeoAtDesk, StormCloud} from './ch3';
import {CHAPTERS, SKILLS, SkillId} from '../story/story';
import {C, F, H, W, alpha, darken, ease} from '../theme';

/*
 * Épilogue — Les super-pouvoirs de Léo
 * Retrouvailles à la rentrée, album des quatre chapitres, les six
 * super-pouvoirs (compétences psychosociales), « vous aussi », les adultes
 * de confiance… puis « à vous de jouer ! ».
 */

const Y = 1000;
const NAVY = '#1B2470';
const NIGHT = '#1B1446';

/** Ordre d'apparition des pouvoirs, et mot de la narration qui les déclenche. */
const POWERS: SkillId[] = ['pression', 'confiance', 'critique', 'emotions', 'communiquer', 'aide'];
const CUE: Record<SkillId, string> = {
  pression: 'non',
  confiance: 'confiance',
  critique: 'réfléchir',
  emotions: 'gérer',
  communiquer: 'parler',
  aide: 'demander',
};
/** Emplacements des badges autour de Léo (repère écran, centre du badge). */
const SLOT: Record<SkillId, [number, number]> = {
  pression: [300, 200],
  confiance: [1620, 200],
  critique: [300, 500],
  emotions: [1620, 500],
  communiquer: [300, 800],
  aide: [1620, 800],
};
/** La classe : chaque élève reçoit un pouvoir. */
const KIDS: {id: string; x: number; power: SkillId}[] = [
  {id: 'kid1', x: 210, power: 'pression'},
  {id: 'ines', x: 460, power: 'critique'},
  {id: 'kid3', x: 710, power: 'communiquer'},
  {id: 'sami', x: 1210, power: 'aide'},
  {id: 'kid2', x: 1460, power: 'emotions'},
  {id: 'kid4', x: 1710, power: 'confiance'},
];
const BADGE_Y = 470;

/** Loupe levée devant l'œil droit (enfant vu de face). */
export const P_LOUPE: Pose = {R: [100, -136], L: [9, 4]};
/** Yeux fermés, petit sourire : on respire. */
export const SERENE: Expr = {...EXPR.smile, eyeOpen: 0.08};

/* =====================================================================
 * Titre
 * =================================================================== */
const TitleCard: React.FC = () => {
  const {f} = useShot();
  const zoom = lerp(f, 0, 110, 1.1, 1, ease.out);
  const pill = lerp(f, 2, 16, 0, 1, ease.back);
  return (
    <AbsoluteFill style={{transform: `scale(${zoom})`}}>
      <Burst c1="#7B5CFF" c2="#24145E" speed={0.25} />
      <Sparkles x={W / 2} y={H / 2} r={760} n={16} c="#FFFFFF" seed="epiT" />
      {POWERS.map((id, i) => {
        const t = 16 + i * 5;
        const k = lerp(f, t, t + 14, 0, 1, ease.back);
        const a = -Math.PI / 2 + (i / POWERS.length) * Math.PI * 2 + f * 0.01;
        const x = W / 2 + Math.cos(a) * 720;
        const y = H / 2 + 30 + Math.sin(a) * 390;
        return (
          <div key={id} style={{position: 'absolute', left: x - 104, top: y - 65, transform: `scale(${k}) rotate(${(1 - k) * -90}deg)`}}>
            <PowerBadge id={id} size={130} label={false} glow={0.5 + 0.3 * Math.sin(f * 0.15 + i)} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: H / 2 - 240, textAlign: 'center'}}>
        <span
          style={{
            display: 'inline-block',
            transform: `scale(${pill}) rotate(${(1 - pill) * -30}deg)`,
            background: '#FFFFFF',
            borderRadius: 999,
            padding: '14px 46px 10px',
            fontFamily: F.title,
            fontSize: 58,
            color: '#3D2C8D',
            letterSpacing: 4,
            boxShadow: `0 10px 0 ${NIGHT}, 0 20px 40px rgba(0,0,0,0.3)`,
          }}
        >
          ÉPILOGUE
        </span>
      </div>
      <KText text="Les super-pouvoirs" x={W / 2} y={H / 2 + 20} at={10} size={130} color="#FFFFFF" stroke={NIGHT} stagger={4} />
      <KText text="de Léo" x={W / 2} y={H / 2 + 175} at={20} size={150} color={C.sun} stroke={NIGHT} stagger={4} />
    </AbsoluteFill>
  );
};

/* =====================================================================
 * s1 — La rentrée de janvier
 * =================================================================== */
const E1Return: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const tL = Wd('s1', 'Léo');
  const tI = Wd('s1', 'Inès');
  const tS = Wd('s1', 'Sami');
  const hi5 = Wd('s1', 'retrouvent');
  const col = Wd('s1', 'collège');
  const lx = lerp(f, tL - 34, tL + 12, -200, 830, ease.out);
  const ix = lerp(f, tI - 26, tI + 14, 2150, 1130, ease.out);
  const sx = lerp(f, tS - 20, tS + 20, 2350, 1390, ease.out);
  const step = (a: number, b: number, rate = 13) => (f > a && f < b - 5 ? (f - a) / rate : undefined);
  return (
    <AbsoluteFill>
      <Camera
        keys={[
          [S('s1') - 10, {x: 980, y: 560, z: 1.16}],
          [hi5 - 4, {x: 1090, y: 610, z: 1.26}],
          [col + 6, {x: 1000, y: 560, z: 1.0}],
          [E('s1') + 30, {x: 980, y: 545, z: 0.97}],
        ]}
      >
        <CollegeExt winter />
        <Layer>
          <Character
            id="leo"
            x={lx}
            y={Y}
            face={1}
            extras={['scarf']}
            walk={step(tL - 34, tL + 12)}
            expr={exprKeys(f, [[0, 'smile'], [tI - 6, 'happy'], [hi5, 'laugh']])}
            pose={poseKeys(f, [[0, 'idle'], [tI - 6, 'wave'], [hi5 - 8, 'highfive'], [hi5 + 24, 'cheer']])}
            hands={{R: 'palm'}}
          />
          <Character
            id="ines"
            x={ix}
            y={Y}
            face={-1}
            extras={['scarf']}
            walk={step(tI - 26, tI + 14)}
            expr={exprKeys(f, [[0, 'happy'], [hi5, 'laugh']])}
            pose={poseKeys(f, [[0, 'idle'], [hi5 - 8, 'highfive'], [hi5 + 24, 'cheer']])}
            hands={{R: 'palm'}}
          />
          <Character
            id="sami"
            x={sx}
            y={Y}
            face={-1}
            extras={['scarf']}
            walk={step(tS - 20, tS + 20)}
            expr={exprKeys(f, [[0, 'happy'], [hi5 + 4, 'laugh']])}
            pose={poseKeys(f, [[0, 'idle'], [tS + 16, 'wave'], [hi5 + 24, 'cheer']])}
          />
          {f > hi5 - 4 ? <Sparkles x={980} y={540} r={130} n={10} start={hi5 - 4} /> : null}
        </Layer>
      </Camera>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <SnowFall n={90} o={0.85} speed={0.6} size={1.25} seed="epiS" />
      </svg>
      <TimeTag text="Janvier · c'est la rentrée !" icon="calendar" at={S('s1') - 2} dur={120} />
    </AbsoluteFill>
  );
};

/* =====================================================================
 * s2 — Le carnet de Léo (album des quatre chapitres)
 * =================================================================== */
const MemParty: React.FC = () => (
  <>
    <PartyInside />
    <Layer>
      <Character id="leo" x={710} y={PARTYIN_FLOOR} face={1} expr="thinking" look={[0.7, 0]} />
      <Character id="hugo" x={1130} y={PARTYIN_FLOOR} face={-1} expr="smirk" pose="give" holdR={<Puff glow={1.2} />} />
    </Layer>
  </>
);

const MemSami: React.FC = () => (
  <>
    <SamiRoom />
    <Layer>
      <GamerChair x={760} y={1060} />
      <Character id="sami" x={760} y={1060} face={1} sit expr="wideAwake" pose={{R: [30, -70], L: [30, -70]}} holdR={<Controller />} skinTint="#20F0FF" skinTintAmt={0.12} />
      <MonitorBack x={1380} y={760} s={0.95} />
    </Layer>
  </>
);

const MemTest: React.FC = () => (
  <>
    <BedroomLeo mood="lamp" clock="21:00" desk={false} />
    <LeoAtDesk p={{expr: 'worried', look: [0.3, 0.6]}} desk={{book: 'open', can: true, phone: 0.5}} />
  </>
);

const MemXmas: React.FC = () => (
  <>
    <ChristmasDining />
    <Layer>
      <Character id="leo" x={690} y={Y} face={1} expr="thinking" look={[0.7, -0.2]} />
      <Character id="fred" x={1120} y={Y} face={-1} expr="happy" pose="give" holdR={<Coupe level={0.8} />} />
    </Layer>
  </>
);

/** Photo du carnet : tombe sur la page, ruban adhésif, étoile dorée « appris ». */
const Memory: React.FC<{
  x: number;
  y: number;
  r: number;
  at: number;
  caption: string;
  tape: string;
  focus: [number, number];
  zoom: number;
  star?: number;
  children: React.ReactNode;
}> = ({x, y, r, at: t, caption, tape, focus, zoom, star = 1e9, children}) => {
  const {f} = useShot();
  if (f < t - 1) return null;
  const p = lerp(f, t, t + 14, 0, 1, ease.out);
  const sk = lerp(f, star, star + 12, 0, 1, ease.back);
  return (
    <div style={{position: 'absolute', left: x - 218, top: y - 183, width: 436, transform: `rotate(${r + (1 - p) * 14}deg) scale(${1.5 - 0.5 * p})`, opacity: p}}>
      <div style={{background: '#FFFDF7', padding: '18px 18px 0', borderRadius: 8, boxShadow: '0 18px 40px rgba(60,20,0,0.35)'}}>
        <Mini w={400} h={270} radius={4} focus={focus} zoom={zoom}>
          {children}
        </Mini>
        <div style={{height: 78, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.hand, fontWeight: 700, fontSize: 52, color: '#1B1530'}}>{caption}</div>
      </div>
      <div style={{position: 'absolute', left: 218 - 70, top: -20, width: 140, height: 42, background: alpha(tape, 0.8), transform: 'rotate(-5deg)', borderRadius: 4}} />
      {sk > 0 ? (
        <div style={{position: 'absolute', right: -40, bottom: 34, transform: `scale(${sk}) rotate(${(1 - sk) * 90 + 12}deg)`}}>
          <svg width={110} height={110} viewBox="-55 -55 110 110">
            <path d={starPath(0, 3, 50, 22)} fill="#FFD23F" stroke="#E09F00" strokeWidth={5} strokeLinejoin="round" />
          </svg>
        </div>
      ) : null}
    </div>
  );
};

/** Tampon « encreur » qui s'abat sur la page. */
const Stamp: React.FC<{x: number; y: number; r: number; at: number; c: string; icon: React.ReactNode; text: string}> = ({x, y, r, at: t, c, icon, text}) => {
  const {f} = useShot();
  if (f < t - 1) return null;
  const p = lerp(f, t - 1, t + 7, 0, 1, ease.out);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${r}deg) scale(${2.2 - 1.2 * p})`,
        opacity: Math.min(1, p * 1.5),
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        background: '#FFFFFF',
        border: `7px solid ${c}`,
        borderRadius: 22,
        padding: '10px 30px 10px 14px',
        boxShadow: '0 12px 28px rgba(0,0,0,0.25)',
        whiteSpace: 'nowrap',
      }}
    >
      <div style={{width: 72, height: 72, borderRadius: 36, background: c, color: '#FFFFFF', fontFamily: F.title, fontSize: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 6}}>
        {icon}
      </div>
      <div style={{fontFamily: F.title, fontSize: 50, color: darken(c, 0.25), paddingTop: 6}}>{text}</div>
    </div>
  );
};

const E2Album: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const t = [Wd('s2', 'mois'), Wd('s2', 'Léo'), Wd('s2', 'beaucoup'), Wd('s2', 'choses')];
  const hes = Wd('s2', 'hésité');
  const tro = Wd('s2', 'trompé');
  const app = Wd('s2', 'appris');
  const push = lerp(f, S('s2') - 6, E('s2') + 20, 1, 1.06, ease.inOut);
  const col = CHAPTERS.map((c) => c.color);
  return (
    <AbsoluteFill>
      <SoftBg c1="#FFE7B8" c2="#F6A65B" shapes={['#FFFFFF', '#FF8FAB', '#8EC5FF']} seed="album" />
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        <KText text="Le carnet de Léo" x={W / 2} y={115} at={S('s2') - 2} size={88} color="#FFFFFF" stroke="#8A3B12" />
        <Memory x={270} y={495} r={-5} at={t[0] - 4} caption="La fête" tape={col[0]} focus={[925, 620]} zoom={1.55} star={app}>
          <MemParty />
        </Memory>
        <Memory x={730} y={515} r={3} at={t[1] - 4} caption="Sami" tape={col[1]} focus={[1000, 700]} zoom={1.5} star={app + 4}>
          <MemSami />
        </Memory>
        <Memory x={1190} y={490} r={-3} at={t[2] - 4} caption="Le contrôle" tape={col[2]} focus={[620, 700]} zoom={1.7} star={app + 8}>
          <MemTest />
        </Memory>
        <Memory x={1650} y={510} r={4} at={t[3] - 4} caption="Noël" tape={col[3]} focus={[915, 540]} zoom={1.5} star={app + 12}>
          <MemXmas />
        </Memory>
        <Stamp x={420} y={815} r={-6} at={hes} c="#FF8C1A" icon="?" text="Il a hésité" />
        <Stamp x={960} y={845} r={3} at={tro} c="#E63946" icon="!" text="Il s'est trompé" />
        <Stamp
          x={1500}
          y={815}
          r={-3}
          at={app}
          c="#2FA84F"
          icon={
            <svg width={50} height={50} viewBox="-25 -25 50 50">
              <path d={starPath(0, 2, 22, 9.5)} fill="#FFFFFF" />
            </svg>
          }
          text="Il a appris !"
        />
        {f > app ? <Sparkles x={W / 2} y={480} r={900} n={18} start={app} /> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* =====================================================================
 * s3 — Des super-pouvoirs !
 * =================================================================== */
/** Cape de super-héros, dessinée derrière un enfant vu de face (k : déploiement). */
const Cape: React.FC<{x: number; y: number; s: number; k: number}> = ({x, y, s, k}) => {
  const {f} = useShot();
  if (k <= 0) return null;
  const top = y - 322 * s;
  const len = 300 * s * k;
  const bot = top + len;
  const w = 64 * s;
  const a = Math.sin(f * 0.25) * 24 * s;
  const b = Math.sin(f * 0.25 + 1.3) * 34 * s;
  const spread = (90 + 70 * k) * s;
  const d = `M ${x - w} ${top} C ${x - w - 20 * s} ${top + len * 0.45}, ${x - spread + a} ${bot - len * 0.3}, ${x - spread - 20 * s + b} ${bot} Q ${x + a * 0.5} ${bot + 34 * s} ${x + spread + 40 * s + b} ${bot - 16 * s} C ${x + spread + a} ${bot - len * 0.35}, ${x + w + 20 * s} ${top + len * 0.45}, ${x + w} ${top} Z`;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <path d={d} fill="#A3122A" />
      <path d={d} fill="#E63946" transform={`translate(${x} ${top}) scale(0.9 0.95) translate(${-x} ${-top})`} />
    </svg>
  );
};

/** Écusson étoile sur la poitrine. */
const Emblem: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={38} fill="#FFFFFF" stroke="#E63946" strokeWidth={7} />
      <path d={starPath(0, 3, 28, 12)} fill="#FFC233" stroke="#E09F00" strokeWidth={3} strokeLinejoin="round" />
    </g>
  </svg>
);

/** Léo en super-héros (cape + écusson). */
export const HeroLeo: React.FC<{x: number; y: number; s: number; k: number; p?: Partial<React.ComponentProps<typeof Character>>}> = ({x, y, s, k, p = {}}) => (
  <>
    <Cape x={x} y={y} s={s} k={k} />
    <Character id="leo" x={x} y={y} s={s} turn={0} {...p} />
    {k > 0 ? <Emblem x={x} y={y - 262 * s} s={s * Math.min(1, k * 1.2)} /> : null}
  </>
);

const E3Hero: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const disc = Wd('s3', 'découvert');
  const sp = Wd('s3', 'super');
  const k = lerp(f, sp - 8, sp + 8, 0, 1, ease.out);
  const flash = lerp(f, sp - 2, sp + 12, 0.85, 0, ease.out);
  const LX = 960;
  const LY = 1190;
  const LS = 1.5;
  return (
    <AbsoluteFill>
      <Burst c1="#FFC93C" c2="#F2542D" speed={f > sp ? 0.8 : 0.3} cy={620} />
      <Camera
        keys={[
          [S('s3') - 8, {x: 960, y: 660, z: 1.14}],
          [sp - 4, {x: 960, y: 610, z: 1.0}],
          [E('s3') + 16, {x: 960, y: 600, z: 1.04}],
        ]}
        shake={(fr) => (fr > sp && fr < sp + 12 ? 7 : 0)}
      >
        <Layer>
          <HeroLeo
            x={LX}
            y={LY}
            s={LS}
            k={k}
            p={{
              expr: exprKeys(f, [[0, 'surprised'], [disc + 8, 'happy'], [sp - 4, 'proud']]),
              pose: poseKeys(f, [[0, 'holdBoth'], [sp - 6, 'hips']]),
              look: f < sp - 6 ? [0, 0.9] : [0, 0],
            }}
          />
          {f < sp + 4 ? <Sparkles x={LX} y={LY - 250 * LS} r={170} n={12} c="#FFFFFF" start={S('s3') - 6} /> : null}
        </Layer>
      </Camera>
      {f > sp - 2 ? <AbsoluteFill style={{background: '#FFFFFF', opacity: flash}} /> : null}
      <KText text="SUPER-POUVOIRS !" x={W / 2} y={150} at={sp} size={130} color="#FFFFFF" stroke="#7A1F00" stagger={3} />
      {f > sp ? <Sparkles x={W / 2} y={520} r={820} n={20} c="#FFFFFF" start={sp} seed="sp3" /> : null}
    </AbsoluteFill>
  );
};

/* =====================================================================
 * s4 + s5 — Les six pouvoirs… et vous aussi !
 * =================================================================== */
const PowerCard: React.FC<{id: SkillId; x: number; y: number; s: number; labelO: number; glow: number}> = ({id, x, y, s, labelO, glow}) => {
  const sk = SKILLS[id];
  return (
    <div
      style={{
        position: 'absolute',
        left: x - 170,
        top: y - 75,
        width: 340,
        transform: `scale(${s})`,
        transformOrigin: '170px 75px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 60,
      }}
    >
      <PowerBadge id={id} size={150} label={false} glow={glow} />
      <div
        style={{
          opacity: labelO,
          marginTop: 12,
          background: '#FFFFFF',
          borderRadius: 999,
          padding: '6px 26px 8px',
          fontFamily: F.round,
          fontWeight: 700,
          fontSize: 36,
          color: darken(sk.color, 0.35),
          boxShadow: `0 6px 0 ${darken(sk.color, 0.4)}`,
          whiteSpace: 'nowrap',
        }}
      >
        {sk.short}
      </div>
      <div style={{opacity: labelO, marginTop: 8, fontFamily: F.round, fontWeight: 700, fontSize: 28, color: '#FFFFFF', textShadow: '0 3px 8px rgba(0,0,0,0.6)', whiteSpace: 'nowrap'}}>{sk.power}</div>
    </div>
  );
};

const E45Powers: React.FC = () => {
  const {Wd, f} = useShot();
  const cue = (id: SkillId) => Wd('s4', CUE[id]);
  const tAide = Wd('s4', 'aide');
  const tv = Wd('s5', 'vous');
  const tg = Wd('s5', 'grandissent');
  const mix = lerp(f, tv - 24, tv + 2, 0, 1, ease.inOut);
  const grow = lerp(f, tg - 4, tg + 12, 0, 1, ease.back);
  const ls = 1.32 - 0.37 * mix;
  const ly = 1160 - 30 * mix;
  const chest: [number, number] = [960, 1160 - 270 * 1.32];
  const crit = cue('critique');
  const emo = cue('emotions');
  return (
    <AbsoluteFill>
      <Burst c1="#3D2C8D" c2="#120B33" speed={0.15} cy={700} />
      {mix > 0 ? (
        <AbsoluteFill style={{opacity: mix}}>
          <Burst c1="#5BC8FF" c2="#3A4FD8" speed={0.3} cy={420} />
        </AbsoluteFill>
      ) : null}
      <Camera drift={0.4}>
        <Layer>
          <HeroLeo
            x={960}
            y={ly}
            s={ls}
            k={1}
            p={{
              expr: exprKeys(f, [
                [0, 'proud'],
                [cue('pression') - 6, 'determined'],
                [cue('confiance') - 6, 'proud'],
                [crit - 6, 'thinking'],
                [emo - 6, SERENE],
                [cue('communiquer') - 6, 'laugh'],
                [cue('aide') - 6, 'smile'],
                [tAide + 8, 'happy'],
              ]),
              pose: poseKeys(f, [
                [0, 'hips'],
                [cue('pression') - 6, 'stop'],
                [cue('confiance') - 6, 'hips'],
                [crit - 6, P_LOUPE],
                [emo - 6, 'heart'],
                [cue('communiquer') - 6, 'wave'],
                [cue('aide') - 6, 'reach'],
                [tAide + 8, 'cheer'],
                [tv - 12, 'thumbs'],
                [tg, 'cheer'],
              ]),
              holdR:
                f > crit - 6 && f < emo - 6 ? (
                  <g transform="translate(-52 -52)">
                    <Magnifier r={40} />
                  </g>
                ) : undefined,
              hands: f > cue('pression') - 6 && f < cue('confiance') - 6 ? {R: 'palm'} : undefined,
              bob: f > tg ? -Math.abs(Math.sin((f - tg) * 0.2 + 2.5)) * 36 : 0,
            }}
          />
          {KIDS.map((kd, i) => {
            const ky = lerp(f, tv - 8 + i * 2, tv + 12 + i * 2, 1560, 1130, ease.out);
            if (ky > 1550) return null;
            const got = tv + 4 + i * 2;
            const jump = f > tg ? -Math.abs(Math.sin((f - tg) * 0.2 + i)) * 40 : 0;
            return (
              <Character
                key={kd.id}
                id={kd.id}
                x={kd.x}
                y={ky}
                s={0.95}
                face={kd.x < 960 ? 1 : -1}
                expr={f > got ? 'happy' : 'smile'}
                pose={f > tg ? 'cheer' : f > got ? (i % 2 ? 'wave' : 'thumbs') : 'idle'}
                look={f < got ? [0, -1] : undefined}
                bob={jump}
                seed={i * 5}
              />
            );
          })}
        </Layer>
      </Camera>
      {POWERS.map((id, i) => {
        const t = cue(id);
        if (f < t - 2) return null;
        const p = lerp(f, t - 2, t + 14, 0, 1, ease.out);
        const [tx, ty] = SLOT[id];
        let x = chest[0] + (tx - chest[0]) * p;
        let y = chest[1] + (ty - chest[1]) * p - Math.sin(Math.PI * p) * 160;
        let sc = 0.3 + 0.7 * p;
        const ki = KIDS.findIndex((kd) => kd.power === id);
        const q = lerp(f, tv - 18 + ki * 2, tv + 4 + ki * 2, 0, 1, ease.inOut);
        if (q > 0) {
          x = tx + (KIDS[ki].x - tx) * q;
          y = ty + (BADGE_Y - ty) * q - Math.sin(Math.PI * q) * 80;
          sc = 1 - 0.3 * q + 0.42 * grow;
        }
        const labelO = lerp(f, t + 8, t + 16, 0, 1) * (1 - lerp(f, tv - 30, tv - 20, 0, 1));
        const glow = 0.45 + 0.25 * Math.sin(f * 0.15 + i) + lerp(f, t + 12, t + 30, 1, 0) + 0.8 * grow * Math.max(0, Math.sin((f - tg) * 0.2));
        return (
          <React.Fragment key={id}>
            <PowerCard id={id} x={x} y={y} s={sc} labelO={labelO} glow={glow} />
            {f > t + 10 && f < t + 40 ? <Sparkles x={tx} y={ty} r={120} n={7} start={t + 10} seed={'pw' + id} /> : null}
          </React.Fragment>
        );
      })}
      {f > tg - 4 ? <Sparkles x={W / 2} y={BADGE_Y} r={900} n={16} start={tg - 4} seed="grow" /> : null}
      <KText text="Vous aussi !" x={W / 2} y={140} at={tv + 4} size={130} color={C.sun} stroke={NAVY} stagger={4} />
      <KText text="Ils grandissent !" x={W / 2} y={295} at={tg} size={80} color="#FFFFFF" stroke={NAVY} stagger={3} />
    </AbsoluteFill>
  );
};

/* =====================================================================
 * s6 — Vous n'êtes pas seuls
 * =================================================================== */
const ADULTS: {id: string; x: number; face: 1 | -1; pose: Pose | string}[] = [
  {id: 'mamie', x: -110, face: 1, pose: 'clap'},
  {id: 'maman', x: 160, face: 1, pose: 'heart'},
  {id: 'papa', x: 410, face: 1, pose: 'thumbs'},
  {id: 'prof', x: 1510, face: -1, pose: 'thumbs'},
  {id: 'diallo', x: 1770, face: -1, pose: 'hips'},
];
const LABELS: {x: number; text: string; c: string}[] = [
  {x: -110, text: 'Grands-parents', c: '#8E5CF7'},
  {x: 285, text: 'Parents', c: '#EC4F9C'},
  {x: 1510, text: 'Profs', c: '#00A6C8'},
  {x: 1770, text: 'Infirmière', c: '#2FA84F'},
];
/** Mains posées sur les épaules de Léo (ami à 240 px). */
const P_SHOULDER: Pose = {R: [40, 145], L: [9, 4]};

const Pill: React.FC<{x: number; y: number; at: number; text: string; c: string}> = ({x, y, at: t, text, c}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 12, 0, 1, ease.back);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${k})`,
        background: c,
        color: '#FFFFFF',
        fontFamily: F.round,
        fontWeight: 700,
        fontSize: 46,
        padding: '8px 30px 10px',
        borderRadius: 999,
        whiteSpace: 'nowrap',
        border: '5px solid #FFFFFF',
        boxShadow: '0 10px 24px rgba(0,0,0,0.25)',
        zIndex: 60,
      }}
    >
      {text}
    </div>
  );
};

/** Carte d'aide : Fil Santé Jeunes. */
const HelpCard: React.FC<{at: number}> = ({at: t}) => {
  const {f} = useShot();
  if (f < t) return null;
  const p = lerp(f, t, t + 16, 0, 1, ease.back);
  return (
    <div
      style={{
        position: 'absolute',
        left: W / 2 - 480,
        top: 890,
        width: 960,
        boxSizing: 'border-box',
        transform: `translateY(${(1 - p) * 240}px) rotate(-1deg)`,
        display: 'flex',
        alignItems: 'center',
        gap: 28,
        background: '#FFFFFF',
        borderRadius: 28,
        padding: '14px 34px',
        border: '6px solid #2FA84F',
        boxShadow: '0 16px 40px rgba(0,0,0,0.3)',
        zIndex: 80,
      }}
    >
      <div style={{width: 104, height: 104, borderRadius: 52, background: '#2FA84F', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
        <SkillIcon id="aide" size={74} />
      </div>
      <div>
        <div style={{fontFamily: F.round, fontWeight: 700, fontSize: 34, color: '#1F6E35'}}>Besoin d’en parler ? Fil Santé Jeunes</div>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 22}}>
          <div style={{fontFamily: F.title, fontSize: 66, color: '#1B1530', paddingTop: 8, letterSpacing: 2}}>0 800 235 236</div>
          <div style={{fontFamily: F.round, fontWeight: 700, fontSize: 30, color: '#4A4A68'}}>gratuit et anonyme</div>
        </div>
      </div>
    </div>
  );
};

const E6Together: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const tq = Wd('s6', 'question');
  const tso = Wd('s6', 'souci');
  const tse = Wd('s6', 'seuls');
  const tad = Wd('s6', 'adulte');
  const tco = Wd('s6', 'confiance');
  const tpe = Wd('s6', 'peut');
  const FY = Y + 80;
  const warm = lerp(f, tse - 6, tse + 20, 0, 1);
  const ix = lerp(f, tse - 14, tse + 10, -300, 720, ease.out);
  const sx = lerp(f, tse - 10, tse + 14, 2220, 1200, ease.out);
  const cloudK = lerp(f, tso - 6, tso + 8, 0, 1, ease.back) * (1 - lerp(f, tse, tse + 14, 0, 1));
  return (
    <AbsoluteFill>
      <SpotBg c="#0F1330" spot="#3D4A8F" x={960} y={560} />
      {warm > 0 ? (
        <AbsoluteFill style={{opacity: warm}}>
          <SoftBg c1="#FFE3B3" c2="#FF9F6B" shapes={['#FFFFFF', '#FFD166']} seed="warm" />
        </AbsoluteFill>
      ) : null}
      <Camera
        keys={[
          [S('s6') - 8, {x: 960, y: 650, z: 1.5}],
          [tse - 8, {x: 960, y: 650, z: 1.45}],
          [tse + 14, {x: 960, y: 680, z: 1.25}],
          [tad - 6, {x: 950, y: 680, z: 1.22}],
          [tad + 22, {x: 830, y: 640, z: 0.8}],
          [E('s6') + 40, {x: 830, y: 630, z: 0.79}],
        ]}
      >
        <Layer>
          {ADULTS.map((a, i) => {
            const t = tad - 4 + i * 4;
            if (f < t) return null;
            const k = lerp(f, t, t + 12, 0, 1, ease.back);
            return (
              <Character
                key={a.id}
                id={a.id}
                x={a.x}
                y={FY + (1 - k) * 60}
                face={a.face}
                opacity={Math.min(1, k * 1.5)}
                expr={f > tco ? 'caring' : 'smile'}
                pose={f > t + 8 ? (a.pose as Pose) : 'idle'}
                seed={i * 7}
              />
            );
          })}
          <Character
            id="leo"
            x={960}
            y={FY}
            face={1}
            turn={0}
            expr={exprKeys(f, [[0, 'neutral'], [tq - 4, 'thinking'], [tso - 4, 'worried'], [tse + 6, 'smile'], [tad + 10, 'happy']])}
            look={f < tse ? [0.2, -0.5] : undefined}
            pose={poseKeys(f, [[0, 'idle'], [tso - 4, 'crossed'], [tse + 2, 'idle'], [tad + 14, 'cheer']])}
          />
          {f > tse - 16 ? (
            <Character id="ines" x={ix} y={FY} face={1} walk={f < tse + 6 ? (f - tse) / 10 : undefined} expr="caring" pose={f > tse + 6 ? P_SHOULDER : 'idle'} hands={{R: 'palm'}} />
          ) : null}
          {f > tse - 12 ? (
            <Character id="sami" x={sx} y={FY} face={-1} walk={f < tse + 10 ? (f - tse) / 10 : undefined} expr="caring" pose={f > tse + 10 ? P_SHOULDER : 'idle'} hands={{R: 'palm'}} />
          ) : null}
          {f > tq - 4 && f < tse + 6 ? <Floaters x={960} y={520} kind="question" c="#FFD166" n={7} spread={380} s={1.2} seed="q6" /> : null}
          {cloudK > 0.01 ? <StormCloud x={960} y={400} s={0.34 * cloudK} bolt={false} dark={0} /> : null}
          {LABELS.map((l, i) => (
            <Pill key={l.text} x={l.x} y={220} at={tad + 6 + i * 5} text={l.text} c={l.c} />
          ))}
          {f > tco ? <Floaters x={900} y={600} kind="heart" c="#FF5C8A" n={10} spread={1500} s={1.3} seed="h6" /> : null}
        </Layer>
      </Camera>
      <KText text="Vous n'êtes pas seuls." x={W / 2} y={110} at={tse} size={92} color="#FFFFFF" stroke="#C2410C" stagger={3} />
      <HelpCard at={tpe} />
    </AbsoluteFill>
  );
};

/* =====================================================================
 * s7 — Fin… ou plutôt : à vous de jouer !
 * =================================================================== */
const E7End: React.FC = () => {
  const {Wd, f} = useShot();
  const tf = Wd('s7', 'Fin');
  const tp = Wd('s7', 'plutôt');
  const tv = Wd('s7', 'vous');
  const tj = Wd('s7', 'jouer');
  const bright = lerp(f, tp - 2, tp + 6, 0, 1);
  const crew = ['kid1', 'ines', 'leo', 'sami', 'kid4'];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #2E2475, ${NIGHT} 70%)`}} />
      {bright > 0 ? (
        <AbsoluteFill style={{opacity: bright}}>
          <Burst c1="#5BC8FF" c2="#3A4FD8" speed={0.3} cy={380} />
        </AbsoluteFill>
      ) : null}
      {['F', 'I', 'N'].map((l, i) => {
        const t = tf - 4 + i * 4;
        if (f < t) return null;
        const p = lerp(f, t, t + 12, 0, 1, ease.back);
        const q = lerp(f, tp - 4, tp + 10, 0, 1, ease.in);
        if (q >= 1) return null;
        const x = W / 2 + (i - 1) * 215 + q * (i - 1) * 900;
        const y = 470 - (1 - p) * 700 - q * 900;
        return (
          <div
            key={l}
            style={{
              position: 'absolute',
              left: x - 150,
              top: y - 190,
              width: 300,
              textAlign: 'center',
              fontFamily: F.title,
              fontSize: 330,
              color: '#FFFFFF',
              textShadow: outline('#5B6CFF', 14, 12),
              transform: `rotate(${q * (i - 1 || 0.6) * 50}deg)`,
              paddingTop: 40,
            }}
          >
            {l}
          </div>
        );
      })}
      {f > tf + 8 && f < tp ? <Sparkles x={W / 2} y={470} r={560} n={12} c="#FFFFFF" start={tf + 8} seed="fin" /> : null}
      {f > tp - 2 ? <AbsoluteFill style={{background: '#FFFFFF', opacity: lerp(f, tp - 2, tp + 10, 0.85, 0)}} /> : null}
      <KText text="À vous de jouer !" x={W / 2} y={200} at={tp + 2} size={150} color={C.sun} stroke={NAVY} stagger={4} />
      {(['A', 'B', 'C'] as const).map((l, i) => {
        const t = tv + i * 5;
        if (f < t) return null;
        const k = lerp(f, t, t + 12, 0, 1, ease.back);
        return (
          <div key={l} style={{position: 'absolute', left: W / 2 + (i - 1) * 290 - 85, top: 345 + Math.sin(f * 0.12 + i) * 8, transform: `scale(${k}) rotate(${(1 - k) * 120}deg)`}}>
            <LetterBadge letter={l} size={170} />
          </div>
        );
      })}
      <Camera drift={0.5}>
        <Layer>
          {crew.map((id, i) => {
            const t = tp + 4 + i * 2;
            if (f < t) return null;
            const ky = lerp(f, t, t + 16, 1620, 1185, ease.out);
            const jump = f > tj ? -Math.abs(Math.sin((f - tj) * 0.18 + i)) * 50 : 0;
            return (
              <Character
                key={id}
                id={id}
                x={W / 2 + (i - 2) * 315}
                y={ky}
                s={0.9}
                face={i < 2 ? 1 : i > 2 ? -1 : 1}
                turn={id === 'leo' ? 0 : undefined}
                expr={f > tj ? 'laugh' : 'happy'}
                pose={f > tj ? 'cheer' : i % 2 ? 'wave' : 'thumbs'}
                bob={jump}
                seed={i * 3}
              />
            );
          })}
        </Layer>
      </Camera>
      {f > tj - 2 ? <Confetti start={tj - 2} n={140} seed="finale" /> : null}
    </AbsoluteFill>
  );
};

/* =====================================================================
 * Définition
 * =================================================================== */
export const EPILOGUE_DEF: VideoDef = {
  id: 'epilogue',
  opts: {lead: 3.8, tail: 4.4, extra: {s6: 1.2}},
  shots: (tl) => {
    const {S} = at(tl);
    return [
      {from: 0, render: () => <TitleCard />, name: 'Titre'},
      {from: S('s1', -6), render: () => <E1Return />, enter: {type: 'circle', color: '#FFD45C'}},
      {from: S('s2', -6), render: () => <E2Album />, enter: {type: 'wipe', color: '#F6A65B'}},
      {from: S('s3', -6), render: () => <E3Hero />, enter: {type: 'zoom'}},
      {from: S('s4', -6), render: () => <E45Powers />, enter: {type: 'circle', color: '#6B5CFF'}},
      {from: S('s6', -6), render: () => <E6Together />, enter: {type: 'fade', d: 18}},
      {from: S('s7', -6), render: () => <E7End />, enter: {type: 'push', dir: 'up'}},
    ];
  },
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'theme', from: 0, to: S('s2', 10), vol: 0.7, fadeIn: 6, fadeOut: 30},
      {track: 'calm', from: S('s2', -20), to: S('s3', 0), vol: 0.75, fadeIn: 30, fadeOut: 20},
      {track: 'triumph', from: S('s3', -16), to: S('s6', 0), vol: 0.8, fadeIn: 10, fadeOut: 30},
      {track: 'calm', from: S('s6', -20), to: S('s7', -6), vol: 0.7, fadeIn: 30, fadeOut: 20, offset: 20},
      {track: 'theme', from: S('s7', -14), to: tl.duration, vol: 0.85, fadeIn: 10, fadeOut: 40},
    ];
  },
  sfx: (tl) => {
    const {S, Wd} = at(tl);
    const pw = POWERS.map((id, i) => ({sfx: 'coin' as const, at: Wd('s4', CUE[id]) - 1, vol: 0.5, rate: 1 + i * 0.06}));
    return [
      {sfx: 'magic', at: 4, vol: 0.5},
      {sfx: 'sparkle', at: 16, vol: 0.4},
      {sfx: 'whoosh', at: S('s1', -12), vol: 0.4},
      {sfx: 'pop', at: Wd('s1', 'retrouvent') - 2, vol: 0.5},
      {sfx: 'bell', at: Wd('s1', 'collège'), vol: 0.35},
      {sfx: 'whoosh', at: S('s2', -12), vol: 0.4},
      {sfx: 'pop', at: Wd('s2', 'mois') - 4, vol: 0.45},
      {sfx: 'pop', at: Wd('s2', 'Léo') - 4, vol: 0.45, rate: 1.08},
      {sfx: 'pop', at: Wd('s2', 'beaucoup') - 4, vol: 0.45, rate: 1.16},
      {sfx: 'pop', at: Wd('s2', 'choses') - 4, vol: 0.45, rate: 1.24},
      {sfx: 'knock', at: Wd('s2', 'hésité'), vol: 0.5},
      {sfx: 'knock', at: Wd('s2', 'trompé'), vol: 0.5},
      {sfx: 'knock', at: Wd('s2', 'appris'), vol: 0.5},
      {sfx: 'sparkle', at: Wd('s2', 'appris') + 2, vol: 0.5},
      {sfx: 'riser', at: S('s3', -8), vol: 0.35},
      {sfx: 'magic', at: Wd('s3', 'super') - 3, vol: 0.6},
      {sfx: 'boom', at: Wd('s3', 'super') - 1, vol: 0.3},
      {sfx: 'whoosh', at: S('s4', -10), vol: 0.4},
      ...pw,
      {sfx: 'whoosh', at: Wd('s5', 'vous') - 8, vol: 0.45},
      {sfx: 'sparkle', at: Wd('s5', 'aussi'), vol: 0.45},
      {sfx: 'levelup', at: Wd('s5', 'grandissent') - 2, vol: 0.55},
      {sfx: 'whoosh-down', at: S('s6', -10), vol: 0.3},
      {sfx: 'blip', at: Wd('s6', 'question'), vol: 0.4},
      {sfx: 'pop', at: Wd('s6', 'seuls') - 4, vol: 0.45},
      {sfx: 'magic', at: Wd('s6', 'adulte') - 2, vol: 0.5},
      {sfx: 'ding', at: Wd('s6', 'peut'), vol: 0.5},
      {sfx: 'boom', at: Wd('s7', 'Fin') - 2, vol: 0.3},
      {sfx: 'whoosh', at: Wd('s7', 'plutôt') - 4, vol: 0.5},
      {sfx: 'pop', at: Wd('s7', 'vous'), vol: 0.5},
      {sfx: 'pop', at: Wd('s7', 'vous') + 5, vol: 0.5, rate: 1.1},
      {sfx: 'pop', at: Wd('s7', 'vous') + 10, vol: 0.5, rate: 1.2},
      {sfx: 'applause', at: Wd('s7', 'jouer'), vol: 0.45},
      {sfx: 'success', at: Wd('s7', 'jouer') + 2, vol: 0.55},
    ];
  },
  poster: (tl) => at(tl).Wd('s4', 'aide', 0, 14),
};
