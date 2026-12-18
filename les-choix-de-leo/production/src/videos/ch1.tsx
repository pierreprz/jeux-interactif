import React from 'react';
import {AbsoluteFill} from 'remotion';
import {VideoDef, at, useShot, lerp, scr, headTop, mouthY, CamPos, Mini} from './common';
import {Camera, CamKey, Layer} from '../kit/stage';
import {Character, CharacterProps, exprKeys, poseKeys} from '../kit/Character';
import {PartyOutside, PartyInside, CakeTable, PARTY_FLOOR, PARTYIN_FLOOR} from '../kit/sets-party';
import {Schoolyard, YARD_FLOOR} from '../kit/sets-school';
import {Burst} from '../kit/sets-fx';
import {ChapterTitle, SuiteTitle, ThemeIcon} from '../kit/titles';
import {Bubble, FactCard, MoralPanel, NameTag, QuestionOverlay, TimeTag} from '../kit/ui';
import {Confetti, Dizzy, Floaters, PulseVignette, Sparkles, Sweat, Tint, Vapor} from '../kit/fx';
import {Basketball, Candy, HeartIcon, Prop, Puff, Strawberry, Tumbler} from '../kit/props';
import {Balloon, Cloud, Glow} from '../kit/scenery';
import {CHAPTERS} from '../story/story';
import {C, F, H, W, alpha, ease} from '../theme';

const CH = CHAPTERS[0];
const PF = PARTY_FLOOR;
const PIF = PARTYIN_FLOOR;
/** Positions habituelles dans le jardin (repère de scène). */
const X = {leo: 1150, hugo: 1560, theo: 1800, yanis: 2030};
/** Hugo tend la puff (bras plus bas que « give »). */
const OFFER = {R: [50, 58] as [number, number], L: [9, 4] as [number, number]};
/** Tenir un objet à hauteur de poitrine. */
const HOLD = {R: [14, -92] as [number, number], L: [9, 4] as [number, number]};
const CHAP = `Chapitre 1 — ${CH.title}`;
/** Pieds d'un personnage assis sur le banc de la cour. */
const SIT_Y = YARD_FLOOR + 90;

type CP = Partial<CharacterProps>;

/** Le jardin de la fête, caméra + personnages. */
const Garden: React.FC<{keys: CamKey[]; shake?: number | ((f: number) => number); children: React.ReactNode; front?: React.ReactNode}> = ({keys, shake, children, front}) => (
  <Camera keys={keys} shake={shake}>
    <PartyOutside />
    <Layer>{children}</Layer>
    {front}
  </Camera>
);

/** Les trois grands, avec réglages individuels. */
const Teens: React.FC<{hugo?: CP | false; theo?: CP | false; yanis?: CP | false}> = ({hugo = {}, theo = {}, yanis = {}}) => {
  const {f} = useShot();
  return (
    <>
      {theo !== false ? <Character id="theo" x={X.theo} y={PF} face={-1} expr="smile" seed={3} {...theo} /> : null}
      {yanis !== false ? <Character id="yanis" x={X.yanis} y={PF} face={-1} expr="smile" bob={Math.sin(f * 0.05) * 2} seed={5} {...yanis} /> : null}
      {hugo !== false ? <Character id="hugo" x={X.hugo} y={PF} face={-1} expr="smirk" seed={7} {...hugo} /> : null}
    </>
  );
};

/** Bulle placée au-dessus de la tête d'un personnage pour une caméra donnée. */
const Say: React.FC<{seg: string; who: string; x: number; y?: number; s?: number; cam: CamPos; side?: 'left' | 'right' | 'center'; w?: number; dx?: number; style?: 'speech' | 'shout' | 'thought' | 'whisper'; size?: number; text?: string; from?: number; to?: number}> = ({
  seg,
  who,
  x,
  y = PF,
  s = 1,
  cam,
  side = 'right',
  w = 700,
  dx = 0,
  style,
  size = 48,
  text,
  from,
  to,
}) => {
  const [sx, sy] = scr(cam, x, headTop(who, y, s));
  return <Bubble seg={seg} x={sx + dx} y={Math.max(250, sy - 6)} side={side} w={w} style={style} size={size} lift={56} text={text} from={from} to={to} />;
};

/** Halo protecteur (le « bouclier ») derrière un personnage. */
const Aura: React.FC<{x: number; y: number; r: number; c: string; at: number}> = ({x, y, r, c, at: t}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 18, 0, 1, ease.back);
  const pulse = 1 + Math.sin((f - t) * 0.12) * 0.03;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <circle cx={x} cy={y} r={r * k * pulse} fill={alpha(c, 0.16)} />
      <circle cx={x} cy={y} r={r * k * pulse} fill="none" stroke={alpha(c, 0.75)} strokeWidth={10} />
      <circle cx={x} cy={y} r={r * k * pulse * 0.86} fill="none" stroke={alpha('#FFFFFF', 0.5)} strokeWidth={4} strokeDasharray="18 22" transform={`rotate(${f * 0.8} ${x} ${y})`} />
    </svg>
  );
};

/** Danseurs de la fête (intérieur). */
const Dancers: React.FC<{list: [string, number][]; s?: number; y?: number; speed?: number}> = ({list, s = 0.92, y = PIF, speed = 1}) => {
  const {f} = useShot();
  return (
    <>
      {list.map(([id, x], i) => {
        const beat = Math.floor((f * speed) / 15 + i) % 2;
        return (
          <Character
            key={id}
            id={id}
            x={x + Math.sin(f * 0.05 + i) * 10}
            y={y}
            s={s}
            face={i % 2 ? -1 : 1}
            expr={i % 3 === 0 ? 'laugh' : 'happy'}
            pose={beat ? 'dance1' : 'dance2'}
            bob={-Math.abs(Math.sin(f * 0.21 * speed + i)) * 16}
            seed={i * 5}
          />
        );
      })}
    </>
  );
};

/* =====================================================================
 * SITUATION
 * =================================================================== */
const ShotArrive: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const t0 = S('s1');
  const k1 = lerp(f, t0 - 20, t0 + 60, 1760, 1150, (t) => t);
  const k2 = lerp(f, t0 - 5, t0 + 75, 1960, 1290, (t) => t);
  const lx = lerp(f, Wd('s1', 'classe') - 40, Wd('s1', 'classe') + 50, 2300, 1560, (t) => t);
  const walking = (a: number, b: number) => (f > a && f < b ? f / 13 : undefined);
  return (
    <AbsoluteFill>
      <Garden keys={[[t0 - 20, {x: 1000, y: 520, z: 1.0}], [E('s1') + 10, {x: 1080, y: 590, z: 1.14}]]}>
        <Character id="jade" x={900} y={PF} s={0.95} expr="happy" pose={poseKeys(f, [[0, 'wave'], [t0 + 70, 'cheer'], [t0 + 95, 'wave']])} extras={['crown']} />
        <Character id="kid1" x={k1} y={PF} s={0.92} face={-1} walk={walking(t0 - 20, t0 + 58)} expr="happy" pose={f > t0 + 60 ? 'wave' : 'idle'} />
        <Character id="kid2" x={k2} y={PF} s={0.9} face={-1} walk={walking(t0 - 5, t0 + 73)} expr="smile" />
        <Character id="ines" x={lx + 150} y={PF} s={1} face={-1} walk={walking(Wd('s1', 'classe') - 40, Wd('s1', 'classe') + 48)} expr="happy" />
        <Character id="leo" x={lx} y={PF} s={1} face={-1} walk={walking(Wd('s1', 'classe') - 40, Wd('s1', 'classe') + 48)} expr="embarrassed" look={[-0.4, -0.2]} />
      </Garden>
      <TimeTag text="Samedi soir" at={t0 - 4} icon="moon" dur={100} />
      <NameTag name="Jade" sub="fête ses 12 ans" x={700} y={300} side="left" at={Wd('s1', 'Jade')} dur={80} color="#FF5C8A" />
    </AbsoluteFill>
  );
};

