import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {VideoDef, at, useShot, lerp, Say, CamPos} from './common';
import {Camera, Layer} from '../kit/stage';
import {Character, CharacterProps, exprKeys, poseKeys, Pose} from '../kit/Character';
import {Classroom, CLASS_FLOOR, Desk} from '../kit/sets-school';
import {BedroomLeo, BEDROOM_FLOOR, Salon, SALON_FLOOR} from '../kit/sets-home';
import {NeonWorld, SoftBg, Burst, SpotBg} from '../kit/sets-fx';
import {ChapterTitle, SuiteTitle, ThemeIcon} from '../kit/titles';
import {BigPhone, Checklist, KText, Meter, MoralPanel, NotifBanner, PowerBadge, QuestionOverlay, TimeTag, outline, FactCard} from '../kit/ui';
import {Confetti, Floaters, PulseVignette, Sparkles, SpeedLines, Sweat, Tint, Zzz, Glitch} from '../kit/fx';
import {Book, Brain, DigitalClock, HeartIcon, Magnifier, PhoneShape, Pizza, Prop, TestSheet, VoltCan, WallClock} from '../kit/props';
import {Glow} from '../kit/scenery';
import {CHAPTERS} from '../story/story';
import {C, F, H, W, alpha, ease} from '../theme';
import {GameCard, Flame, LeoInBed, PHONE_LOW, PlayBtn} from './ch2';

const CH = CHAPTERS[2];
const CHAP = `Chapitre 3 — ${CH.title}`;
type CP = Partial<CharacterProps>;

/* =====================================================================
 * Éléments communs
 * =================================================================== */

/** Léo assis à son bureau (vu de face). */
const DX = 600;
const DESK_Y = 820;
const SEAT = BEDROOM_FLOOR + 90;

/** Poses calculées pour un enfant assis. */
const P_DESK: Pose = {R: [56, -51], L: [56, -51]};
const P_HEAD: Pose = {R: [114, -158], L: [114, -158]};
const P_DRINK: Pose = {R: [129, -103], L: [56, -51]};
const P_PHONE_DESK: Pose = {R: [46, -94], L: [56, -51]};

/** Bureau vu de face, posé devant Léo assis. */
const StudyDesk: React.FC<{x?: number; y?: number; book?: 'open' | 'closed' | 'none'; phone?: number | false; can?: boolean; note?: boolean; lamp?: boolean}> = ({
  x = DX,
  y = DESK_Y,
  book = 'open',
  phone = 0,
  can,
  note,
  lamp = true,
}) => {
  const legH = BEDROOM_FLOOR - y + 30;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <g transform={`translate(${x} ${y})`}>
        {lamp ? (
          <g transform="translate(-330 -34)">
            <Glow cx={90} cy={-40} r={300} color="#FFC56B" o={0.35} />
            <ellipse cx={0} cy={0} rx={56} ry={13} fill="#3A3355" />
            <path d="M 0 -6 L 30 -150 L 120 -200" stroke="#3A3355" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 98 -236 L 176 -176 L 120 -138 Z" fill="#FFD166" />
            <circle cx={120} cy={-200} r={14} fill="#3A3355" />
          </g>
        ) : null}
        <path d="M -400 0 L 400 0 L 372 -36 L -372 -36 Z" fill="#D9A066" />
        <rect x={-412} y={0} width={824} height={34} rx={8} fill="#B97A45" />
        <rect x={-385} y={34} width={30} height={legH} fill="#8A5A2F" />
        <rect x={355} y={34} width={30} height={legH} fill="#8A5A2F" />
        <rect x={130} y={34} width={210} height={110} rx={8} fill="#A86B3A" />
        <rect x={205} y={82} width={60} height={11} rx={5} fill="#6B4226" />
        {book === 'open' ? (
          <g transform="translate(-40 -112) scale(1.05)">
            <Book open />
          </g>
        ) : book === 'closed' ? (
          <g transform="translate(-60 -18)">
            <Book c="#118AB2" title="MATHS" />
            {note ? (
              <g transform="translate(34 -96) rotate(8)">
                <rect x={-58} y={-30} width={116} height={64} fill="#FFE066" />
                <text x={0} y={-2} textAnchor="middle" fontFamily={F.hand} fontWeight={700} fontSize={26} fill="#B42318">
                  À réviser
                </text>
                <text x={0} y={24} textAnchor="middle" fontFamily={F.hand} fontWeight={700} fontSize={26} fill="#B42318">
                  !!!
                </text>
              </g>
            ) : null}
          </g>
        ) : null}
        {phone !== false ? (
          <g transform="translate(205 -22)">
            <PhoneShape w={46} h={84} glow={phone} />
          </g>
        ) : null}
        {can ? (
          <g transform="translate(318 -24) scale(0.8)">
            <VoltCan open />
          </g>
        ) : null}
      </g>
    </svg>
  );
};

/** Léo assis derrière son bureau. */
export const LeoAtDesk: React.FC<{p?: CP; desk?: React.ComponentProps<typeof StudyDesk>}> = ({p = {}, desk = {}}) => (
  <Layer>
    <Character id="leo" x={DX} y={SEAT} face={1} sit pose={P_DESK} {...p} />
    <StudyDesk {...desk} />
  </Layer>
);

/** Nuage d'orage intérieur (pensée qui fait mal). */
export const StormCloud: React.FC<{x: number; y: number; s?: number; dark?: number; bolt?: boolean; pause?: number; children?: React.ReactNode}> = ({x, y, s = 1, dark = 1, bolt = true, pause = 0, children}) => {
  const {f} = useShot();
  const wob = Math.sin(f * 0.15) * 4;
  const flash = bolt && Math.floor(f / 5) % 9 === 0;
  const c1 = dark > 0.5 ? '#3B3F5C' : '#6B7195';
  const c2 = dark > 0.5 ? '#2A2D45' : '#545A7E';
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, zIndex: 65}}>
      <svg width={760} height={420} viewBox="-380 -230 760 420" style={{overflow: 'visible'}}>
        {bolt ? <path d="M -40 90 L -90 200 L -30 180 L -70 290 L 40 150 L -16 168 L 20 90 Z" fill="#FFD60A" opacity={flash ? 1 : 0.85} transform={`translate(${wob} 0)`} /> : null}
        <g transform={`translate(${wob} 0)`}>
          <ellipse cx={0} cy={40} rx={330} ry={110} fill={c2} />
          <circle cx={-190} cy={0} r={120} fill={c1} />
          <circle cx={-40} cy={-70} r={160} fill={c1} />
          <circle cx={150} cy={-30} r={140} fill={c1} />
          <circle cx={260} cy={40} r={100} fill={c1} />
          <ellipse cx={0} cy={60} rx={320} ry={90} fill={c1} />
          {flash ? <ellipse cx={0} cy={0} rx={300} ry={160} fill="#FFFFFF" opacity={0.18} /> : null}
          {pause > 0 ? (
            <g transform={`scale(${pause})`}>
              <circle cx={0} cy={-10} r={110} fill="#FFFFFF" opacity={0.95} />
              <rect x={-44} y={-62} width={30} height={104} rx={8} fill="#3B3F5C" />
              <rect x={14} y={-62} width={30} height={104} rx={8} fill="#3B3F5C" />
            </g>
          ) : null}
        </g>
      </svg>
      {children ? <div style={{position: 'absolute', left: 40, right: 40, top: 110, textAlign: 'center'}}>{children}</div> : null}
    </div>
  );
};

const KnotIcon: React.FC = () => {
  const {f} = useShot();
  const sq = 1 + Math.sin(f * 0.5) * 0.08;
  return (
    <g transform={`scale(${0.8 * sq} ${0.8 / sq})`}>
      <path d="M -60 0 C -60 -50 0 -50 0 0 C 0 50 60 50 60 0 C 60 -50 0 -50 0 0 C 0 50 -60 50 -60 0 Z" fill="none" stroke="#E63946" strokeWidth={14} strokeLinejoin="round" />
      <path d="M -60 0 L -86 -16 M 60 0 L 86 16" stroke="#E63946" strokeWidth={14} strokeLinecap="round" />
    </g>
  );
};
const HandDrops: React.FC = () => {
  const {f} = useShot();
  return (
    <g>
      <path d="M -30 40 L -30 -20 Q -30 -34 -18 -34 Q -6 -34 -6 -20 L -6 -44 Q -6 -58 6 -58 Q 18 -58 18 -44 L 18 -30 Q 18 -44 30 -44 Q 42 -44 42 -30 L 42 20 Q 42 54 8 58 L -2 58 Q -30 56 -40 30 L -52 0 Q -58 -14 -46 -18 Q -36 -20 -30 -6 Z" fill="#F2C09A" stroke="#C98B63" strokeWidth={5} />
      {[0, 1, 2].map((i) => {
        const ph = ((f * 0.04 + i / 3) % 1);
        return <path key={i} d="M 0 -12 Q 9 2 0 10 Q -9 2 0 -12 Z" transform={`translate(${-48 + i * 48} ${-40 + ph * 90}) scale(1.3)`} fill="#5CC8FF" opacity={1 - ph} />;
      })}
    </g>
  );
};

/** Nœud au ventre (stress). */
const Knot: React.FC<{x: number; y: number; at: number}> = ({x, y, at: t}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 12, 0, 1, ease.back);
  const sq = 1 + Math.sin(f * 0.5) * 0.06;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <g transform={`translate(${x} ${y}) scale(${k * sq} ${k / sq})`}>
        <circle r={78} fill="#FF4D6D" opacity={0.25} />
        <path d="M -60 0 C -60 -50 0 -50 0 0 C 0 50 60 50 60 0 C 60 -50 0 -50 0 0 C 0 50 -60 50 -60 0 Z" fill="none" stroke="#E63946" strokeWidth={14} strokeLinejoin="round" />
        <path d="M -60 0 L -96 -18 M 60 0 L 96 18" stroke="#E63946" strokeWidth={14} strokeLinecap="round" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${-100 + i * 10} ${-60 - i * 18} l -22 -10`} stroke="#E63946" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
        ))}
      </g>
    </svg>
  );
};

/** Pastille « signal du corps » (icône + légende). */
export const Signal: React.FC<{x: number; y: number; at: number; label: string; c: string; children: React.ReactNode}> = ({x, y, at: t, label, c, children}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 12, 0, 1, ease.back);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${k})`, display: 'flex', alignItems: 'center', gap: 22, zIndex: 66}}>
      <div style={{width: 170, height: 170, borderRadius: 85, background: '#FFFFFF', border: `8px solid ${c}`, boxShadow: `0 0 34px ${alpha(c, 0.6)}, 0 12px 26px rgba(0,0,0,0.3)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width={150} height={150} viewBox="-75 -75 150 150" style={{overflow: 'visible'}}>
          {children}
        </svg>
      </div>
      <div style={{fontFamily: F.title, fontSize: 54, color: '#FFFFFF', textShadow: outline(c, 6, 5), whiteSpace: 'nowrap', paddingTop: 8}}>{label}</div>
    </div>
  );
};

/** Pub « Volt » dans le téléphone. */
const VoltAd: React.FC<{t0: number; boost: number; stay: number}> = ({t0, boost, stay}) => {
  const {f} = useShot();
  const k = lerp(f, t0, t0 + 14, 0, 1, ease.back);
  const shake = Math.sin(f * 0.9) * 3;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(circle at 50% 42%, #FFE45C 0%, #FFB020 40%, #1A1300 100%)'}}>
      <svg width={560} height={980} style={{position: 'absolute', left: 0, top: 0}}>
        {new Array(16).fill(0).map((_, i) => {
          const a = (i / 16) * Math.PI * 2 + f * 0.02;
          return <path key={i} d={`M 280 400 L ${280 + Math.cos(a) * 900} ${400 + Math.sin(a) * 900} L ${280 + Math.cos(a + 0.18) * 900} ${400 + Math.sin(a + 0.18) * 900} Z`} fill="#FFFFFF" opacity={0.14} />;
        })}
        <g transform={`translate(${280 + shake} ${520}) scale(${3.1 * k}) rotate(${Math.sin(f * 0.1) * 6})`}>
          <VoltCan glow={1.4} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 18, top: 16, background: '#1A1300', color: '#FFE45C', fontFamily: F.round, fontWeight: 700, fontSize: 22, borderRadius: 8, padding: '2px 10px'}}>PUB</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', transform: `scale(${k})`}}>
        <div style={{fontFamily: F.title, fontSize: 110, color: '#FFFFFF', textShadow: outline('#1A1300', 8, 7), lineHeight: 1}}>VOLT !</div>
      </div>
      {f > boost - 4 ? (
        <div style={{position: 'absolute', left: 20, right: 20, top: 660, textAlign: 'center', transform: `scale(${lerp(f, boost - 4, boost + 8, 0, 1, ease.back)}) rotate(-4deg)`}}>
          <div style={{fontFamily: F.title, fontSize: 56, color: '#C6FF00', textShadow: outline('#1A1300', 6, 5), lineHeight: 1.05}}>BOOSTE TON CERVEAU !</div>
        </div>
      ) : null}
      {f > stay - 4 ? (
        <div style={{position: 'absolute', left: 20, right: 20, top: 800, textAlign: 'center', transform: `scale(${lerp(f, stay - 4, stay + 8, 0, 1, ease.back)}) rotate(3deg)`}}>
          <div style={{fontFamily: F.title, fontSize: 46, color: '#FFFFFF', textShadow: outline('#1A1300', 6, 5), lineHeight: 1.05}}>RESTE ÉVEILLÉ TOUTE LA NUIT !</div>
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center', fontFamily: F.body, fontSize: 11, color: '#3A2A00', opacity: 0.8}}>
        Contient de la caféine. Déconseillé aux enfants.
      </div>
    </AbsoluteFill>
  );
};

/** Carte « temps d'écran ». */
const ScreenTime: React.FC<{at: number; x: number; y: number}> = ({at: t, x, y}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 12, 0, 1, ease.back);
  const mins = Math.round(lerp(f, t, t + 30, 0, 252));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${k}) rotate(-3deg)`, background: '#FFFFFF', borderRadius: 34, padding: '26px 44px', boxShadow: '0 18px 50px rgba(0,0,0,0.35)', textAlign: 'center', zIndex: 70}}>
      <div style={{fontFamily: F.round, fontWeight: 700, fontSize: 36, color: '#64748B'}}>Temps d’écran cet après-midi</div>
      <div style={{fontFamily: F.title, fontSize: 120, color: '#EF476F', lineHeight: 1.05, paddingTop: 10}}>
        {Math.floor(mins / 60)} h {String(mins % 60).padStart(2, '0')}
      </div>
    </div>
  );
};