const ShotInside: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const cake = Wd('s2', 'gâteau');
  const mus = Wd('s2', 'musique');
  const bal = Wd('s2', 'ballons');
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s2') - 12, {x: 720, y: 560, z: 1.06}], [cake - 6, {x: 800, y: 560, z: 1.1}], [cake + 16, {x: 1330, y: 640, z: 1.32}], [E('s2') + 10, {x: 1370, y: 650, z: 1.38}]]}>
        <PartyInside />
        <Layer>
          <Dancers list={[['kid3', 180], ['jade', 430], ['kid1', 680], ['kid4', 930]]} />
          <CakeTable x={1400} y={PIF} />
          {[0, 1, 2, 3].map((i) => (
            <Balloon key={i} x={250 + i * 260} y={lerp(f, bal - 6 + i * 4, bal + 60 + i * 4, 1250, 380 - (i % 2) * 60, ease.out)} c={[C.A, C.sun, C.B, '#8E5CF7'][i]} s={1.1} seed={i} />
          ))}
          {f > cake - 4 ? <Sparkles x={1400} y={760} r={220} n={10} start={cake - 4} /> : null}
          {f > mus - 4 ? <Floaters x={560} y={520} kind="note" c="#FFFFFF" n={8} spread={700} s={1.3} seed="mus" /> : null}
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

const ShotLeoStress: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const st = Wd('s3', 'stressé');
  const hey = Wd('s3', 'Heureusement');
  const ix = lerp(f, hey - 8, hey + 22, -200, 190, ease.out);
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s3') - 10, {x: 600, y: 520, z: 1.3}], [E('s3') + 10, {x: 520, y: 540, z: 1.4}]]}>
        <PartyInside />
        <Layer depth={0.9}>
          <Dancers list={[['kid2', 900], ['jade', 1150], ['kid4', 1400]]} s={0.78} y={PIF - 50} />
        </Layer>
        <Layer>
          <Character
            id="leo"
            x={470}
            y={PIF + 30}
            s={1.05}
            face={f > Wd('s3', 'Inès') ? -1 : 1}
            expr={exprKeys(f, [[0, 'worried'], [st, 'scared'], [Wd('s3', 'Inès') + 4, 'happy']])}
            look={f < hey ? [Math.sin(f * 0.07) * 0.9, 0] : [-0.5, 0]}
            pose="hold"
            holdR={<Tumbler fill="#FF9F43" />}
          />
          {f > st && f < hey + 10 ? <Sweat x={560} y={470} s={1.1} /> : null}
          <Character id="ines" x={ix} y={PIF + 30} s={1.02} walk={f < hey + 20 ? f / 12 : undefined} expr="happy" pose={f > hey + 20 ? 'wave' : 'idle'} />
        </Layer>
      </Camera>
      <NameTag name="Inès" sub="sa meilleure amie" x={110} y={170} at={Wd('s3', 'Inès') + 2} dur={70} color="#2EC4B6" />
    </AbsoluteFill>
  );
};

const ShotTeens: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const out = Wd('s4', 'copains');
  const lx = lerp(f, out - 4, out + 40, 1060, 1190, (t) => t);
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s4') - 12, {x: 1640, y: 520, z: 1.0}], [E('s4') + 10, {x: 1690, y: 545, z: 1.08}]]}>
        <Character id="leo" x={lx} y={PF} s={1} face={1} walk={f > out - 4 && f < out + 38 ? f / 13 : undefined} expr="worried" opacity={lerp(f, out - 6, out, 0, 1)} />
        <Teens
          hugo={{face: 1, expr: exprKeys(f, [[0, 'laugh'], [S('s4') + 60, 'happy'], [S('s4') + 100, 'laugh']]), pose: 'belly', bob: -Math.abs(Math.sin(f * 0.3)) * 10}}
          theo={{expr: 'laugh', pose: 'clap', bob: -Math.abs(Math.sin(f * 0.3 + 1)) * 8}}
          yanis={{expr: exprKeys(f, [[0, 'happy'], [S('s4') + 40, 'laugh']]), pose: 'relaxed', bob: -Math.abs(Math.sin(f * 0.3 + 2)) * 8}}
        />
      </Garden>
      <NameTag name="Hugo" sub="le grand frère de Jade" x={780} y={170} side="left" at={Wd('s4', 'Hugo')} dur={64} color="#3A4FD8" />
      <NameTag name="Théo et Yanis" sub="ses copains de 3e" x={1480} y={190} at={Wd('s4', 'deux')} dur={70} color="#2A9D8F" />
    </AbsoluteFill>
  );
};

const ShotPuff: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const obj = Wd('s5', 'objet');
  const puff = Wd('s5', 'puff');
  const fr = Wd('s5', 'fraise');
  const bo = Wd('s5', 'bonbon');
  const passed = f > puff + 4;
  const cam: CamPos = {x: 1680, y: 470, z: 1.7};
  const mx = X.theo - 120;
  const my = PF - 470;
  const rise = (t: number) => lerp(f, t, t + 70, 0, 1, ease.out);
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s5') - 10, {...cam, z: 1.6}], [E('s5') + 10, {...cam, x: 1700, z: 1.8}]]}>
        <Teens
          yanis={false}
          hugo={{face: 1, expr: 'smirk', pose: passed ? 'relaxed' : 'give', holdR: passed ? undefined : <Puff glow={1.2} />, look: [0.6, 0.2]}}
          theo={{expr: exprKeys(f, [[0, 'smile'], [fr - 10, 'smirk']]), pose: passed ? HOLD : 'reach', holdR: passed ? <Puff glow={1.2} /> : undefined, look: passed ? [0, 0.8] : [-0.5, 0.3]}}
        />
        {f > fr - 16 ? <Vapor x={mx} y={my} start={fr - 16} c="#FFB3D9" s={0.45} /> : null}
        <Prop x={mx - 60 - rise(fr) * 80} y={my - 40 - rise(fr) * 260} s={1.3 + rise(fr) * 0.5} o={f > fr ? Math.min(1, (f - fr) / 8) * (1 - rise(fr) * 0.4) : 0}>
          <Strawberry s={1.4} />
        </Prop>
        <Prop x={mx + 70 + rise(bo) * 70} y={my - 30 - rise(bo) * 240} s={1.2 + rise(bo) * 0.5} r={rise(bo) * 30} o={f > bo ? Math.min(1, (f - bo) / 8) * (1 - rise(bo) * 0.4) : 0}>
          <Candy s={1.6} />
        </Prop>
        <Glow cx={1680} cy={600} r={240} color="#FF5CC8" o={f > obj ? 0.25 : 0} />
      </Garden>
      <FactCard at={puff + 8} dur={110} title="Une « puff » ?" text="Une cigarette électronique jetable, souvent remplie de nicotine." color={CH.color} x={70} y={700} w={640} />
    </AbsoluteFill>
  );
};