/** Pensée-icône (bulle ronde avec un dessin). */
export const IconThought: React.FC<{x: number; y: number; at: number; children: React.ReactNode; tail?: 'left' | 'right'; c?: string; s?: number}> = ({x, y, at: t, children, tail = 'left', c = '#FFFFFF', s = 1}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 12, 0, 1, ease.back);
  const bob = Math.sin((f - t) * 0.12) * 6;
  const tx = tail === 'left' ? -1 : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y + bob, transform: `translate(-50%, -50%) scale(${k * s})`, zIndex: 62}}>
      <svg width={300} height={300} viewBox="-150 -150 300 300" style={{overflow: 'visible'}}>
        <circle cx={tx * 70} cy={150} r={18} fill={c} />
        <circle cx={tx * 100} cy={190} r={10} fill={c} />
        <circle r={130} fill={c} stroke="#1B1530" strokeOpacity={0.12} strokeWidth={6} />
        <g>{children}</g>
      </svg>
    </div>
  );
};

/* =====================================================================
 * SITUATION
 * =================================================================== */
const S1Study: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const ctrl = Wd('s1', 'contrôle');
  const frac = Wd('s1', 'fractions');
  const pb = Wd('s2', 'Problème');
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s1') - 10, {x: 760, y: 540, z: 1.04}], [ctrl - 10, {x: 700, y: 580, z: 1.22}], [E('s2') + 10, {x: 640, y: 600, z: 1.4}]]}>
        <BedroomLeo mood="lamp" clock="21:00" desk={false} />
        <LeoAtDesk
          p={{
            expr: exprKeys(f, [[0, 'neutral'], [ctrl, 'worried'], [pb, 'embarrassed']]),
            look: f > pb ? [0.2, 0.7] : f > ctrl ? [-0.4, -0.3] : [0, 0.7],
            pose: f > pb ? P_HEAD : P_DESK,
          }}
          desk={{book: f > pb ? 'closed' : 'open', phone: 0.4}}
        />
      </Camera>
      <TimeTag text="Jeudi soir · 21 h" at={Wd('s1', 'Jeudi') - 4} icon="clock" dur={110} />
      {f > ctrl - 6 && f < pb + 4 ? (
        <div style={{position: 'absolute', left: 1560, top: 360, transform: `scale(${lerp(f, ctrl - 6, ctrl + 8, 0, 1, ease.back)}) rotate(6deg)`}}>
          <svg width={1} height={1} style={{overflow: 'visible'}}>
            <Calendar3 />
          </svg>
        </div>
      ) : null}
      {f > frac - 4 && f < pb + 4 ? (
        <div style={{position: 'absolute', left: 1560, top: 720, transform: `scale(${lerp(f, frac - 4, frac + 10, 0, 1, ease.back)}) rotate(${Math.sin(f * 0.1) * 6}deg)`}}>
          <svg width={1} height={1} style={{overflow: 'visible'}}>
            <Pizza r={110} parts={4} highlight={3} />
            <text x={0} y={180} textAnchor="middle" fontFamily={F.title} fontSize={64} fill="#FFFFFF" stroke="#6B3A00" strokeWidth={10} paintOrder="stroke">
              3/4
            </text>
          </svg>
        </div>
      ) : null}
      <KText text="Problème…" x={W / 2} y={150} at={pb - 2} size={110} color="#FF4D4D" stroke="#FFFFFF" />
    </AbsoluteFill>
  );
};

/** Calendrier « demain : contrôle ». */
const Calendar3: React.FC = () => (
  <g>
    <rect x={-130} y={-140} width={260} height={280} rx={22} fill="#FFFFFF" />
    <rect x={-130} y={-140} width={260} height={80} rx={22} fill="#EF476F" />
    <rect x={-130} y={-80} width={260} height={20} fill="#EF476F" />
    <text x={0} y={-86} textAnchor="middle" fontFamily={F.round} fontWeight={700} fontSize={38} fill="#FFFFFF">
      Demain
    </text>
    <text x={0} y={10} textAnchor="middle" fontFamily={F.title} fontSize={66} fill="#1B1530">
      CONTRÔLE
    </text>
    <text x={0} y={70} textAnchor="middle" fontFamily={F.title} fontSize={54} fill="#118AB2">
      MATHS
    </text>
    <path d="M -100 104 Q 0 128 100 100" stroke="#EF476F" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);

const S2Flash: React.FC = () => {
  const {E, Wd, f} = useShot();
  const t0 = Wd('s2', 'Il', 1);
  const tel = Wd('s2', 'téléphone');
  const hh = Math.min(20, 14 + Math.floor((f - t0) / 9));
  return (
    <AbsoluteFill>
      <Camera keys={[[t0 - 8, {x: 1300, y: 470, z: 1.45}], [E('s2') + 10, {x: 1260, y: 480, z: 1.3}]]}>
        <BedroomLeo mood="morning" clock={`${hh}:${String(((f - t0) * 7) % 60).padStart(2, '0')}`} />
        <LeoInBed p={{expr: 'happy', pose: PHONE_LOW, look: [0.1, 0.7]}} phone glow={0.8} />
      </Camera>
      <Tint c="#FFD08A" o={0.45} mode="multiply" />
      <AbsoluteFill style={{boxShadow: 'inset 0 0 160px 40px rgba(120,70,10,0.45)'}} />
      <TimeTag text="Cet après-midi…" at={t0 - 4} icon="sun" dur={70} />
      <div style={{position: 'absolute', left: 1650, top: 300}}>
        <svg width={1} height={1} style={{overflow: 'visible'}}>
          <g transform="scale(1.4)">
            <WallClock h={hh} m={((f - t0) * 7) % 60} />
          </g>
        </svg>
      </div>
      <ScreenTime at={tel - 4} x={560} y={800} />
    </AbsoluteFill>
  );
};

const S3Panic: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const ventre = Wd('s3', 'ventre');
  const mains = Wd('s3', 'mains');
  const crit = S('s4');
  const shake = Math.sin(f * 1.7) * 2;
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s3') - 10, {x: 780 + shake, y: 600, z: 1.45}], [ventre - 6, {x: 800, y: 620, z: 1.55}], [mains, {x: 810, y: 640, z: 1.6}], [crit - 6, {x: 620, y: 560, z: 1.45}], [E('s4') + 10, {x: 620, y: 540, z: 1.55}]]}>
        <BedroomLeo mood="lamp" clock="21:20" desk={false} />
        <LeoAtDesk
          p={{
            expr: exprKeys(f, [[0, 'scared'], [crit, 'sad']]),
            pose: f > crit ? P_HEAD : P_DESK,
            tilt: f > crit ? -8 : Math.sin(f * 0.8) * 2,
            breathe: 3,
            look: f > crit ? [0, 0.8] : [0.6, -0.2],
          }}
          desk={{book: 'closed', phone: 0.3}}
        />
        <Layer>
          {f > mains - 2 ? (
            <>
              <Sweat x={DX - 120} y={760} s={0.9} />
              <Sweat x={DX + 120} y={760} s={0.9} />
            </>
          ) : null}
          {f < crit ? <Sweat x={DX + 80} y={478} /> : null}
        </Layer>
      </Camera>
      {f < crit ? <PulseVignette bpm={130} amt={0.8} /> : <Tint c="#0B0820" o={lerp(f, crit - 6, crit + 10, 0, 0.45)} />}
      {f > crit - 6 ? (
        <StormCloud x={W / 2 + 40} y={250} s={lerp(f, crit - 6, crit + 10, 0.4, 1, ease.back)}>
          <Glitch amt={0.6}>
            <div style={{fontFamily: F.title, fontSize: 70, color: '#FFFFFF', textShadow: outline('#1B1530', 6, 5), lineHeight: 1.08}}>
              {f > Wd('s4', 'Tu') - 4 ? 'T’es nul. Tu vas tout rater.' : 'T’es nul.'}
            </div>
          </Glitch>
        </StormCloud>
      ) : null}
      {f < crit + 4 ? (
        <AbsoluteFill style={{opacity: lerp(f, crit - 8, crit + 2, 1, 0)}}>
          <Signal x={1330} y={300} at={Wd('s3', 'panique') - 2} label="Cœur qui s’emballe" c="#EF476F">
            <g transform="scale(0.62)">
              <HeartIcon bpm={130} />
            </g>
          </Signal>
          <Signal x={1330} y={540} at={ventre - 2} label="Ventre noué" c="#F77F00">
            <KnotIcon />
          </Signal>
          <Signal x={1330} y={780} at={mains - 2} label="Mains moites" c="#118AB2">
            <HandDrops />
          </Signal>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const S5Ad: React.FC = () => {
  const {S, Wd, f} = useShot();
  const ap = Wd('s5', 'apparaît');
  const ad = S('s6');
  const phoneIn = lerp(f, ap - 10, ad, 0, 1, ease.inOut);
  return (
    <AbsoluteFill>
      {f < ad ? (
        <Camera keys={[[S('s5') - 8, {x: 680, y: 640, z: 1.5}], [ad, {x: 805, y: 770, z: 3.2}]]}>
          <BedroomLeo mood="lamp" clock="21:20" desk={false} />
          <LeoAtDesk p={{expr: exprKeys(f, [[0, 'sad'], [ap - 8, 'surprised']]), pose: P_DESK, look: [0.9, 0.6]}} desk={{book: 'closed', phone: lerp(f, ap - 12, ap, 0.3, 1.6)}} />
        </Camera>
      ) : (
        <AbsoluteFill>
          <Burst c1="#FFB020" c2="#6B3A00" speed={0.4} />
          <SpeedLines o={0.35} />
          <BigPhone x={W / 2} y={H / 2 + 30} w={560} h={980} r={lerp(f, ad, ad + 20, -8, -2)} s={lerp(f, ad - 2, ad + 10, 0.6, 1, ease.back)} glow="#FFE45C">
            <VoltAd t0={ad} boost={Wd('s6', 'Booste') - 2} stay={Wd('s6', 'Reste') - 2} />
          </BigPhone>
        </AbsoluteFill>
      )}
      {f < ad ? <AbsoluteFill style={{background: '#FFE45C', opacity: lerp(f, ad - 6, ad, 0, 0.9) * (phoneIn > 0.9 ? 1 : 0)}} /> : null}
    </AbsoluteFill>
  );
};

const S7Fridge: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const open = lerp(f, S('s7') - 6, S('s7') + 24, 0, 1, ease.out);
  const can = Wd('s7', 'canette');
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s7') - 10, {x: 2900, y: 560, z: 1.05}], [can - 10, {x: 3020, y: 620, z: 1.6}], [E('s7') + 10, {x: 3060, y: 640, z: 2.1}]]}>
        <Salon night lamp={false} fridgeOpen={open} />
        <Layer depth={0.9}>
          {f > can - 4 ? <Sparkles x={3205} y={690} r={120} n={9} c="#C6FF00" start={can - 4} /> : null}
          <Glow cx={3205} cy={694} r={140} color="#C6FF00" o={0.25 + Math.sin(f * 0.3) * 0.1} />
        </Layer>
      </Camera>
      <KText text="La dernière canette…" x={W / 2} y={150} at={can - 2} size={90} color="#C6FF00" stroke="#1B1530" />
    </AbsoluteFill>
  );
};

const S8Dilemma: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const notif = Wd('s8', 'notification');
  const q = S('s9');
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s8') - 10, {x: 640, y: 600, z: 1.3}], [notif, {x: 640, y: 600, z: 1.36}], [E('s9') + 30, {x: 620, y: 590, z: 1.2}]]}>
        <BedroomLeo mood="lamp" clock="21:25" desk={false} />
        <LeoAtDesk
          p={{
            expr: exprKeys(f, [[0, 'thinking'], [notif + 4, 'surprised'], [notif + 40, 'worried']]),
            look: f < notif ? [-0.9, -0.2] : f < notif + 40 ? [0.9, 0.5] : [0, 0.6],
            pose: f < notif + 40 ? P_DESK : P_HEAD,
          }}
          desk={{book: 'closed', note: true, phone: f > notif - 4 ? 1.5 : 0.3}}
        />
      </Camera>
      <IconThought x={300} y={330} at={S('s8') - 4} tail="right">
        <g transform="translate(0 70) scale(1.6)">
          <VoltCan glow={0.6} />
        </g>
      </IconThought>
      <IconThought x={1620} y={330} at={notif + 6} tail="left">
        <g transform="scale(1.5)">
          <PlayBtn />
        </g>
      </IconThought>
      <NotifBanner at={notif - 4} title="Royaume Néon" text="Nouvelle saison disponible ! 🎮" color="#FF3CAC" dur={E('s8') - notif + 20} y={50} />
      {f > q - 30 ? <Tint c="#0B0820" o={lerp(f, q - 30, q, 0, 0.25)} /> : null}
    </AbsoluteFill>
  );
};

export const CH3_SITUATION: VideoDef = {
  id: 'ch3-situation',
  opts: {lead: 5.2, tail: 3.2},
  shots: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {from: 0, render: () => <ChapterTitle num={3} title={CH.title} theme={CH.theme} color={CH.color} dark={CH.colorDark} icon={<ThemeIcon kind="can" />} />},
      {from: S('s1', -8), render: () => <S1Study />, enter: {type: 'circle', color: CH.color}},
      {from: Wd('s2', 'Il', 1, -8), render: () => <S2Flash />, enter: {type: 'whip', dir: 'right'}},
      {from: S('s3', -8), render: () => <S3Panic />, enter: {type: 'flash'}},
      {from: S('s5', -8), render: () => <S5Ad />, enter: {type: 'fade', d: 10}},
      {from: S('s7', -10), render: () => <S7Fridge />, enter: {type: 'whip', dir: 'left'}},
      {from: S('s8', -8), render: () => <S8Dilemma />, enter: {type: 'zoom'}},
    ];
  },
  overlay: (tl) => <QuestionOverlay at={at(tl).Wd('s9', 'Que', 0, -4)} color={CH.color} text="Que doit faire Léo ?" />,
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'theme', from: 0, to: S('s1', 40), vol: 0.75, fadeIn: 10, fadeOut: 30, offset: 8},
      {track: 'calm', from: S('s1', 10), to: S('s3', 0), vol: 0.6, fadeIn: 30, fadeOut: 20},
      {track: 'stress', from: S('s3', -10), to: S('s6', 0), vol: 0.8, fadeIn: 10, fadeOut: 20},
      {track: 'game', from: S('s6', -6), to: S('s7', 0), vol: 0.75, fadeIn: 6, fadeOut: 20},
      {track: 'tension', from: S('s7', -10), to: tl.duration, vol: 0.8, fadeIn: 20, fadeOut: 30},
    ];
  },
  sfx: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {sfx: 'magic', at: 6, vol: 0.45},
      {sfx: 'tick', at: Wd('s1', 'Jeudi'), vol: 0.5},
      {sfx: 'pop', at: Wd('s1', 'contrôle') - 6, vol: 0.5},
      {sfx: 'pop', at: Wd('s1', 'fractions') - 4, vol: 0.4},
      {sfx: 'stinger', at: Wd('s2', 'Problème') - 2, vol: 0.4},
      {sfx: 'whoosh', at: Wd('s2', 'Il', 1) - 8, vol: 0.4},
      {sfx: 'ding', at: Wd('s2', 'téléphone') - 4, vol: 0.45},
      {sfx: 'heartbeat', at: S('s3', 0), vol: 0.6},
      {sfx: 'heartbeat', at: S('s3', 40), vol: 0.55},
      {sfx: 'heartbeat', at: S('s3', 80), vol: 0.5},
      {sfx: 'boom', at: S('s4', -6), vol: 0.45},
      {sfx: 'notif', at: Wd('s5', 'apparaît') - 8, vol: 0.5},
      {sfx: 'riser', at: S('s6', -14), vol: 0.4},
      {sfx: 'levelup', at: Wd('s6', 'Booste') - 2, vol: 0.4},
      {sfx: 'whoosh', at: Wd('s6', 'Reste') - 4, vol: 0.4},
      {sfx: 'whoosh-down', at: S('s7', -10), vol: 0.35},
      {sfx: 'sparkle', at: Wd('s7', 'canette') - 4, vol: 0.5},
      {sfx: 'notif', at: Wd('s8', 'notification') - 4, vol: 0.6},
      {sfx: 'stinger', at: Wd('s9', 'Que') - 4, vol: 0.55},
    ];
  },
  poster: (tl) => at(tl).Wd('s6', 'Booste', 0, 20),
};

/* =====================================================================
 * Outils des suites
 * =================================================================== */
const suiteTitle = (key: 'A' | 'B' | 'C') => {
  const ch = CH.choices.find((c) => c.key === key)!;
  return {from: 0, render: () => <SuiteTitle letter={key} title={ch.title} chapter={CHAP} color={CH.color} />};
};

/** Morceaux de sucre qui tombent. */
const SugarRain: React.FC<{at: number; n?: number}> = ({at: t, n = 14}) => {
  const {f} = useShot();
  if (f < t) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 64}}>
      <svg width={W} height={H}>
        {new Array(n).fill(0).map((_, i) => {
          const x = 120 + random(`sx${i}`) * 1680;
          const d = random(`sd${i}`) * 14;
          const y = -80 + (f - t - d) * (14 + random(`sv${i}`) * 8);
          if (y < -80) return null;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${(f - t) * (3 + i) * 0.6})`}>
              <rect x={-30} y={-30} width={60} height={60} rx={10} fill="#FFFFFF" stroke="#D7DEE8" strokeWidth={4} />
              <circle cx={-12} cy={-12} r={4} fill="#E2E8F0" />
              <circle cx={10} cy={6} r={3} fill="#E2E8F0" />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Petits éclairs d'énergie autour d'un point. */
const Bolts: React.FC<{x: number; y: number; at: number; r?: number}> = ({x, y, at: t, r = 260}) => {
  const {f} = useShot();
  if (f < t) return null;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        const k = lerp(f, t + i * 3, t + i * 3 + 10, 0, 1, ease.back);
        const on = Math.floor((f + i * 2) / 4) % 3 !== 0;
        return (
          <path
            key={i}
            d="M 4 -40 L -16 4 L 0 4 L -10 40 L 22 -10 L 6 -10 Z"
            transform={`translate(${x + Math.cos(a) * r} ${y + Math.sin(a) * r * 0.7}) rotate(${(a * 180) / Math.PI + 90}) scale(${1.4 * k})`}
            fill="#FFE45C"
            stroke="#6B3A00"
            strokeWidth={4}
            opacity={on ? 1 : 0.4}
          />
        );
      })}
    </svg>
  );
};

/** Mouton qui saute (insomnie). */
const Sheep: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    {[-20, 0, 20].map((dx, i) => (
      <circle key={i} cx={dx} cy={-6 + (i % 2) * -8} r={24} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={3} />
    ))}
    <ellipse cx={0} cy={4} rx={40} ry={22} fill="#FFFFFF" />
    <ellipse cx={42} cy={-8} rx={14} ry={11} fill="#3A3355" />
    <rect x={-24} y={18} width={6} height={18} fill="#3A3355" />
    <rect x={16} y={18} width={6} height={18} fill="#3A3355" />
  </g>
);

/** Trou noir qui aspire les fractions. */
const BlackHole: React.FC<{x: number; y: number; at: number}> = ({x, y, at: t}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 16, 0, 1, ease.back);
  const items = ['1/2', '3/4', '2/8', '1/4', '3/6'];
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Glow cx={0} cy={0} r={260} color="#7B2FF7" o={0.5} />
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d="M 0 0 C 60 -20 100 40 60 100 C 20 150 -80 140 -120 60"
            transform={`rotate(${f * 6 + i * 90})`}
            stroke={i % 2 ? '#B388FF' : '#5B21B6'}
            strokeWidth={18 - i * 2}
            fill="none"
            strokeLinecap="round"
            opacity={0.85}
          />
        ))}
        <circle r={56} fill="#0B0820" />
        {items.map((txt, i) => {
          const ph = ((f - t) / 40 + i / items.length) % 1;
          const a = ph * Math.PI * 4 + i;
          const rr = 230 * (1 - ph);
          return (
            <text key={i} x={Math.cos(a) * rr} y={Math.sin(a) * rr * 0.8} textAnchor="middle" fontFamily={F.title} fontSize={54 * (1 - ph * 0.8)} fill="#FFFFFF" opacity={1 - ph * 0.6}>
              {txt}
            </text>
          );
        })}
      </g>
    </svg>
  );
};

/** Pile qui se vide. */
const Battery: React.FC<{x: number; y: number; level: number; at: number}> = ({x, y, level, at: t}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 10, 0, 1, ease.back);
  const c = level < 0.25 ? '#FF4D4D' : level < 0.6 ? '#FFD166' : '#3DDC97';
  const blink = level < 0.25 && Math.floor(f / 8) % 2 === 0 ? 0.35 : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${k})`, zIndex: 66}}>
      <svg width={240} height={120} viewBox="-120 -60 240 120">
        <rect x={-110} y={-50} width={200} height={100} rx={20} fill="#1B1530" stroke="#FFFFFF" strokeWidth={8} />
        <rect x={94} y={-20} width={18} height={40} rx={6} fill="#FFFFFF" />
        <rect x={-96} y={-36} width={172 * Math.max(0.05, level)} height={72} rx={10} fill={c} opacity={blink} />
      </svg>
    </div>
  );
};