const ShotOffer: React.FC = () => {
  const {S, E, f} = useShot();
  const cam: CamPos = {x: 1420, y: 470, z: 1.2};
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s6') - 10, cam], [E('s6') + 10, {...cam, x: 1440, z: 1.26}]]}>
        <Character id="leo" x={X.leo} y={PF} face={1} expr={exprKeys(f, [[0, 'surprised'], [S('s6') + 40, 'worried']])} look={[0.6, -0.2]} />
        <Teens hugo={{expr: 'smirk', pose: OFFER, holdR: <Puff glow={1.2} />}} theo={{expr: 'smile', holdR: undefined}} yanis={{expr: 'happy', pose: 'hips'}} />
      </Garden>
      <Say seg="s6" who="hugo" x={X.hugo} cam={cam} side="left" w={760} dx={-20} />
    </AbsoluteFill>
  );
};

const ShotYanis: React.FC = () => {
  const {S, E} = useShot();
  const cam: CamPos = {x: 1880, y: 470, z: 1.32};
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s7') - 6, cam], [E('s7') + 10, {...cam, z: 1.38}]]}>
        <Teens hugo={{expr: 'smirk', pose: OFFER, holdR: <Puff glow={1.2} />}} theo={{expr: 'smile'}} yanis={{expr: 'smirk', pose: 'shrug', hands: {R: 'open', L: 'open'}}} />
      </Garden>
      <Say seg="s7" who="yanis" x={X.yanis} cam={cam} side="left" w={780} />
    </AbsoluteFill>
  );
};

/** Trois cases de BD : tout le monde regarde Léo. */
const ShotStares: React.FC = () => {
  const {S, f} = useShot();
  const t0 = S('s8') - 4;
  const faces: [string, number, React.ComponentProps<typeof Character>['expr']][] = [
    ['hugo', X.hugo, 'smirk'],
    ['yanis', X.yanis, 'mocking'],
    ['theo', X.theo, 'neutral'],
  ];
  return (
    <AbsoluteFill>
      <Burst c1="#3A1460" c2="#12061F" speed={0.15} />
      {faces.map(([id, x, ex], i) => {
        const k = lerp(f, t0 + i * 5, t0 + i * 5 + 12, 0, 1, ease.back);
        return (
          <div key={id} style={{position: 'absolute', left: 90 + i * 590, top: 110, transform: `scale(${k}) rotate(${(i - 1) * 2.5}deg)`, border: '12px solid #FFFFFF', borderRadius: 26, boxShadow: '0 20px 50px rgba(0,0,0,0.5)', background: '#fff'}}>
            <Mini w={540} h={820} focus={[1490 + i * 40, PF - 640]} zoom={2.4} radius={14}>
              <PartyOutside />
              <Layer>
                <Character id={id} x={1500 + i * 40} y={PF} face={-1} turn={0.05} expr={ex} look={[-0.9, 0.05]} />
              </Layer>
            </Mini>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const ShotHeart: React.FC = () => {
  const {Wd, E, f} = useShot();
  const t0 = Wd('s8', 'Son');
  const cam: CamPos = {x: 1190, y: 540, z: 2.05};
  return (
    <AbsoluteFill>
      <Garden keys={[[t0 - 6, cam], [E('s8') + 10, {...cam, z: 2.35}]]} shake={2}>
        <Character id="leo" x={X.leo} y={PF} face={1} turn={0.1} expr="scared" breathe={2.2} look={[0.2, 0]} />
      </Garden>
      <PulseVignette bpm={140} c="#FF2E4D" amt={lerp(f, t0, t0 + 20, 0, 1)} />
      <div style={{position: 'absolute', left: 1430, top: 560, transform: `scale(${lerp(f, t0, t0 + 12, 0, 1, ease.back)})`}}>
        <svg width={1} height={1} style={{overflow: 'visible'}}>
          <HeartIcon s={3.2} bpm={140} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const ShotDilemma: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const m = Wd('s9', 'mais');
  return (
    <AbsoluteFill>
      <Burst c1="#4A1A6B" c2="#1A0A2E" speed={0.12} cx={W / 2} cy={H * 0.62} />
      <Camera keys={[[S('s9') - 8, {z: 1.0, r: -1.5}], [m, {z: 1.04, r: 1.5}], [E('s9') + 10, {z: 1.1, r: -1}]]}>
        <Layer>
          <Glow cx={W / 2} cy={760} r={520} color={CH.color} o={0.35} />
          <Character id="leo" x={W / 2} y={1240} s={1.5} face={f > m ? -1 : 1} turn={0.1} expr={exprKeys(f, [[0, 'worried'], [m, 'embarrassed']])} look={f > m ? [0.7, -0.4] : [-0.7, -0.4]} pose={{R: [20, -96], L: [20, -96]}} />
        </Layer>
      </Camera>
      <Bubble seg="s9" x={720} y={300} side="left" w={560} style="thought" size={50} text="J'ai pas envie…" from={S('s9') - 2} to={E('s9') + 20} />
      <Bubble seg="s9" x={1200} y={300} side="right" w={640} style="thought" size={50} text="Mais je veux pas passer pour un bébé !" from={m - 2} to={E('s9') + 20} />
    </AbsoluteFill>
  );
};

const ShotQuestion: React.FC = () => {
  const {S} = useShot();
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s10') - 12, {x: 1600, y: 520, z: 1.0}], [S('s10') + 120, {x: 1560, y: 540, z: 1.08}]]}>
        <Character id="leo" x={X.leo} y={PF} face={1} expr="worried" look={[0.5, 0]} />
        <Teens hugo={{expr: 'smirk', pose: OFFER, holdR: <Puff glow={1.2} />}} theo={{expr: 'neutral'}} yanis={{expr: 'smirk', pose: 'crossed'}} />
      </Garden>
    </AbsoluteFill>
  );
};

export const CH1_SITUATION: VideoDef = {
  id: 'ch1-situation',
  opts: {lead: 5.2, tail: 3.2, extra: {s9: 0.2}},
  shots: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {from: 0, render: () => <ChapterTitle num={1} title={CH.title} theme={CH.theme} color={CH.color} dark={CH.colorDark} icon={<ThemeIcon kind="puff" />} />},
      {from: S('s1', -8), render: () => <ShotArrive />, enter: {type: 'circle', color: CH.color}},
      {from: S('s2', -6), render: () => <ShotInside />, enter: {type: 'whip', dir: 'left'}},
      {from: S('s3', -6), render: () => <ShotLeoStress />, enter: {type: 'push', dir: 'left'}},
      {from: S('s4', -6), render: () => <ShotTeens />, enter: {type: 'wipe', color: '#2A1B5A'}},
      {from: S('s5', -4), render: () => <ShotPuff />, enter: {type: 'zoom'}},
      {from: S('s6', -6), render: () => <ShotOffer />, enter: {type: 'whip', dir: 'right'}},
      {from: S('s7', -4), render: () => <ShotYanis />, enter: {type: 'cut'}},
      {from: S('s8', -4), render: () => <ShotStares />, enter: {type: 'flash'}},
      {from: Wd('s8', 'Son', 0, -4), render: () => <ShotHeart />, enter: {type: 'zoom'}},
      {from: S('s9', -6), render: () => <ShotDilemma />, enter: {type: 'iris', x: W / 2, y: H / 2}},
      {from: S('s10', -10), render: () => <ShotQuestion />, enter: {type: 'fade'}},
    ];
  },
  overlay: (tl) => <QuestionOverlay at={at(tl).S('s10', -2)} color={CH.color} />,
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'party', from: 0, to: S('s5', 20), vol: 0.9, fadeIn: 10, fadeOut: 45},
      {track: 'tension', from: S('s5', -25), to: tl.duration, vol: 0.95, fadeIn: 40, fadeOut: 30},
    ];
  },
  sfx: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {sfx: 'magic', at: 6, vol: 0.45},
      {sfx: 'whoosh', at: S('s1', -16), vol: 0.4},
      {sfx: 'pop', at: Wd('s1', 'Jade'), vol: 0.45},
      {sfx: 'whoosh', at: S('s2', -12), vol: 0.4},
      {sfx: 'sparkle', at: Wd('s2', 'gâteau') - 4, vol: 0.5},
      {sfx: 'pop', at: Wd('s3', 'Inès') + 2, vol: 0.45},
      {sfx: 'whoosh-down', at: S('s4', -12), vol: 0.35},
      {sfx: 'pop', at: Wd('s4', 'Hugo'), vol: 0.4},
      {sfx: 'blip', at: Wd('s5', 'puff') + 8, vol: 0.5},
      {sfx: 'whoosh', at: S('s6', -10), vol: 0.35},
      {sfx: 'boom', at: S('s8', -4), vol: 0.45},
      {sfx: 'heartbeat', at: Wd('s8', 'Son') - 2, vol: 0.85},
      {sfx: 'riser', at: S('s9', -6), vol: 0.35},
      {sfx: 'stinger', at: S('s10', -2), vol: 0.6},
    ];
  },
  poster: (tl) => at(tl).S('s6', 30),
};