/** Grande canette (gros plan) avec la mention en tout petit. */
const BigCan: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 420, height: 760, transform: `translate(-50%, -50%) scale(${s})`}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 60, background: 'linear-gradient(90deg, #050505, #2B2B2B 40%, #0E0E0E)', boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}} />
    <div style={{position: 'absolute', left: 20, right: 20, top: -18, height: 40, borderRadius: 20, background: '#B8B8B8'}} />
    <svg width={420} height={760} style={{position: 'absolute', left: 0, top: 0}}>
      <path d="M 230 110 L 130 330 L 210 330 L 160 520 L 310 270 L 230 270 Z" fill="#C6FF00" />
    </svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 540, textAlign: 'center', fontFamily: F.title, fontSize: 96, color: '#FFFFFF', letterSpacing: 6}}>VOLT</div>
    <div style={{position: 'absolute', left: 60, right: 60, top: 668, textAlign: 'center', fontFamily: F.body, fontWeight: 700, fontSize: 13, lineHeight: 1.25, color: '#D9D9D9'}}>
      Teneur élevée en caféine. Déconseillé aux enfants et aux femmes enceintes ou allaitantes.
    </div>
  </div>
);

/** Fil de vidéos qui défile (téléphone). */
const Feed: React.FC<{t0: number}> = ({t0}) => {
  const {f} = useShot();
  const off = (f - t0) * 9;
  const cols = ['#FF3CAC', '#5CE1FF', '#FFD166', '#3DDC97', '#9B5DE5', '#FF7A1A'];
  return (
    <AbsoluteFill style={{background: '#0B0820', overflow: 'hidden'}}>
      {new Array(14).fill(0).map((_, i) => {
        const y = 40 + i * 300 - (off % 1800);
        return (
          <div key={i} style={{position: 'absolute', left: 24, right: 24, top: y < -300 ? y + 4200 : y, height: 280, borderRadius: 26, background: `linear-gradient(150deg, ${cols[i % 6]}, #1B1530)`}}>
            <svg width={120} height={120} viewBox="-60 -60 120 120" style={{position: 'absolute', left: '50%', top: '50%', marginLeft: -60, marginTop: -60}}>
              <circle r={52} fill="#FFFFFF" opacity={0.85} />
              <path d="M -16 -26 L 28 0 L -16 26 Z" fill={cols[i % 6]} />
            </svg>
            <div style={{position: 'absolute', right: 18, bottom: 14, fontFamily: F.round, fontWeight: 700, fontSize: 26, color: '#FFFFFF'}}>♥ {(12 + i * 7) % 90}k</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Chronomètre « 10 min ». */
const Stopwatch: React.FC<{x: number; y: number; at: number; text: string; c?: string}> = ({x, y, at: t, text, c = '#3DDC97'}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 12, 0, 1, ease.back);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${k}) rotate(${Math.sin(f * 0.12) * 4}deg)`, zIndex: 66}}>
      <svg width={300} height={340} viewBox="-150 -190 300 340">
        <rect x={-26} y={-186} width={52} height={36} rx={10} fill="#3A3355" />
        <circle r={140} fill="#FFFFFF" stroke="#3A3355" strokeWidth={16} />
        <path d={`M 0 0 L 0 -110 A 110 110 0 0 1 ${Math.sin(Math.PI / 3) * 110} ${-Math.cos(Math.PI / 3) * 110} Z`} fill={c} opacity={0.35} />
        <rect x={-6} y={-104} width={12} height={104} rx={6} fill="#3A3355" transform={`rotate(${(f - t) * 4})`} />
        <text x={0} y={60} textAnchor="middle" fontFamily={F.title} fontSize={64} fill="#1B1530">
          {text}
        </text>
      </svg>
    </div>
  );
};

/** Cercle de respiration (inspire / souffle). */
const breathK = (f: number, keys: [number, number][]) => {
  // keys : [image, taille] ; interpolation douce entre les points
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) return lerp(f, keys[i - 1][0], keys[i][0], keys[i - 1][1], keys[i][1], ease.inOut);
  }
  return keys[keys.length - 1][1];
};
const BreathCircle: React.FC<{x: number; y: number; k: number; label: string; s?: number}> = ({x, y, k, label, s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, zIndex: 60}}>
    <svg width={560} height={560} viewBox="-280 -280 560 560" style={{overflow: 'visible'}}>
      <circle r={260} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="10 14" opacity={0.6} />
      <circle r={110 + 150 * k} fill="#5EEAD4" opacity={0.25} />
      <circle r={90 + 140 * k} fill="#2DD4BF" opacity={0.55} />
      <circle r={70 + 120 * k} fill="#14B8A6" />
    </svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: '50%', marginTop: -40, textAlign: 'center', fontFamily: F.title, fontSize: 64, color: '#FFFFFF', textShadow: outline('#0F766E', 5, 4)}}>{label}</div>
  </div>
);

/** Feuille lignée (fond de cahier). */
const Notebook: React.FC = () => (
  <AbsoluteFill
    style={{
      background: 'repeating-linear-gradient(180deg, #FFFDF5 0px, #FFFDF5 58px, #BFDBFE 58px, #BFDBFE 61px)',
    }}
  >
    <div style={{position: 'absolute', left: 160, top: 0, bottom: 0, width: 4, background: '#FCA5A5'}} />
  </AbsoluteFill>
);

/** Petit soleil (météo intérieure qui s'éclaircit). */
export const Sun: React.FC<{x: number; y: number; at: number; s?: number}> = ({x, y, at: t, s = 1}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 14, 0, 1, ease.back);
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <g transform={`translate(${x} ${y}) scale(${k * s}) rotate(${f * 0.8})`}>
        <Glow cx={0} cy={0} r={200} color="#FFD166" o={0.6} />
        {new Array(12).fill(0).map((_, i) => (
          <rect key={i} x={-8} y={-130} width={16} height={46} rx={8} fill="#FFB020" transform={`rotate(${i * 30})`} />
        ))}
        <circle r={74} fill="#FFD166" stroke="#FFB020" strokeWidth={8} />
      </g>
    </svg>
  );
};

/* =====================================================================
 * SUITE A — la canette de Volt
 * =================================================================== */
const A1Drink: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const drink = Wd('s1', 'boit') - 6;
  const pique = Wd('s1', 'pique');
  const sucre = Wd('s1', 'sucré');
  const can = (
    <g transform={f > drink ? 'rotate(-58) translate(6 40)' : 'translate(0 18)'}>
      <VoltCan open />
    </g>
  );
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s1') - 10, {x: 640, y: 560, z: 1.4}], [pique - 6, {x: 620, y: 540, z: 1.8}], [E('s1') + 12, {x: 640, y: 560, z: 1.6}]]}>
        <BedroomLeo mood="lamp" clock="21:30" desk={false} />
        <LeoAtDesk
          p={{
            expr: exprKeys(f, [[0, 'determined'], [drink + 6, {browY: -0.2, browA: 0, eyeOpen: 0.2, eyeSmile: 0, mouthCurve: 0, mouthOpen: 0.3, mouthW: 0.5, teeth: 0, blush: 0.2, bags: 0, skew: 0}], [pique, 'grimace'], [sucre, 'surprised']]),
            pose: f > drink - 8 && f < pique + 20 ? P_DRINK : P_DESK,
            holdR: f < pique + 20 ? can : undefined,
            look: [0, -0.2],
          }}
          desk={{book: 'open', phone: 0.2, can: f >= pique + 20}}
        />
        <Layer>{f > pique - 2 && f < pique + 50 ? <Floaters x={DX + 20} y={470} kind="bubble" c="#C6FF00" n={9} spread={140} /> : null}</Layer>
      </Camera>
      {f > drink && f < pique ? <KText text="Glou… glou…" x={1420} y={330} at={drink} size={84} color="#FFFFFF" stroke="#1B1530" rot={-4} exit={pique - 6} /> : null}
      {f > pique - 2 ? <KText text="Ça pique !" x={1460} y={330} at={pique - 2} size={96} color="#C6FF00" stroke="#1B1530" rot={-6} /> : null}
      <SugarRain at={sucre - 4} />
      {f > sucre - 2 ? <KText text="Très sucré !" x={1460} y={520} at={sucre - 2} size={96} color="#FFFFFF" stroke="#EF476F" rot={4} /> : null}
    </AbsoluteFill>
  );
};

const A2Energy: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const nrj = Wd('s2', 'énergie');
  const mais = Wd('s2', 'Mais');
  const coeur = Wd('s2', 'cœur');
  const jambes = Wd('s2', 'jambes');
  const jit = f > jambes - 4 ? (random(`j${f}`) - 0.5) * 10 : 0;
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s2') - 10, {x: 760, y: 560, z: 1.25}], [mais, {x: 780, y: 560, z: 1.3}], [coeur - 4, {x: 960, y: 520, z: 1.35}], [E('s2') + 10, {x: 980, y: 540, z: 1.3}]]}>
        <BedroomLeo mood="lamp" clock="21:45" desk={false} />
        <Layer>
          <Character
            id="leo"
            x={760 + jit}
            y={BEDROOM_FLOOR}
            face={1}
            expr={exprKeys(f, [[0, 'happy'], [nrj - 4, 'laugh'], [mais + 10, 'wideAwake'], [coeur, 'scared'], [jambes, 'worried']])}
            pose={poseKeys(f, [[0, 'idle'], [nrj - 6, 'cheer'], [mais + 14, 'idle'], [coeur, 'heart']])}
            hands={f > nrj - 6 && f < mais + 14 ? {R: 'fist', L: 'fist'} : undefined}
            bob={f < mais + 14 && f > nrj - 6 ? -Math.abs(Math.sin(f * 0.4)) * 30 : 0}
            walk={f > jambes - 4 ? f / 2.2 : undefined}
          />
          <Bolts x={760} y={500} at={nrj - 4} />
          {f > jambes - 4 ? (
            <svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>
              {[-1, 1].map((sd) => (
                <path key={sd} d={`M ${760 + sd * 90} ${900} q ${sd * 20} 20 0 40 M ${760 + sd * 120} ${880} q ${sd * 20} 30 0 60`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={Math.floor(f / 3) % 2 ? 0.9 : 0.4} />
              ))}
            </svg>
          ) : null}
        </Layer>
      </Camera>
      {f < mais + 6 ? <SpeedLines o={lerp(f, nrj - 6, nrj + 6, 0, 0.35)} c="#FFE45C" /> : null}
      {f < mais + 10 ? (
        <AbsoluteFill style={{opacity: lerp(f, mais, mais + 10, 1, 0)}}>
          <Meter x={80} y={90} value={lerp(f, S('s2'), nrj + 10, 0.3, 1.1)} label="Énergie" colors={['#3DDC97', '#C6FF00', '#FFE45C']} />
        </AbsoluteFill>
      ) : null}
      {f > coeur - 6 ? <PulseVignette bpm={160} amt={0.9} /> : null}
      <Signal x={1330} y={360} at={coeur - 2} label="Cœur qui s’emballe" c="#EF476F">
        <g transform="scale(0.62)">
          <HeartIcon bpm={170} />
        </g>
      </Signal>
      <Signal x={1330} y={620} at={jambes - 2} label="Jambes agitées" c="#F77F00">
        <g transform={`translate(${Math.sin(f * 2) * 5} 0)`}>
          <rect x={-34} y={-50} width={24} height={86} rx={12} fill="#2A3B8F" />
          <rect x={10} y={-50} width={24} height={86} rx={12} fill="#2A3B8F" />
          <ellipse cx={-26} cy={44} rx={22} ry={12} fill="#EF476F" />
          <ellipse cx={26} cy={44} rx={22} ry={12} fill="#EF476F" />
        </g>
      </Signal>
    </AbsoluteFill>
  );
};

const A3Line: React.FC = () => {
  const {S, Wd, f} = useShot();
  const relit = Wd('s3', 'relit');
  const ligne = Wd('s3', 'ligne');
  const imp = Wd('s3', 'Impossible');
  const n = Math.max(1, Math.min(10, 1 + Math.floor((f - relit) / 3)));
  const blur = f > imp - 4 ? 2 + Math.sin(f * 0.6) * 2 : 0;
  const eyeX = Math.sin(f * 0.9) * 26;
  return (
    <AbsoluteFill>
      <SoftBg c1="#3B4A86" c2="#1C2654" shapes={['#FFFFFF']} seed="ligne" />
      <div style={{position: 'absolute', left: 300, top: 250, width: 1320, height: 760, background: '#FFFFFF', borderRadius: 26, boxShadow: '0 30px 80px rgba(0,0,0,0.45)', transform: `rotate(-2deg)`, filter: `blur(${blur}px)`}}>
        {new Array(9).fill(0).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: 90, width: 1140 - (i % 3) * 120, top: 80 + i * 72, height: 18, borderRadius: 9, background: i === 3 ? '#1E293B' : '#CBD5E1', transform: f > imp - 4 && i !== 3 ? `translateX(${Math.sin(f * 0.5 + i) * 30}px)` : undefined}} />
        ))}
        <div style={{position: 'absolute', left: 70, top: 80 + 3 * 72 - 16, width: 1100, height: 50, borderRadius: 12, background: '#FFE45C', opacity: 0.55}} />
      </div>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${W / 2 + sd * 120} 150)`}>
            <ellipse rx={90} ry={70} fill="#FFFFFF" stroke="#1B1530" strokeWidth={8} />
            <circle cx={eyeX} cy={10} r={30} fill="#1B1530" />
            <circle cx={eyeX + 10} cy={0} r={9} fill="#FFFFFF" />
            <path d={`M -90 ${-80 - (f > imp ? 10 : 0)} Q 0 -110 90 -80`} stroke="#5A3A1E" strokeWidth={14} fill="none" strokeLinecap="round" />
          </g>
        ))}
      </svg>
      {f > relit - 2 ? (
        <div style={{position: 'absolute', right: 110, top: 290, fontFamily: F.title, fontSize: 150, color: n >= 10 ? '#FF4D4D' : '#FFE45C', textShadow: outline('#1B1530', 9, 8), transform: `rotate(8deg) scale(${f % 3 === 0 && f < ligne + 10 ? 1.08 : 1})`}}>
          ×{n}
        </div>
      ) : null}
      {f > imp - 2 ? (
        <>
          <Floaters x={W / 2} y={620} kind="question" c="#FFFFFF" n={6} spread={600} />
          <KText text="Impossible de se concentrer !" x={W / 2} y={960} at={imp - 2} size={86} color="#FFFFFF" stroke="#1C2654" />
        </>
      ) : null}
      {void S}
    </AbsoluteFill>
  );
};

const A4Night: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const yeux = Wd('s4', 'yeux');
  const caf = Wd('s4', 'caféine');
  const jump = ((f - S('s4')) % 40) / 40;
  const count = 140 + Math.floor((f - S('s4')) / 40);
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s4') - 10, {x: 1300, y: 470, z: 1.4}], [yeux - 6, {x: 1320, y: 430, z: 1.9}], [E('s4') + 10, {x: 1310, y: 440, z: 1.8}]]}>
        <BedroomLeo mood="night" clock="01:00" />
        <LeoInBed p={{expr: 'wideAwake', look: [0, -0.6], sit: true, breathe: 2, tilt: Math.sin(f * 0.2) * 2}} />
      </Camera>
      <Tint c="#0B0820" o={0.15} />
      <TimeTag text="1 h du matin" at={S('s4') - 4} icon="moon" dur={90} />
      <IconThought x={1520} y={330} at={S('s4') + 20} tail="left" c="#E0E7FF" s={1.55}>
        <g transform="translate(0 -14)">
          <rect x={-70} y={40} width={140} height={10} rx={5} fill="#94A3B8" />
          {[-50, -10, 30].map((x0) => (
            <rect key={x0} x={x0} y={10} width={10} height={40} rx={4} fill="#94A3B8" />
          ))}
          <Sheep x={-90 + jump * 180} y={10 - Math.sin(jump * Math.PI) * 90} />
          <text x={0} y={100} textAnchor="middle" fontFamily={F.title} fontSize={34} fill="#3B4A86">
            {count} moutons…
          </text>
        </g>
      </IconThought>
      <Signal x={1420} y={900} at={caf - 2} label="La caféine agit encore" c="#C6FF00">
        <g transform="translate(0 66) scale(0.95)">
          <VoltCan glow={0.6} />
        </g>
      </Signal>
    </AbsoluteFill>
  );
};

const A5Test: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const trou = Wd('s5', 'trou');
  const epu = Wd('s5', 'épuisé');
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s5') - 10, {x: 960, y: 560, z: 1.2}], [trou - 8, {x: 960, y: 500, z: 1.45}], [E('s5') + 10, {x: 960, y: 520, z: 1.55}]]}>
        <Classroom board="controle" />
        <Layer>
          <Character id="kid1" x={560} y={1000} face={1} sit expr="thinking" s={0.95} pose={P_DESK} />
          <Desk x={560} y={790} w={380} paper />
          <Character
            id="leo"
            x={960}
            y={1000}
            face={1}
            sit
            s={0.95}
            expr={exprKeys(f, [[0, 'tired'], [trou, 'dizzy'], [epu, 'tired']])}
            pose={P_DESK}
            tilt={f > epu ? lerp(f, epu, epu + 20, 0, 14) : 0}
            breathe={2}
          />
          <Desk x={960} y={790} w={420} paper />
          <Character id="kid3" x={1360} y={1000} face={-1} sit expr="neutral" s={0.95} pose={P_DESK} />
          <Desk x={1360} y={790} w={380} paper />
        </Layer>
      </Camera>
      <Tint c="#0B0820" o={lerp(f, trou - 6, trou + 8, 0, 0.4) * lerp(f, epu - 4, epu + 10, 1, 0.45)} />
      <div style={{position: 'absolute', inset: 0, opacity: lerp(f, epu - 2, epu + 12, 1, 0)}}>
        <div style={{position: 'absolute', left: 0, top: 0, transform: 'translate(960px, 330px) scale(1.35)', transformOrigin: '0 0'}}>
          <BlackHole x={0} y={0} at={trou - 4} />
        </div>
      </div>
      <TimeTag text="Le lendemain · contrôle" at={S('s5') - 4} icon="calendar" dur={70} />
      {f > trou - 2 ? <KText text="Trou noir !" x={W / 2} y={140} at={trou - 2} size={100} color="#B388FF" stroke="#1B1530" exit={epu - 4} /> : null}
      <Battery x={1560} y={260} level={0.12} at={epu - 4} />
      {f > epu - 2 ? <KText text="Épuisé…" x={1560} y={390} at={epu - 2} size={70} color="#FF4D4D" stroke="#FFFFFF" /> : null}
    </AbsoluteFill>
  );
};

const A6Label: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const petit = Wd('s6', 'tout') - 6;
  const dec = Wd('s6', 'Déconseillé');
  const lx = lerp(f, petit + 10, dec - 2, 1480, 700, ease.inOut);
  const ly = lerp(f, petit + 10, dec - 2, 300, 850, ease.inOut);
  return (
    <AbsoluteFill>
      {f < petit ? (
        <Camera keys={[[S('s6') - 10, {x: 900, y: 560, z: 1.2}], [petit, {x: 900, y: 520, z: 1.6}]]}>
          <BedroomLeo mood="evening" clock="17:10" />
          <Layer>
            <Character id="leo" x={880} y={BEDROOM_FLOOR} face={1} expr={exprKeys(f, [[0, 'neutral'], [Wd('s6', 'regarde'), 'thinking']])} pose={{R: [20, -118], L: [9, 4]}} holdR={<g transform="translate(0 30)"><VoltCan open /></g>} look={[0.4, 0.5]} />
          </Layer>
          <TimeTag text="Après les cours" at={S('s6') - 4} icon="sun" dur={70} />
        </Camera>
      ) : (
        <AbsoluteFill>
          <SpotBg c="#141B3D" spot="#C6FF00" x={W / 2} y={H / 2} />
          <BigCan x={700} y={500} s={lerp(f, petit, petit + 14, 0.7, 1.15, ease.out)} />
          {f > petit + 10 ? (
            <div style={{position: 'absolute', left: lx, top: ly, width: 380, height: 380, transform: 'translate(-50%, -50%)', zIndex: 70}}>
              <div style={{position: 'absolute', inset: 22, borderRadius: '50%', overflow: 'hidden', background: '#F8FAFC', boxShadow: 'inset 0 0 30px rgba(0,0,0,0.25)'}}>
                <div style={{position: 'absolute', left: 0, right: 0, top: '50%', transform: 'translateY(-50%)', textAlign: 'center', fontFamily: F.body, fontWeight: 900, fontSize: 52, lineHeight: 1.1, color: '#B42318', opacity: f > dec - 6 ? 1 : 0.15}}>
                  Déconseillé aux enfants
                </div>
              </div>
              <svg width={380} height={380} viewBox="-190 -190 380 380" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                <circle r={170} fill="none" stroke="#16B3A3" strokeWidth={24} />
                <rect x={150} y={-22} width={150} height={44} rx={20} fill="#0E5C55" transform="rotate(40)" />
              </svg>
            </div>
          ) : null}
        </AbsoluteFill>
      )}
      {f > dec + 6 ? <KText text="C’était écrit en tout petit !" x={1430} y={460} w={760} at={dec + 6} size={88} color="#FFFFFF" stroke="#0E5C55" rot={-3} /> : null}
      {void E}
    </AbsoluteFill>
  );
};

const A7Brain: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const q = Wd('s7', 'cerveau');
  const oub = Wd('s7', 'oublié');
  const som = Wd('s7', 'sommeil');
  const out = lerp(f, som - 10, som + 6, 0, 1, ease.in);
  return (
    <AbsoluteFill>
      <SoftBg c1="#2B3A8C" c2="#141B3D" shapes={['#FFFFFF']} seed="sommeil" />
      {f < som + 8 ? (
        <div style={{position: 'absolute', left: W / 2, top: 380, transform: `translate(-50%, -50%) scale(${lerp(f, S('s7') - 6, S('s7') + 8, 0.5, 1, ease.back) * (1 - out)}) rotate(-4deg)`, background: '#FFB020', border: '10px solid #1A1300', borderRadius: 30, padding: '30px 60px'}}>
          <div style={{fontFamily: F.title, fontSize: 96, color: '#1A1300', paddingTop: 8, whiteSpace: 'nowrap'}}>BOOSTE TON CERVEAU !</div>
          {f > q + 6 ? <div style={{position: 'absolute', right: -70, top: -90, fontFamily: F.title, fontSize: 200, color: '#FFFFFF', textShadow: outline('#1A1300', 10, 8), transform: `scale(${lerp(f, q + 6, q + 18, 0, 1, ease.back)})`}}>?</div> : null}
          {f > oub - 2 ? (
            <svg width={1100} height={200} style={{position: 'absolute', left: -20, top: 10, overflow: 'visible'}}>
              <path d="M 0 150 L 1060 20" stroke="#E5484D" strokeWidth={26} strokeLinecap="round" strokeDasharray={1100} strokeDashoffset={1100 * (1 - lerp(f, oub - 2, oub + 10, 0, 1))} />
            </svg>
          ) : null}
        </div>
      ) : null}
      {f > som - 6 ? (
        <AbsoluteFill>
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <g transform={`translate(${W / 2} 390) scale(${lerp(f, som - 6, som + 10, 0.3, 1.3, ease.back)})`}>
              <Brain mode="sleep" />
            </g>
          </svg>
          <Sparkles x={W / 2} y={360} r={300} n={12} c="#FFE45C" start={som} />
        </AbsoluteFill>
      ) : null}
      {f > som + 4 ? <KText text="Le vrai boost : le sommeil !" x={W / 2} y={120} at={som + 4} size={86} color="#FFE45C" stroke="#141B3D" /> : null}
      <MoralPanel at={E('s7') + 8} lines={['Les boissons énergisantes sont déconseillées aux enfants.', 'Pour bien apprendre, rien ne vaut le sommeil !']} skill="critique" y={H * 0.72} />
    </AbsoluteFill>
  );
};