/* =====================================================================
 * SUITE A — « Juste une fois… »
 * =================================================================== */
const A1: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const take = Wd('s1', 'prend');
  const cam: CamPos = {x: 1380, y: 470, z: 1.24};
  const has = f > take + 6;
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s1') - 10, cam], [E('s1') + 10, {...cam, x: 1330, z: 1.32}]]}>
        <Character id="leo" x={X.leo} y={PF} face={1} expr={exprKeys(f, [[0, 'worried'], [take + 8, 'embarrassed']])} pose={has ? HOLD : poseKeys(f, [[0, 'idle'], [take - 6, 'reach']])} holdR={has ? <Puff glow={1.2} /> : undefined} look={has ? [0.2, 0.6] : [0.6, 0]} />
        <Teens hugo={{expr: 'happy', pose: has ? 'relaxed' : OFFER, holdR: has ? undefined : <Puff glow={1.2} />}} theo={{expr: 'smile'}} yanis={{expr: 'happy', pose: 'hips'}} />
      </Garden>
      <Bubble seg="s1" x={700} y={420} side="left" w={520} style="thought" size={52} text="Juste une fois…" from={Wd('s1', 'Juste') - 4} to={E('s1') + 16} />
    </AbsoluteFill>
  );
};

const A2: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const asp = Wd('s2', 'aspire');
  const cough = Wd('s2', 'tousser');
  const thr = Wd('s2', 'gorge');
  const dz = Wd('s2', 'tête');
  const cam: CamPos = {x: 1200, y: 540, z: 2.0};
  const sway = f > dz ? Math.sin((f - dz) * 0.12) * 4 : 0;
  return (
    <AbsoluteFill>
      <Garden
        keys={[[S('s2') - 10, cam], [cough, {...cam, z: 2.15}], [dz, {...cam, z: 2.2, r: 0}], [E('s2') + 10, {...cam, z: 2.3, r: 0}]]}
        shake={(fr) => (fr > cough && fr < cough + 50 ? 9 : 0)}
      >
        <div style={{position: 'absolute', inset: 0, transform: `rotate(${sway}deg)`, transformOrigin: '1200px 520px'}}>
          <Character
            id="leo"
            x={X.leo}
            y={PF}
            face={1}
            turn={0.15}
            expr={exprKeys(f, [[0, 'embarrassed'], [asp, {...{browY: -0.2, browA: -0.3, eyeOpen: 0.15, eyeSmile: 0, mouthCurve: 0, mouthOpen: 0.1, mouthW: 0.4, teeth: 0, blush: 0.3, bags: 0, skew: 0}}], [cough, 'grimace'], [dz, 'dizzy']])}
            pose={f < cough ? {R: [34, -150], L: [9, 4]} : {R: [26, -128], L: [20, -70]}}
            hands={{R: f < cough ? 'open' : 'fist'}}
            holdR={f < cough ? <Puff glow={1.2} /> : undefined}
            skinTint="#5DBB63"
            skinTintAmt={lerp(f, cough, dz + 20, 0, 0.42)}
            bob={f > cough && f < cough + 40 ? Math.sin(f * 1.3) * 6 : 0}
          />
          {f > cough - 2 ? <Vapor x={1260} y={mouthY('leo', PF)} start={cough - 2} c="#E9D7F5" s={0.9} /> : null}
          {f > thr ? <Glow cx={1205} cy={PF - 340} r={70} color="#FF3B3B" o={0.5 + Math.sin(f * 0.3) * 0.2} /> : null}
          {f > dz ? <Dizzy x={1200} y={PF - 590} s={1.1} /> : null}
        </div>
      </Garden>
    </AbsoluteFill>
  );
};

const A34: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const fond = Wd('s4', 'fond');
  const cam: CamPos = {x: 1650, y: 470, z: 1.18};
  const sad = lerp(f, fond - 4, fond + 24, 0, 1);
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s3') - 10, cam], [fond - 4, {...cam, x: 1620, z: 1.22}], [fond + 30, {x: 1220, y: 560, z: 1.9}], [E('s4') + 20, {x: 1220, y: 560, z: 2.0}]]}>
        <Character
          id="leo"
          x={X.leo}
          y={PF}
          face={1}
          expr={exprKeys(f, [[0, 'sick'], [S('s4'), 'grimace'], [S('s4') + 20, {browY: -0.3, browA: -0.4, eyeOpen: 0.5, eyeSmile: 0.6, mouthCurve: 0.6, mouthOpen: 0.5, mouthW: 1, teeth: 0.6, blush: 0.2, bags: 0, skew: 0.3}], [fond, 'sad']])}
          skinTint="#5DBB63"
          skinTintAmt={lerp(f, S('s3'), fond + 30, 0.42, 0.1)}
          pose={f > fond ? 'idle' : 'belly'}
        />
        <Teens
          hugo={{expr: 'laugh', pose: 'belly', bob: -Math.abs(Math.sin(f * 0.3)) * 10, opacity: 1 - sad * 0.75}}
          theo={{expr: 'laugh', pose: 'clap', bob: -Math.abs(Math.sin(f * 0.3 + 1)) * 8, opacity: 1 - sad * 0.75}}
          yanis={{expr: exprKeys(f, [[0, 'mocking'], [E('s3'), 'laugh']]), pose: f < E('s3') ? 'point' : 'belly', hands: {R: 'point'}, bob: f > E('s3') ? -Math.abs(Math.sin(f * 0.3 + 2)) * 8 : 0, opacity: 1 - sad * 0.75}}
        />
        {sad > 0 ? (
          <div style={{opacity: sad}}>
            <svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>
              <Cloud x={1200} y={PF - 660 + Math.sin(f * 0.08) * 6} s={0.9} c="#7C8496" />
              {[0, 1, 2, 3, 4].map((i) => {
                const t = ((f * 1.2 + i * 9) % 40) / 40;
                return <line key={i} x1={1140 + i * 30} y1={PF - 630 + t * 120} x2={1136 + i * 30} y2={PF - 610 + t * 120} stroke="#9FC3FF" strokeWidth={5} strokeLinecap="round" opacity={1 - t} />;
              })}
            </svg>
          </div>
        ) : null}
      </Garden>
      <Tint c="#1B2470" o={sad * 0.45} />
      <Say seg="s3" who="yanis" x={X.yanis} cam={cam} side="left" w={800} />
    </AbsoluteFill>
  );
};

/** Le banc de la cour (lendemain). */
const Bench: React.FC<{cam: CamPos; keys?: CamKey[]; leo?: CP; ines?: CP; children?: React.ReactNode}> = ({cam, keys, leo = {}, ines = {}, children}) => (
  <Camera keys={keys ?? [[0, cam]]}>
    <Schoolyard kids />
    <Layer>
      <Character id="leo" x={260} y={SIT_Y} s={1} face={1} sit expr="sad" {...leo} />
      <Character id="ines" x={430} y={SIT_Y} s={1} face={-1} sit expr="caring" {...ines} />
      {children}
    </Layer>
  </Camera>
);

const A5to7: React.FC = () => {
  const {S, E, f} = useShot();
  const cam: CamPos = {x: 350, y: 500, z: 1.5};
  const cam2: CamPos = {x: 345, y: 480, z: 1.72};
  const c = f < S('s6') - 4 ? cam : cam2;
  return (
    <AbsoluteFill>
      <Bench
        cam={cam}
        keys={[[S('s5') - 10, cam], [S('s6') - 4, cam2], [E('s7') + 20, {...cam2, z: 1.8}]]}
        leo={{expr: exprKeys(f, [[0, 'sad'], [S('s7') + 70, 'smile']]), look: f > S('s7') ? [0.6, 0] : [0.2, 0.4]}}
        ines={{expr: exprKeys(f, [[0, 'neutral'], [S('s6'), 'caring'], [S('s7') + 30, 'smile']]), pose: f > S('s7') + 20 ? 'reach' : 'sitIdle'}}
      >
        {f > S('s7') + 40 ? <Floaters x={345} y={400} kind="heart" c="#FF5C8A" n={6} spread={260} /> : null}
      </Bench>
      <TimeTag text="Le lendemain" at={S('s5') - 4} icon="sun" dur={80} />
      <Say seg="s6" who="leo" x={260} y={SIT_Y - 72} cam={c} side="left" w={640} dx={-10} />
      <Say seg="s7" who="ines" x={430} y={SIT_Y - 72} cam={c} side="right" w={700} dx={10} />
    </AbsoluteFill>
  );
};

const A8: React.FC = () => {
  const {S, E, f} = useShot();
  const cam: CamPos = {x: 345, y: 540, z: 1.3};
  return (
    <AbsoluteFill>
      <Bench cam={cam} keys={[[S('s8') - 10, cam], [E('s8') + 20, {...cam, z: 1.2}]]} leo={{expr: 'smile', look: [0.5, 0]}} ines={{expr: 'happy'}}>
        <Sparkles x={345} y={420} r={300} n={8} start={S('s8')} />
      </Bench>
      <Tint c="#000000" o={lerp(f, S('s8'), S('s8') + 20, 0, 0.25)} mode="multiply" />
      <MoralPanel at={S('s8') + 6} lines={['Faire comme les autres ne rend pas plus grand.', 'En parler à quelqu’un, ça fait du bien.']} skill="pression" y={H * 0.72} />
    </AbsoluteFill>
  );
};

const suiteTitle = (key: 'A' | 'B' | 'C') => {
  const ch = CH.choices.find((c) => c.key === key)!;
  return {from: 0, render: () => <SuiteTitle letter={key} title={ch.title} chapter={CHAP} color={CH.color} />};
};

export const CH1_A: VideoDef = {
  id: 'ch1-a',
  opts: {lead: 3.8, tail: 2.6},
  shots: (tl) => {
    const {S} = at(tl);
    return [
      suiteTitle('A'),
      {from: S('s1', -8), render: () => <A1 />, enter: {type: 'circle', color: C.A}},
      {from: S('s2', -6), render: () => <A2 />, enter: {type: 'zoom'}},
      {from: S('s3', -6), render: () => <A34 />, enter: {type: 'whip', dir: 'right'}},
      {from: S('s5', -8), render: () => <A5to7 />, enter: {type: 'wipe', color: C.sun}},
      {from: S('s8', -6), render: () => <A8 />, enter: {type: 'fade'}},
    ];
  },
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'tension', from: 0, to: S('s4', 30), vol: 0.85, fadeIn: 10, fadeOut: 40},
      {track: 'regret', from: S('s4', -10), to: S('s7', 40), vol: 0.9, fadeIn: 30, fadeOut: 40},
      {track: 'calm', from: S('s7', 0), to: tl.duration, vol: 0.9, fadeIn: 40, fadeOut: 40},
    ];
  },
  sfx: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {sfx: 'whoosh', at: 4, vol: 0.4},
      {sfx: 'pop', at: Wd('s1', 'Juste') - 4, vol: 0.4},
      {sfx: 'cough', at: Wd('s2', 'tousser') - 4, vol: 0.9},
      {sfx: 'cough', at: Wd('s2', 'tousser') + 18, vol: 0.8, rate: 1.08},
      {sfx: 'cough', at: Wd('s2', 'gorge') - 2, vol: 0.6, rate: 0.95},
      {sfx: 'whoosh-down', at: Wd('s2', 'tête'), vol: 0.4},
      {sfx: 'whoosh-down', at: Wd('s4', 'fond') - 4, vol: 0.35},
      {sfx: 'whoosh', at: S('s5', -12), vol: 0.35},
      {sfx: 'sparkle', at: S('s7', 40), vol: 0.35},
      {sfx: 'success', at: S('s8', 6), vol: 0.45},
    ];
  },
  poster: (tl) => at(tl).Wd('s2', 'tête', 0, 10),
};