export const CH3_A: VideoDef = {
  id: 'ch3-a',
  opts: {lead: 3.8, tail: 3.6},
  shots: (tl) => {
    const {S, Wd} = at(tl);
    return [
      suiteTitle('A'),
      {from: S('s1', -8), render: () => <A1Drink />, enter: {type: 'circle', color: C.A}},
      {from: S('s2', -8), render: () => <A2Energy />, enter: {type: 'flash'}},
      {from: S('s3', -6), render: () => <A3Line />, enter: {type: 'zoom'}},
      {from: S('s4', -8), render: () => <A4Night />, enter: {type: 'fade', d: 16}},
      {from: S('s5', -8), render: () => <A5Test />, enter: {type: 'whip', dir: 'left'}},
      {from: S('s6', -8), render: () => <A6Label />, enter: {type: 'wipe', color: '#C6FF00'}},
      {from: Wd('s6', 'tout', 0, -6), render: () => <A6Label />, enter: {type: 'zoom'}},
      {from: S('s7', -6), render: () => <A7Brain />, enter: {type: 'iris', x: W / 2, y: 380}},
    ];
  },
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'tension', from: 0, to: S('s2', 10), vol: 0.75, fadeIn: 10, fadeOut: 20},
      {track: 'game', from: S('s2', -6), to: S('s2', 90), vol: 0.7, fadeIn: 10, fadeOut: 20},
      {track: 'stress', from: S('s2', 70), to: S('s4', 0), vol: 0.8, fadeIn: 20, fadeOut: 20},
      {track: 'night', from: S('s4', -10), to: S('s5', 0), vol: 0.85, fadeIn: 20, fadeOut: 20},
      {track: 'regret', from: S('s5', -10), to: S('s7', 0), vol: 0.8, fadeIn: 20, fadeOut: 30},
      {track: 'calm', from: S('s7', -10), to: tl.duration, vol: 0.85, fadeIn: 30, fadeOut: 40},
    ];
  },
  sfx: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {sfx: 'whoosh', at: 4, vol: 0.4},
      {sfx: 'can', at: Wd('s1', 'boit') - 8, vol: 0.6},
      {sfx: 'pop', at: Wd('s1', 'pique') - 2, vol: 0.5},
      {sfx: 'sparkle', at: Wd('s1', 'sucré') - 4, vol: 0.45},
      {sfx: 'levelup', at: Wd('s2', 'énergie') - 4, vol: 0.45},
      {sfx: 'heartbeat', at: Wd('s2', 'cœur') - 4, vol: 0.7},
      {sfx: 'heartbeat', at: Wd('s2', 'cœur') + 26, vol: 0.7},
      {sfx: 'heartbeat', at: Wd('s2', 'cœur') + 52, vol: 0.65},
      {sfx: 'tick', at: Wd('s3', 'relit'), vol: 0.5},
      {sfx: 'tick', at: Wd('s3', 'relit') + 9, vol: 0.5},
      {sfx: 'tick', at: Wd('s3', 'relit') + 18, vol: 0.5},
      {sfx: 'buzz', at: Wd('s3', 'Impossible') - 4, vol: 0.4},
      {sfx: 'tock', at: S('s4', 0), vol: 0.5},
      {sfx: 'tock', at: S('s4', 30), vol: 0.45},
      {sfx: 'whoosh-down', at: Wd('s5', 'trou') - 6, vol: 0.5},
      {sfx: 'gameover', at: Wd('s5', 'épuisé') - 4, vol: 0.35},
      {sfx: 'magic', at: Wd('s6', 'Déconseillé') - 6, vol: 0.45},
      {sfx: 'stinger', at: Wd('s7', 'oublié') - 2, vol: 0.35},
      {sfx: 'success', at: Wd('s7', 'sommeil') - 4, vol: 0.45},
    ];
  },
  poster: (tl) => at(tl).Wd('s6', 'Déconseillé', 0, 16),
};

/* =====================================================================
 * SUITE B — « Juste dix minutes »
 * =================================================================== */
const B1Launch: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const jeu = Wd('s1', 'jeu');
  const dix = Wd('s1', 'dix');
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s1') - 10, {x: 680, y: 580, z: 1.3}], [E('s1') + 10, {x: 660, y: 560, z: 1.55}]]}>
        <BedroomLeo mood="lamp" clock="21:30" desk={false} />
        <LeoAtDesk
          p={{
            expr: exprKeys(f, [[0, 'worried'], [jeu, 'smile'], [dix, 'smirk']]),
            pose: f > Wd('s1', 'lance') - 8 ? P_PHONE_DESK : P_DESK,
            holdR: f > Wd('s1', 'lance') - 8 ? <PhoneShape w={44} h={80} glow={f > jeu - 4 ? 1.4 : 0.5} screen={f > jeu - 4 ? '#FF3CAC' : '#5CE1FF'} /> : undefined,
            look: [0.4, 0.5],
            skinTint: f > jeu ? '#FF3CAC' : undefined,
            skinTintAmt: 0.08,
          }}
          desk={{book: 'closed', phone: false}}
        />
      </Camera>
      <TimeTag text="21 h 30" at={S('s1') - 4} icon="clock" dur={70} />
      <Stopwatch x={1500} y={380} at={dix - 4} text="10 min" />
    </AbsoluteFill>
  );
};

const B2Game: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const une = Wd('s2', 'Une');
  const autre = Wd('s2', 'autre');
  const disp = Wd('s2', 'disparu');
  const inst = Wd('s2', 'pour');
  const stress = lerp(f, S('s2'), disp + 6, 0.85, 0.08);
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s2') - 10, {z: 1.05}], [E('s2') + 10, {z: 1.2}]]} drift={0.8}>
        <NeonWorld />
      </Camera>
      <Tint c="#140A33" o={0.2} />
      <GameCard x={560} y={420} at={une - 4} title="PARTIE 1" sub="Victoire !" color="#3DDC97" icon={<PlayBtn />} r={-4} />
      <GameCard x={1300} y={640} at={autre - 4} title="PARTIE 2" sub="Série : 3 victoires" color="#FFD166" icon={<Flame />} r={3} />
      <AbsoluteFill style={{left: 0, top: 0}}>
        <Meter x={80} y={80} value={stress} label={f > inst - 2 ? 'Stress… en pause ?' : 'Stress'} />
      </AbsoluteFill>
      {f > inst - 2 ? (
        <div style={{position: 'absolute', left: 640, top: 70, transform: `scale(${lerp(f, inst - 2, inst + 10, 0, 1, ease.back)})`}}>
          <svg width={120} height={120} viewBox="-60 -60 120 120">
            <circle r={54} fill="#FFFFFF" />
            <rect x={-24} y={-28} width={16} height={56} rx={5} fill="#3B3F5C" />
            <rect x={8} y={-28} width={16} height={56} rx={5} fill="#3B3F5C" />
          </svg>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const B3Clock: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const rel = Wd('s3', 'relève');
  const h23 = Wd('s3', 'vingt-trois');
  const rien = Wd('s3', 'rien');
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s3') - 10, {x: 640, y: 560, z: 1.45}], [rien - 8, {x: 560, y: 680, z: 1.9}], [E('s3') + 10, {x: 560, y: 690, z: 2.0}]]}>
        <BedroomLeo mood="night" clock="23:00" desk={false} />
        <LeoAtDesk
          p={{
            expr: exprKeys(f, [[0, 'happy'], [rel - 2, 'shock'], [h23 + 4, 'scared'], [rien, 'worried']]),
            pose: f < rel ? P_PHONE_DESK : P_DESK,
            holdR: f < rel ? <PhoneShape w={44} h={80} glow={1.2} screen="#FF3CAC" /> : undefined,
            look: f < rel ? [0.4, 0.5] : [0.9, -0.2],
          }}
          desk={{book: 'closed', note: true, phone: f < rel ? false : 0.8}}
        />
      </Camera>
      {f > h23 - 6 ? (
        <div style={{position: 'absolute', left: 1500, top: 300, transform: `scale(${lerp(f, h23 - 6, h23 + 8, 0, 1.3, ease.back)}) rotate(4deg)`}}>
          <svg width={1} height={1} style={{overflow: 'visible'}}>
            <DigitalClock text="23:00" />
          </svg>
        </div>
      ) : null}
      {f > rien - 2 ? <KText text="Rien révisé !" x={W / 2} y={140} at={rien - 2} size={100} color="#FF4D4D" stroke="#FFFFFF" /> : null}
    </AbsoluteFill>
  );
};

const B4Storm: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const rev = Wd('s4', 'revient');
  const enc = Wd('s4', 'Encore');
  const cs = f < enc ? lerp(f, rev - 8, rev + 8, 0.3, 0.85, ease.back) : lerp(f, enc - 4, enc + 10, 0.85, 1.2, ease.back);
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s4') - 10, {x: 620, y: 540, z: 1.4}], [rev, {x: 620, y: 500, z: 1.35}], [E('s4') + 10, {x: 620, y: 470, z: 1.3}]]}>
        <BedroomLeo mood="night" clock="23:05" desk={false} />
        <LeoAtDesk p={{expr: exprKeys(f, [[0, 'worried'], [rev, 'scared']]), pose: P_HEAD, breathe: 3, tilt: Math.sin(f * 0.9) * 2}} desk={{book: 'closed', note: true, phone: 0.8}} />
      </Camera>
      <Tint c="#0B0820" o={lerp(f, rev - 8, rev + 10, 0, 0.35)} />
      {f > rev - 8 ? <StormCloud x={W / 2 - 20} y={250 + (cs - 1) * 40} s={cs} /> : null}
      {f > enc - 6 ? <PulseVignette bpm={140} amt={1} /> : null}
      <Meter x={80} y={80} value={lerp(f, S('s4'), enc + 10, 0.2, 1.15)} label="Stress" />
    </AbsoluteFill>
  );
};

const B5Scroll: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const lit = S('s5');
  const def = Wd('s5', 'défiler');
  const minuit = Wd('s5', 'minuit');
  const mins = Math.floor(lerp(f, lit, minuit, 30, 75));
  const clock = `${mins >= 60 ? '00' : '23'}:${String(mins % 60).padStart(2, '0')}`;
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s5') - 10, {x: 1250, y: 470, z: 1.4}], [def - 6, {x: 1180, y: 450, z: 1.6}], [E('s5') + 10, {x: 1160, y: 450, z: 1.65}]]}>
        <BedroomLeo mood="phone" clock={clock} />
        <LeoInBed p={{expr: exprKeys(f, [[0, 'worried'], [def, 'tired']]), pose: f > def - 10 ? PHONE_LOW : undefined, look: f > def - 10 ? [0.1, 0.7] : [0, -0.5]}} phone={f > def - 10} glow={1} />
      </Camera>
      {f > def - 6 ? (
        <BigPhone x={1520} y={560} w={420} h={760} r={5} s={lerp(f, def - 6, def + 8, 0.4, 1, ease.back)} glow="#5CE1FF">
          <Feed t0={def} />
        </BigPhone>
      ) : null}
      <TimeTag text={f > minuit - 4 ? 'Plus de minuit…' : 'Dans son lit'} at={S('s5') - 4} icon="moon" dur={E('s5') - S('s5') + 20} />
    </AbsoluteFill>
  );
};

const B6Pause: React.FC = () => {
  const {S, Wd, f} = useShot();
  const comp = Wd('s6', 'comprend') - 8;
  const ecran = Wd('s6', 'l’écran');
  const disp = Wd('s6', 'disparaître');
  const pause = Wd('s6', 'pause');
  const phoneY = f < disp ? lerp(f, ecran - 8, ecran + 6, 1400, 560, ease.out) : lerp(f, disp, disp + 14, 560, 1500, ease.in);
  return (
    <AbsoluteFill>
      {f < comp ? (
        <Camera keys={[[S('s6') - 10, {x: 960, y: 560, z: 1.25}], [comp, {x: 960, y: 540, z: 1.45}]]}>
          <Classroom board="controle" />
          <Layer>
            <Character id="leo" x={960} y={1000} face={1} sit s={0.95} expr={exprKeys(f, [[0, 'tired'], [Wd('s6', 'difficile'), 'worried']])} pose={P_HEAD} breathe={2} />
            <Desk x={960} y={790} w={420} paper />
            <Sweat x={1040} y={470} />
          </Layer>
        </Camera>
      ) : (
        <AbsoluteFill>
          <SoftBg c1="#C9D3E6" c2="#7D8BA8" shapes={['#FFFFFF']} seed="pause" />
          <StormCloud x={W / 2} y={470} s={lerp(f, comp, comp + 14, 0.5, 1.15, ease.back)} pause={lerp(f, pause - 4, pause + 10, 0, 1, ease.back)} />
          {f > ecran - 8 && f < disp + 16 ? (
            <div style={{position: 'absolute', left: W / 2, top: phoneY, transform: 'translate(-50%, -50%)', zIndex: 80}}>
              <BigPhone x={0} y={0} w={520} h={900} glow="#FF3CAC">
                <NeonWorld />
              </BigPhone>
            </div>
          ) : null}
        </AbsoluteFill>
      )}
      {f > Wd('s6', 'difficile') - 4 && f < comp ? <KText text="Difficile…" x={1470} y={560} at={Wd('s6', 'difficile') - 4} size={96} color="#FFFFFF" stroke="#1C2654" rot={-4} /> : null}
      {f > disp + 6 ? <KText text="Le stress est toujours là…" x={W / 2} y={120} at={disp + 6} size={80} color="#FFFFFF" stroke="#3B3F5C" /> : null}
      <MoralPanel at={Wd('s6', 'pause') + 14} lines={['Un écran ne fait pas disparaître le stress :', 'il le met juste en pause.']} skill="emotions" y={H * 0.76} />
    </AbsoluteFill>
  );
};