/* =====================================================================
 * SUITE B — « Non merci. »
 * =================================================================== */
const B1: React.FC = () => {
  const {S, E, f} = useShot();
  const cam: CamPos = {x: 1200, y: 540, z: 2.05};
  const t0 = S('s1');
  const ring = (i: number) => ((f - t0 + i * 14) % 42) / 42;
  return (
    <AbsoluteFill>
      <Garden keys={[[t0 - 8, cam], [E('s1') + 8, {...cam, z: 2.3}]]}>
        <svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={1200} cy={PF - 420} r={120 + ring(i) * 260} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={(1 - ring(i)) * 0.5} />
          ))}
        </svg>
        <Character id="leo" x={X.leo} y={PF} face={1} turn={0.2} expr={exprKeys(f, [[0, 'worried'], [t0 + 20, {browY: -0.3, browA: 0, eyeOpen: 0.1, eyeSmile: 0, mouthCurve: 0.1, mouthOpen: 0, mouthW: 0.5, teeth: 0, blush: 0.3, bags: 0, skew: 0}], [E('s1') - 4, 'determined']])} breathe={4} />
      </Garden>
    </AbsoluteFill>
  );
};

const B2: React.FC = () => {
  const {S, E, f} = useShot();
  const cam: CamPos = {x: 1380, y: 470, z: 1.24};
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s2') - 8, cam], [E('s2') + 8, {...cam, z: 1.28}]]}>
        <Character id="leo" x={X.leo} y={PF} face={1} expr="determined" pose={poseKeys(f, [[0, 'idle'], [S('s2') - 4, 'stop']])} hands={{R: 'palm'}} />
        <Teens hugo={{expr: 'surprised', pose: OFFER, holdR: <Puff glow={1.2} />}} theo={{expr: 'neutral'}} yanis={{expr: 'surprised'}} />
      </Garden>
      <Say seg="s2" who="leo" x={X.leo} cam={cam} side="left" w={600} dx={-30} />
    </AbsoluteFill>
  );
};

const B3: React.FC = () => {
  const {S, E, f} = useShot();
  const cam: CamPos = {x: 1640, y: 470, z: 1.2};
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s3') - 8, cam], [E('s3') + 8, {...cam, z: 1.26}]]}>
        <Character id="leo" x={X.leo} y={PF} face={1} expr="embarrassed" />
        <Teens
          hugo={{expr: 'mocking', pose: 'point', hands: {R: 'point'}, holdL: undefined}}
          theo={{expr: 'smile'}}
          yanis={{expr: 'laugh', pose: 'belly', bob: -Math.abs(Math.sin(f * 0.3)) * 10}}
        />
      </Garden>
      <Say seg="s3" who="hugo" x={X.hugo} cam={cam} side="right" w={680} style="shout" dx={30} />
    </AbsoluteFill>
  );
};

const B45: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const joues = Wd('s4', 'joues');
  const tient = Wd('s4', 'tient');
  const close: CamPos = {x: 1200, y: 540, z: 2.0};
  const two: CamPos = {x: 1380, y: 470, z: 1.24};
  const s5 = S('s5');
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s4') - 8, close], [s5 - 14, {...close, z: 2.2}], [s5 + 6, two], [E('s5') + 10, {...two, z: 1.3}]]}>
        <Aura x={X.leo} y={PF - 360} r={330} c="#5B6CFF" at={tient} />
        <Character
          id="leo"
          x={X.leo}
          y={PF}
          face={1}
          expr={exprKeys(f, [[0, 'embarrassed'], [tient, 'determined'], [s5, {browY: 0, browA: 0.3, eyeOpen: 0.9, eyeSmile: 0.2, mouthCurve: 0.5, mouthOpen: 0, mouthW: 0.8, teeth: 0, blush: 0.4, bags: 0, skew: 0}]])}
          blush={lerp(f, joues - 4, joues + 18, 0.3, 1.4) - lerp(f, tient, tient + 30, 0, 0.8)}
          pose={f > s5 - 10 ? 'crossed' : 'idle'}
        />
        <Teens hugo={{expr: 'annoyed', pose: OFFER, holdR: <Puff glow={1.2} />}} theo={{expr: 'thinking'}} yanis={{expr: 'smirk', pose: 'crossed'}} />
      </Garden>
      {f > S('s5') - 8 ? <Say seg="s5" who="leo" x={X.leo} cam={two} side="left" w={620} dx={-30} /> : null}
    </AbsoluteFill>
  );
};

const B67: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const sur = Wd('s6', 'surprise');
  const low = Wd('s6', 'baisse');
  const wide: CamPos = {x: 1620, y: 500, z: 1.06};
  const cam7: CamPos = {x: 1620, y: 420, z: 1.22};
  const c = f < S('s7') - 6 ? wide : cam7;
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s6') - 8, wide], [S('s7') - 10, {...wide, z: 1.1}], [S('s7') + 6, cam7], [E('s7') + 10, {...cam7, z: 1.4}]]}>
        <Character id="leo" x={X.leo} y={PF} face={1} expr={exprKeys(f, [[0, 'determined'], [sur, 'surprised'], [S('s7') + 60, 'caring']])} pose={f > sur ? 'idle' : 'crossed'} look={[0.8, 0]} />
        <Teens
          hugo={{expr: exprKeys(f, [[0, 'annoyed'], [sur, 'surprised']]), face: f > sur ? 1 : -1, pose: 'relaxed', holdR: undefined, look: [0.7, 0]}}
          yanis={{expr: exprKeys(f, [[0, 'smirk'], [sur + 4, 'surprised']]), look: [-0.8, 0]}}
          theo={{
            expr: exprKeys(f, [[0, 'thinking'], [low, 'sad'], [S('s7') + 40, 'caring']]),
            pose: poseKeys(f, [[0, HOLD], [low, 'idle']], 14),
            holdR: <Puff glow={0.8} />,
            look: [-0.5, f > low ? 0.4 : 0],
          }}
        />
      </Garden>
      {f > S('s7') - 6 ? <Say seg="s7" who="theo" x={X.theo} cam={c} side="center" w={1180} dx={-60} size={44} /> : null}
    </AbsoluteFill>
  );
};

const B89: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const tape = Wd('s8', 'tape');
  const cam: CamPos = {x: 1150, y: 500, z: 1.3};
  const ix = lerp(f, S('s8') - 6, tape - 6, 820, 1010, ease.out);
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s8') - 10, cam], [E('s9') + 10, {...cam, z: 1.36}]]}>
        <Character id="ines" x={ix} y={PF} face={1} walk={f < tape - 6 ? f / 11 : undefined} expr={exprKeys(f, [[0, 'happy'], [tape, 'laugh']])} pose={poseKeys(f, [[0, 'idle'], [tape - 8, 'highfive'], [tape + 26, 'idle'], [S('s9') + 2, 'point']])} hands={{R: f > S('s9') ? 'point' : 'palm'}} />
        <Character id="leo" x={X.leo} y={PF} face={-1} expr={exprKeys(f, [[0, 'smile'], [tape, 'laugh']])} pose={poseKeys(f, [[0, 'idle'], [tape - 8, 'highfive'], [tape + 26, 'idle']])} hands={{R: 'palm'}} />
        {f > tape - 2 ? <Sparkles x={1105} y={PF - 700} r={130} n={9} start={tape - 2} /> : null}
        <Teens hugo={false} yanis={false} theo={{expr: 'smile', x: X.theo + 80}} />
      </Garden>
      <Say seg="s9" who="ines" x={1010} cam={cam} side="right" w={640} dx={20} />
    </AbsoluteFill>
  );
};

const PartyEnd: React.FC<{moral: {at: number; lines: string[]; skill: 'pression' | 'confiance' | 'communiquer'}; seg: string; extra?: React.ReactNode}> = ({moral, seg, extra}) => {
  const {S, E, f} = useShot();
  return (
    <AbsoluteFill>
      <Camera keys={[[S(seg) - 10, {x: 760, y: 560, z: 1.12}], [E(seg) + 30, {x: 820, y: 580, z: 1.0}]]}>
        <PartyInside />
        <Layer>
          <Dancers list={[['kid3', 150], ['jade', 380], ['leo', 640], ['ines', 880], ['kid1', 1120]]} />
          <CakeTable x={1560} y={PIF} candlesLit={false} />
          {extra}
        </Layer>
        <Floaters x={700} y={420} kind="note" c="#FFFFFF" n={8} spread={900} s={1.2} seed="end" />
      </Camera>
      <Tint c="#000000" o={lerp(f, moral.at - 10, moral.at + 10, 0, 0.3)} mode="multiply" />
      <MoralPanel at={moral.at} lines={moral.lines} skill={moral.skill} y={H * 0.7} />
      <Confetti start={moral.at - 6} n={60} seed="pe" dur={140} />
    </AbsoluteFill>
  );
};

export const CH1_B: VideoDef = {
  id: 'ch1-b',
  opts: {lead: 3.8, tail: 2.6},
  shots: (tl) => {
    const {S, Wd} = at(tl);
    return [
      suiteTitle('B'),
      {from: S('s1', -8), render: () => <B1 />, enter: {type: 'circle', color: C.B}},
      {from: S('s2', -4), render: () => <B2 />, enter: {type: 'cut'}},
      {from: S('s3', -4), render: () => <B3 />, enter: {type: 'whip', dir: 'right'}},
      {from: S('s4', -6), render: () => <B45 />, enter: {type: 'zoom'}},
      {from: S('s6', -6), render: () => <B67 />, enter: {type: 'flash', color: '#FFFFFF'}},
      {from: S('s8', -8), render: () => <B89 />, enter: {type: 'push', dir: 'left'}},
      {from: S('s10', -8), render: () => <PartyEnd seg="s10" moral={{at: Wd('s10', 'Pas', 0, -4), lines: ['Dire non, c’est possible.', 'Et on reste soi-même !'], skill: 'confiance'}} />, enter: {type: 'wipe', color: CH.color}},
    ];
  },
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'tension', from: 0, to: S('s6', 10), vol: 0.85, fadeIn: 10, fadeOut: 40},
      {track: 'calm', from: S('s6', -20), to: S('s9', 20), vol: 0.8, fadeIn: 30, fadeOut: 30},
      {track: 'party', from: S('s9', -10), to: tl.duration, vol: 0.9, fadeIn: 30, fadeOut: 40},
    ];
  },
  sfx: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {sfx: 'whoosh', at: 4, vol: 0.4},
      {sfx: 'wind', at: S('s1', -4), vol: 0.35},
      {sfx: 'boom', at: S('s3', -4), vol: 0.3},
      {sfx: 'magic', at: Wd('s4', 'tient') - 2, vol: 0.45},
      {sfx: 'ding', at: Wd('s6', 'surprise') - 2, vol: 0.5},
      {sfx: 'pop', at: Wd('s8', 'tape') - 2, vol: 0.6},
      {sfx: 'sparkle', at: Wd('s8', 'tape'), vol: 0.45},
      {sfx: 'success', at: Wd('s10', 'Pas') - 4, vol: 0.5},
    ];
  },
  poster: (tl) => at(tl).S('s5', 20),
};

/* =====================================================================
 * SUITE C — une blague, et hop !
 * =================================================================== */
const C12: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const close: CamPos = {x: 1200, y: 540, z: 1.9};
  const two: CamPos = {x: 1400, y: 470, z: 1.2};
  const shoot = Wd('s2', 'basket') - 10;
  const bt = lerp(f, shoot, shoot + 34, 0, 1, (t) => t);
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s1') - 8, close], [S('s2') - 12, {...close, z: 2.05}], [S('s2') + 4, two], [E('s2') + 10, {...two, z: 1.26}]]}>
        <Character
          id="leo"
          x={X.leo}
          y={PF}
          face={1}
          expr={exprKeys(f, [[0, 'neutral'], [Wd('s1', 'sourit') - 4, 'smirk'], [S('s2'), 'happy']])}
          pose={poseKeys(f, [[0, 'idle'], [S('s2') + 10, 'hips'], [shoot - 14, {R: [150, 170], L: [140, 160]}], [shoot + 10, 'cheer']])}
          holdR={f > S('s2') + 10 && f < shoot ? <Basketball r={34} rot={f * 4} /> : undefined}
        />
        {f >= shoot ? (
          <Prop x={1240 + bt * 900} y={PF - 700 - Math.sin(bt * Math.PI) * 380} s={1}>
            <Basketball r={40} rot={f * 12} />
          </Prop>
        ) : null}
        <Teens hugo={{expr: 'surprised', pose: OFFER, holdR: <Puff glow={1.2} />}} theo={{expr: 'smile'}} yanis={{expr: 'surprised'}} />
      </Garden>
      <Say seg="s2" who="leo" x={X.leo} cam={two} side="left" w={640} dx={-30} />
    </AbsoluteFill>
  );
};