export const CH3_B: VideoDef = {
  id: 'ch3-b',
  opts: {lead: 3.8, tail: 4.0},
  shots: (tl) => {
    const {S} = at(tl);
    return [
      suiteTitle('B'),
      {from: S('s1', -8), render: () => <B1Launch />, enter: {type: 'circle', color: C.B}},
      {from: S('s2', -6), render: () => <B2Game />, enter: {type: 'zoom'}},
      {from: S('s3', -6), render: () => <B3Clock />, enter: {type: 'whip', dir: 'left'}},
      {from: S('s4', -6), render: () => <B4Storm />, enter: {type: 'flash', color: '#FFFFFF'}},
      {from: S('s5', -8), render: () => <B5Scroll />, enter: {type: 'fade', d: 16}},
      {from: S('s6', -8), render: () => <B6Pause />, enter: {type: 'wipe', color: '#C9D3E6'}},
    ];
  },
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'game', from: 0, to: S('s3', 0), vol: 0.8, fadeIn: 10, fadeOut: 20},
      {track: 'stress', from: S('s3', -10), to: S('s5', 0), vol: 0.8, fadeIn: 10, fadeOut: 20},
      {track: 'night', from: S('s5', -10), to: S('s6', 0), vol: 0.85, fadeIn: 20, fadeOut: 20},
      {track: 'regret', from: S('s6', -10), to: tl.duration, vol: 0.8, fadeIn: 20, fadeOut: 40},
    ];
  },
  sfx: (tl) => {
    const {Wd} = at(tl);
    return [
      {sfx: 'whoosh', at: 4, vol: 0.4},
      {sfx: 'blip', at: Wd('s1', 'jeu') - 4, vol: 0.5},
      {sfx: 'tick', at: Wd('s1', 'dix') - 4, vol: 0.5},
      {sfx: 'coin', at: Wd('s2', 'Une') - 4, vol: 0.45},
      {sfx: 'levelup', at: Wd('s2', 'autre') - 4, vol: 0.45},
      {sfx: 'boom', at: Wd('s3', 'vingt-trois') - 6, vol: 0.45},
      {sfx: 'stinger', at: Wd('s3', 'rien') - 2, vol: 0.4},
      {sfx: 'heartbeat', at: Wd('s4', 'revient') - 4, vol: 0.65},
      {sfx: 'heartbeat', at: Wd('s4', 'Encore') - 4, vol: 0.7},
      {sfx: 'notif', at: Wd('s5', 'défiler') - 6, vol: 0.4},
      {sfx: 'tock', at: Wd('s5', 'minuit') - 2, vol: 0.5},
      {sfx: 'whoosh', at: Wd('s6', 'l’écran') - 8, vol: 0.4},
      {sfx: 'whoosh-down', at: Wd('s6', 'disparaître'), vol: 0.4},
      {sfx: 'pop', at: Wd('s6', 'pause') - 4, vol: 0.5},
      {sfx: 'ding', at: Wd('s6', 'pause') + 14, vol: 0.45},
    ];
  },
  poster: (tl) => at(tl).Wd('s4', 'Encore', 0, 12),
};

/* =====================================================================
 * SUITE C — parler à sa mère
 * =================================================================== */
const MAMAN_SIT = SALON_FLOOR + 227;
const LEO_SIT = SALON_FLOOR + 14;
const P_READ: Pose = {R: [32, -103], L: [32, -103]};
const P_LAP: Pose = {R: [16, -112], L: [16, -112]};

/** Table basse au premier plan : cache les jambes des personnes assises sur le canapé. */
const CoffeeTable: React.FC<{x?: number; w?: number; book?: number; bookX?: number}> = ({x = 960, w = 720, book = 0, bookX = 1140}) => {
  const {f} = useShot();
  const l = x - w / 2;
  const mx = x - w / 2 + 120;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <rect x={l + 34} y={900} width={28} height={190} fill="#5A3820" />
      <rect x={l + w - 62} y={900} width={28} height={190} fill="#5A3820" />
      <rect x={l + 12} y={868} width={w - 24} height={58} rx={8} fill="#6B4226" />
      <rect x={l} y={840} width={w} height={34} rx={12} fill="#8A5A3B" />
      <rect x={l + 10} y={840} width={w - 20} height={9} rx={4} fill="#A8744F" />
      {/* tasse fumante */}
      <g transform={`translate(${mx} 840)`}>
        <path d="M 30 -48 q 26 0 26 20 q 0 20 -26 20" stroke="#FFFFFF" strokeWidth={9} fill="none" />
        <rect x={-30} y={-62} width={62} height={62} rx={12} fill="#FFFFFF" />
        <rect x={-30} y={-62} width={62} height={14} rx={6} fill="#E9C46A" />
        {[0, 1].map((i) => {
          const ph = ((f + i * 22) % 44) / 44;
          return <path key={i} d={`M ${-8 + i * 16} ${-74 - ph * 40} q 10 -12 0 -24 q -10 -12 0 -24`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.55 * (1 - ph)} />;
        })}
      </g>
      {book > 0 ? (
        <g transform={`translate(${bookX} 840) scale(${book})`}>
          <rect x={-96} y={-30} width={192} height={30} rx={6} fill="#9B5DE5" />
          <rect x={-88} y={-24} width={176} height={14} rx={3} fill="#FFF8E7" />
          <rect x={-96} y={-8} width={192} height={8} rx={3} fill="#7B3FC4" />
        </g>
      ) : null}
    </svg>
  );
};

const C12: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const arrive = Wd('s1', 'salon') + 10;
  const lx = lerp(f, S('s1') - 10, arrive, 60, 470, (t) => t);
  const walking = f < arrive - 2;
  const cam: CamPos = {x: 800, y: 500, z: 1.2};
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s1') - 10, {x: 780, y: 540, z: 1.04}], [S('s2') - 12, cam], [E('s2') + 10, cam]]}>
        <Salon night lamp />
        <Layer>
          <Character id="maman" x={1080} y={MAMAN_SIT} face={-1} sit expr={exprKeys(f, [[0, 'smile'], [S('s2'), 'surprised'], [S('s2') + 30, 'caring']])} pose={P_READ} holdR={<Book c="#9B5DE5" title="ROMAN" />} look={f < S('s2') ? [0, 0.8] : [-0.8, 0.1]} />
          <Character id="leo" x={lx} y={SALON_FLOOR} face={1} walk={walking ? f / 13 : undefined} expr={exprKeys(f, [[0, 'worried'], [S('s2'), 'sad']])} pose={f > S('s2') ? P_LAP : 'idle'} look={[0.8, -0.3]} />
        </Layer>
        <Layer>
          <CoffeeTable />
        </Layer>
      </Camera>
      <TimeTag text="21 h 35 · au salon" at={S('s1') - 4} icon="clock" dur={80} />
      <Say seg="s2" who="leo" x={470} y={SALON_FLOOR} cam={cam} side="right" w={760} dx={10} />
    </AbsoluteFill>
  );
};

const C3Sit: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const pose = Wd('s3', 'pose') - 2;
  const sit = Wd('s3', 'assoit') - 4;
  const mx = lerp(f, sit, sit + 22, 1080, 900, ease.inOut);
  const hop = f > sit && f < sit + 22 ? -Math.sin(((f - sit) / 22) * Math.PI) * 14 : 0;
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s3') - 10, {x: 860, y: 490, z: 1.2}], [E('s3') + 10, {x: 810, y: 480, z: 1.28}]]}>
        <Salon night lamp />
        <Layer>
          <Character id="leo" x={700} y={LEO_SIT} face={1} sit expr={exprKeys(f, [[0, 'sad'], [sit + 20, 'worried']])} pose={P_LAP} look={[0.7, 0]} />
          <Character id="maman" x={mx} y={MAMAN_SIT} face={-1} sit expr="caring" pose={f < pose ? P_READ : P_LAP} holdR={f < pose ? <Book c="#9B5DE5" title="ROMAN" /> : undefined} bob={hop} look={f < pose ? [-0.6, 0.6] : [-0.7, 0.2]} />
        </Layer>
        <Layer>
          <CoffeeTable book={f < pose ? 0 : lerp(f, pose, pose + 8, 0.5, 1, ease.back)} />
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

const C45Breathe: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const insp = Wd('s4', 'Inspire');
  const souf = Wd('s4', 'souffle');
  const t5 = S('s5');
  const ral = Wd('s5', 'ralentit');
  const keys: [number, number][] = [
    [insp - 6, 0],
    [souf - 2, 1],
    [t5 + 6, 0],
    [t5 + 56, 1],
    [t5 + 106, 0],
    [t5 + 156, 1],
  ];
  const k = breathK(f, keys);
  const idx = keys.findIndex(([t]) => f < t);
  const lab = idx === -1 || idx % 2 === 1 ? 'Inspire…' : 'Souffle…';
  const bpm = Math.round(lerp(f, t5, ral + 10, 118, 76));
  const cam: CamPos = {x: 800, y: 470, z: 1.25};
  const pan = lerp(f, t5 - 26, t5 - 4, 0, 1, ease.inOut);
  const calm = {browY: 0, browA: -0.2, eyeOpen: 0.15, eyeSmile: 0.3, mouthCurve: 0.2, mouthOpen: 0, mouthW: 0.5, teeth: 0, blush: 0.2, bags: 0, skew: 0};
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s4') - 10, cam], [t5 - 26, cam], [t5 - 4, {x: 1130, y: 490, z: 1.12}], [E('s5') + 10, {x: 1150, y: 495, z: 1.1}]]}>
        <Salon night lamp />
        <Layer>
          <Character id="leo" x={700} y={LEO_SIT} face={1} sit expr={exprKeys(f, [[0, 'worried'], [insp, calm], [ral, 'smile']])} pose={P_LAP} breathe={0.3} bob={-k * 9} look={[0.6, 0]} />
          <Character id="maman" x={900} y={MAMAN_SIT} face={-1} sit expr={exprKeys(f, [[0, 'caring'], [insp, calm], [ral, 'smile']])} pose={P_LAP} breathe={0.3} bob={-k * 9} look={[-0.7, 0.2]} />
        </Layer>
        <Layer>
          <CoffeeTable book={1} />
        </Layer>
      </Camera>
      <Say seg="s4" who="maman" x={900} y={MAMAN_SIT} cam={cam} side="left" w={900} dx={-20} size={44} />
      {f > insp - 10 ? (
        <BreathCircle x={lerp(pan, 0, 1, 1590, 1420)} y={lerp(pan, 0, 1, 610, 500)} k={k} label={lab} s={lerp(f, insp - 10, insp + 2, 0.3, 0.72, ease.back) * lerp(pan, 0, 1, 1, 1.55)} />
      ) : null}
      {f > t5 + 10 ? (
        <div style={{position: 'absolute', left: 1640, top: 860, display: 'flex', alignItems: 'center', gap: 16, transform: `scale(${lerp(f, t5 + 10, t5 + 22, 0, 1, ease.back)})`}}>
          <svg width={110} height={110} viewBox="-60 -60 120 120" style={{overflow: 'visible'}}>
            <g transform="scale(0.8)">
              <HeartIcon bpm={bpm} />
            </g>
          </svg>
          <div style={{fontFamily: F.title, fontSize: 64, color: '#FFFFFF', textShadow: outline('#B4235A', 6, 5), paddingTop: 8}}>{bpm}</div>
        </div>
      ) : null}
      {f > ral - 4 ? <KText text="Le cœur ralentit" x={1420} y={130} at={ral - 4} size={74} color="#FFFFFF" stroke="#0F766E" /> : null}
    </AbsoluteFill>
  );
};