const C34: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const meme = Wd('s3', 'Même');
  const wide: CamPos = {x: 1700, y: 480, z: 1.14};
  const onHugo: CamPos = {x: 1560, y: 450, z: 1.55};
  const c = f < meme ? wide : onHugo;
  const laugh = (k: number) => -Math.abs(Math.sin(f * 0.32 + k)) * 12;
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s3') - 8, wide], [meme - 4, {...wide, z: 1.18}], [meme + 14, onHugo], [E('s4') + 10, {...onHugo, z: 1.6}]]}>
        <Character id="leo" x={X.leo} y={PF} face={1} expr="happy" pose="hips" />
        <Teens
          hugo={{expr: f < S('s4') - 4 ? 'laugh' : 'happy', pose: f < S('s4') - 4 ? 'belly' : 'thumbs', hands: {R: 'thumb'}, bob: f < S('s4') - 4 ? laugh(0) : 0, holdR: undefined}}
          theo={{expr: 'laugh', pose: 'clap', bob: laugh(1)}}
          yanis={{expr: 'laugh', pose: 'belly', bob: laugh(2)}}
        />
      </Garden>
      {f > S('s4') - 8 ? <Say seg="s4" who="hugo" x={X.hugo} cam={c} side="right" w={560} dx={40} /> : null}
    </AbsoluteFill>
  );
};

const C56: React.FC = () => {
  const {S, E, f} = useShot();
  const cam: CamPos = {x: 1100, y: 500, z: 1.18};
  const lx = lerp(f, S('s5') + 6, S('s5') + 60, 1250, 1100, (t) => t);
  return (
    <AbsoluteFill>
      <Garden keys={[[S('s5') - 10, {...cam, x: 1250}], [S('s5') + 60, cam], [E('s6') + 10, {...cam, z: 1.24}]]}>
        <Character id="ines" x={950} y={PF} face={1} expr={exprKeys(f, [[0, 'smile'], [S('s6'), 'laugh']])} pose={poseKeys(f, [[0, 'hips'], [S('s6') - 4, 'cheer']])} />
        <Character id="leo" x={lx} y={PF} face={-1} walk={f > S('s5') + 6 && f < S('s5') + 58 ? f / 12 : undefined} expr="happy" pose={f > S('s6') ? 'dance1' : 'idle'} />
      </Garden>
      <Say seg="s6" who="ines" x={950} cam={cam} side="right" w={620} dx={10} />
    </AbsoluteFill>
  );
};

const C789: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const cam: CamPos = {x: 960, y: 470, z: 1.28};
  const hx = lerp(f, S('s7') + 10, S('s8') - 8, 1800, 1330, (t) => t);
  const dance = Wd('s9', 'danser');
  const beat = Math.floor(f / 15) % 2;
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s7') - 10, {...cam, x: 900, z: 1.12}], [S('s8') - 6, cam], [E('s9') + 10, {...cam, z: 1.34}]]}>
        <PartyInside />
        <Layer depth={0.92}>
          <Dancers list={[['kid3', 120], ['jade', 360]]} s={0.86} y={PIF - 30} />
        </Layer>
        <Layer>
          <Character id="ines" x={640} y={PIF} face={1} expr="laugh" pose={beat ? 'dance1' : 'dance2'} bob={-Math.abs(Math.sin(f * 0.21)) * 14} />
          <Character
            id="leo"
            x={860}
            y={PIF}
            face={f > S('s8') - 20 ? 1 : -1}
            expr={exprKeys(f, [[0, 'laugh'], [S('s8'), 'surprised'], [S('s9'), 'happy'], [dance, 'laugh']])}
            pose={f < S('s8') - 20 ? (beat ? 'dance2' : 'dance1') : f < dance ? 'stop' : beat ? 'dance1' : 'dance2'}
            hands={{R: 'palm'}}
            bob={f < S('s8') - 20 || f > dance ? -Math.abs(Math.sin(f * 0.21 + 1)) * 14 : 0}
          />
          <Character id="hugo" x={hx} y={PIF} face={-1} walk={f < S('s8') - 8 ? f / 13 : undefined} expr={exprKeys(f, [[0, 'smirk'], [E('s9') - 10, 'smile']])} pose={f > S('s8') - 8 ? {R: [36, 44], L: [9, 4]} : 'idle'} holdR={<Puff glow={1} />} />
        </Layer>
      </Camera>
      <TimeTag text="Un peu plus tard" at={S('s7') - 4} icon="clock" dur={70} />
      <Say seg="s8" who="hugo" x={1330} y={PIF} cam={cam} side="right" w={560} dx={20} />
      <Say seg="s9" who="leo" x={860} y={PIF} cam={cam} side="left" w={720} dx={-20} />
    </AbsoluteFill>
  );
};

const C10: React.FC = () => {
  const {S, Wd, f} = useShot();
  const shrug = S('s10') + 2;
  const hx = lerp(f, shrug + 40, shrug + 120, 1180, 1500, (t) => t);
  return (
    <PartyEnd
      seg="s10"
      moral={{at: Wd('s10', 'Léo', 0, -4), lines: ['Il y a plein de façons de dire non…', '…même avec humour !'], skill: 'communiquer'}}
      extra={<Character id="hugo" x={hx} y={PIF} face={f > shrug + 40 ? 1 : -1} walk={f > shrug + 40 && f < shrug + 118 ? f / 13 : undefined} expr="smile" pose={f < shrug + 40 ? 'shrug' : 'idle'} />}
    />
  );
};

export const CH1_C: VideoDef = {
  id: 'ch1-c',
  opts: {lead: 3.8, tail: 2.6},
  shots: (tl) => {
    const {S} = at(tl);
    return [
      suiteTitle('C'),
      {from: S('s1', -8), render: () => <C12 />, enter: {type: 'circle', color: C.C}},
      {from: S('s3', -6), render: () => <C34 />, enter: {type: 'whip', dir: 'right'}},
      {from: S('s5', -8), render: () => <C56 />, enter: {type: 'push', dir: 'right'}},
      {from: S('s7', -8), render: () => <C789 />, enter: {type: 'wipe', color: CH.color}},
      {from: S('s10', -8), render: () => <C10 />, enter: {type: 'fade'}},
    ];
  },
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'tension', from: 0, to: S('s3', 10), vol: 0.8, fadeIn: 10, fadeOut: 25},
      {track: 'party', from: S('s3', -10), to: tl.duration, vol: 0.9, fadeIn: 20, fadeOut: 40, offset: 6},
    ];
  },
  sfx: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {sfx: 'whoosh', at: 4, vol: 0.4},
      {sfx: 'whoosh', at: Wd('s2', 'basket') - 10, vol: 0.45},
      {sfx: 'applause', at: S('s3', 0), vol: 0.35},
      {sfx: 'pop', at: S('s4', -2), vol: 0.45},
      {sfx: 'whoosh', at: S('s7', -12), vol: 0.35},
      {sfx: 'success', at: Wd('s10', 'Léo') - 4, vol: 0.5},
    ];
  },
  poster: (tl) => at(tl).Wd('s2', 'basket', 0, 6),
};

export const CH1_DEFS = [CH1_SITUATION, CH1_A, CH1_B, CH1_C];

// évite l'avertissement « inutilisé » pour F (polices disponibles pour retouches rapides)
void F;