const C6Plan: React.FC = () => {
  const {Wd, f} = useShot();
  const trente = Wd('s6', 'trente');
  const piz = Wd('s6', 'pizzas');
  const des = Wd('s6', 'dessinées');
  const frac = Wd('s6', 'fractions');
  const pz = (t: number, x: number, y: number, parts: number, hi: number, label: string, r: number) => {
    if (f < t) return null;
    const k = lerp(f, t, t + 12, 0, 1, ease.back);
    return (
      <g transform={`translate(${x} ${y}) scale(${k}) rotate(${r})`}>
        <Pizza r={150} parts={parts} highlight={hi} />
        {f > frac - 4 ? (
          <text x={0} y={232} textAnchor="middle" fontFamily={F.hand} fontWeight={700} fontSize={84} fill="#B42318" opacity={lerp(f, frac - 4, frac + 6, 0, 1)} transform={`rotate(${-r} 0 200)`}>
            {label}
          </text>
        ) : null}
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <Notebook />
      <div style={{position: 'absolute', left: 0, top: 0, transform: 'scale(1.32)', transformOrigin: '0 0'}}>
        <Checklist
          x={440}
          y={70}
          w={700}
          rot={-2}
          title="Notre plan"
          color="#2FA84F"
          items={[
            {text: '30 min : revoir l’essentiel', at: trente - 4},
            {text: 'Les fractions en pizzas', at: piz - 4},
          ]}
        />
      </div>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {pz(piz - 4, 1250, 360, 2, 1, '1/2', -6)}
        {pz(des - 2, 1640, 330, 4, 1, '1/4', 5)}
        {pz(des + 10, 1450, 720, 4, 3, '3/4', -3)}
      </svg>
      <Stopwatch x={330} y={840} at={trente - 6} text="30:00" c="#2FA84F" />
      <Layer>
        <Character id="leo" x={760} y={1420} s={1.15} face={1} expr={exprKeys(f, [[0, 'thinking'], [piz, 'happy']])} pose="idle" look={[0.6, -0.6]} />
        <Character id="maman" x={980} y={1560} s={1.0} face={-1} expr="smile" pose="idle" look={[-0.3, -0.6]} />
      </Layer>
    </AbsoluteFill>
  );
};

/** Léo endormi, allongé : seule la tête dépasse de la couette. */
const LeoAsleep: React.FC<{tilt?: number}> = ({tilt = -16}) => {
  const {f} = useShot();
  const br = Math.sin(f * 0.07) * 5;
  return (
    <Layer depth={0.9}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 4000, height: 700, overflow: 'hidden'}}>
        <Character id="leo" x={1262} y={1062} face={1} hideLegs expr="sleep" tilt={tilt} breathe={0} look={[0, 0]} />
      </div>
      <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={`M 1130 700 Q 1240 664 1360 676 Q 1520 ${612 - br} 1700 ${630 - br * 0.5} Q 1840 640 1925 660 L 1925 772 L 1130 772 Z`} fill="#FFC233" />
        <path d={`M 1130 700 Q 1240 664 1360 676 Q 1520 ${612 - br} 1700 ${630 - br * 0.5} Q 1840 640 1925 660 L 1925 682 Q 1840 662 1700 ${652 - br * 0.5} Q 1520 ${634 - br} 1360 698 Q 1240 688 1130 722 Z`} fill="#FF8A3D" />
        <path d="M 1420 712 Q 1540 690 1660 706" stroke="#E0A520" strokeWidth={6} fill="none" opacity={0.6} />
      </svg>
    </Layer>
  );
};

const C7Sleep: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const cer = Wd('s7', 'cerveau');
  const ret = Wd('s7', 'retenir');
  const toks = ['1/2', '1/4', '3/4'];
  const bx = 600;
  const by = 330;
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s7') - 10, {x: 1360, y: 520, z: 1.25}], [E('s7') + 10, {x: 1380, y: 520, z: 1.32}]]}>
        <BedroomLeo mood="night" clock="22:00" />
        <LeoAsleep />
        <Layer depth={0.9}>
          <Zzz x={1390} y={430} />
        </Layer>
      </Camera>
      <TimeTag text="22 h · au lit" at={S('s7') - 4} icon="moon" dur={80} />
      <IconThought x={bx} y={by} at={cer - 8} tail="right" c="#E0E7FF" s={1.75}>
        <g transform="translate(0 -6) scale(0.62)">
          <Brain mode="sleep" />
        </g>
      </IconThought>
      {f > cer - 6 ? (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 70}}>
          {toks.map((t, i) => {
            const t0 = ret - 8 + i * 9;
            if (f < t0) return null;
            const p = lerp(f, t0, t0 + 24, 0, 1, ease.inOut);
            const x0 = 900;
            const y0 = 520;
            const x = x0 + (bx - x0) * p;
            const y = y0 + (by - y0) * p - Math.sin(p * Math.PI) * 110;
            return (
              <text key={t} x={x} y={y} textAnchor="middle" fontFamily={F.title} fontSize={70 * (1 - p * 0.6)} fill="#FFE45C" stroke="#141B3D" strokeWidth={8} paintOrder="stroke" opacity={p > 0.95 ? 0 : 1}>
                {t}
              </text>
            );
          })}
        </svg>
      ) : null}
      {f > ret + 14 ? <Sparkles x={bx} y={by} r={230} n={10} c="#FFE45C" start={ret + 14} /> : null}
      {f > ret - 4 ? <KText text="Le cerveau range ce qu’il a appris" x={W / 2} y={970} at={ret - 4} size={70} color="#FFFFFF" stroke="#141B3D" /> : null}
    </AbsoluteFill>
  );
};

const C8Proud: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const parf = Wd('s8', 'parfait');
  const fier = Wd('s8', 'fier');
  const gerer = Wd('s8', 'gérer');
  const hero = f >= fier - 4;
  return (
    <AbsoluteFill>
      {!hero ? (
        <>
          <Camera keys={[[S('s8') - 10, {x: 960, y: 560, z: 1.2}], [parf - 6, {x: 960, y: 540, z: 1.3}], [fier, {x: 900, y: 540, z: 1.38}]]}>
            <Classroom board="controle" />
            <Layer>
              <Character id="kid1" x={560} y={1000} face={1} sit expr="thinking" s={0.95} pose={P_DESK} />
              <Desk x={560} y={790} w={380} paper />
              <Character id="leo" x={960} y={1000} face={1} sit s={0.95} expr={exprKeys(f, [[0, 'determined'], [parf, 'thinking']])} pose={P_DESK} />
              <Desk x={960} y={790} w={420} paper />
              <Character id="kid3" x={1360} y={1000} face={-1} sit expr="neutral" s={0.95} pose={P_DESK} />
              <Desk x={1360} y={790} w={380} paper />
            </Layer>
          </Camera>
          <TimeTag text="Le lendemain · contrôle" at={S('s8') - 4} icon="calendar" dur={70} />
          <Tint c="#1B1530" o={lerp(f, parf - 6, parf + 6, 0, 0.35)} />
          {f > parf - 6 ? (
            <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              <g transform={`translate(1340 560) scale(${lerp(f, parf - 6, parf + 8, 0.3, 2.0, ease.back)}) rotate(4)`}>
                <TestSheet comment={'Pas parfait…\nmais calme !'} />
              </g>
            </svg>
          ) : null}
        </>
      ) : (
        <AbsoluteFill>
          <SpotBg c="#FF9F1C" spot="#FFF3B0" x={W / 2} y={430} />
          <Sun x={W / 2} y={420} at={fier - 4} s={2.3} />
          <Character id="leo" x={W / 2} y={1200} s={1.3} face={1} expr="proud" pose={poseKeys(f, [[0, {R: [40, 160], L: [9, 4]}], [gerer - 4, 'cheer']])} hands={{R: 'thumb', L: 'fist'}} bob={f > gerer - 4 ? -Math.abs(Math.sin((f - gerer) * 0.3)) * 16 : 0} />
          <Confetti start={fier} n={60} seed="c3c" />
          {[
            {id: 'aide' as const, x: 360, t: fier + 8},
            {id: 'emotions' as const, x: 1560, t: gerer - 6},
          ].map((b) =>
            f > b.t ? (
              <div key={b.id} style={{position: 'absolute', left: b.x, top: lerp(f, E('s8') + 2, E('s8') + 16, 560, 360, ease.inOut), transform: `translate(-50%, -50%) scale(${lerp(f, b.t, b.t + 14, 0, 1, ease.back)})`}}>
                <PowerBadge id={b.id} size={190} glow={1} />
              </div>
            ) : null,
          )}
          <KText text="Fier de lui !" x={W / 2} y={120} at={fier - 2} size={110} color="#FFFFFF" stroke="#6B3A00" />
        </AbsoluteFill>
      )}
      <MoralPanel at={E('s8') + 10} lines={['Parler de son stress à un adulte, ça aide.', 'Respirer, s’organiser, dormir : le trio anti-stress !']} skill="aide" y={H * 0.74} />
    </AbsoluteFill>
  );
};

export const CH3_C: VideoDef = {
  id: 'ch3-c',
  opts: {lead: 3.8, tail: 4.6},
  shots: (tl) => {
    const {S} = at(tl);
    return [
      suiteTitle('C'),
      {from: S('s1', -8), render: () => <C12 />, enter: {type: 'circle', color: C.C}},
      {from: S('s3', -8), render: () => <C3Sit />, enter: {type: 'push', dir: 'left'}},
      {from: S('s4', -6), render: () => <C45Breathe />, enter: {type: 'zoom'}},
      {from: S('s6', -8), render: () => <C6Plan />, enter: {type: 'wipe', color: '#FFFDF5'}},
      {from: S('s7', -8), render: () => <C7Sleep />, enter: {type: 'fade', d: 16}},
      {from: S('s8', -8), render: () => <C8Proud />, enter: {type: 'circle', color: C.sun}},
    ];
  },
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'tension', from: 0, to: S('s3', 0), vol: 0.6, fadeIn: 10, fadeOut: 30},
      {track: 'calm', from: S('s3', -20), to: S('s8', 0), vol: 0.8, fadeIn: 30, fadeOut: 30},
      {track: 'triumph', from: S('s8', -20), to: tl.duration, vol: 0.75, fadeIn: 20, fadeOut: 40},
    ];
  },
  sfx: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {sfx: 'whoosh', at: 4, vol: 0.4},
      {sfx: 'pop', at: Wd('s3', 'pose') - 2, vol: 0.4},
      {sfx: 'wind', at: Wd('s4', 'Inspire') - 6, vol: 0.4},
      {sfx: 'wind', at: S('s5', 0), vol: 0.35},
      {sfx: 'ding', at: Wd('s6', 'trente') - 4, vol: 0.45},
      {sfx: 'pop', at: Wd('s6', 'pizzas') - 4, vol: 0.45},
      {sfx: 'pop', at: Wd('s6', 'dessinées') - 2, vol: 0.45},
      {sfx: 'pop', at: Wd('s6', 'dessinées') + 10, vol: 0.45},
      {sfx: 'magic', at: Wd('s7', 'cerveau') - 6, vol: 0.4},
      {sfx: 'sparkle', at: Wd('s7', 'retenir'), vol: 0.45},
      {sfx: 'success', at: Wd('s8', 'fier') - 2, vol: 0.5},
      {sfx: 'applause', at: Wd('s8', 'fier') + 10, vol: 0.3},
    ];
  },
  poster: (tl) => at(tl).Wd('s5', 'ralentit', 0, 10),
};

export const CH3_DEFS = [CH3_SITUATION, CH3_A, CH3_B, CH3_C];

void Knot;
void CLASS_FLOOR;
void Prop;
void Magnifier;
void P_DRINK;
void Glitch;
void FactCard;
void SoftBg;
