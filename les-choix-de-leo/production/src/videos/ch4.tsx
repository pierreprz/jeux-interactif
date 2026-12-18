import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {VideoDef, at, useShot, lerp, Say, CamPos, scr, Mini} from './common';
import {Camera, Layer} from '../kit/stage';
import {Character, CharacterProps, DIMS, EXPR, Expr, exprKeys, poseKeys, Pose} from '../kit/Character';
import {ChristmasDining, XmasTable, XMAS_TABLE_Y, SnowyHouse, SNOW_FLOOR} from '../kit/sets-xmas';
import {SoftBg, SpotBg} from '../kit/sets-fx';
import {ChapterTitle, SuiteTitle, ThemeIcon} from '../kit/titles';
import {Checklist, KText, Meter, MoralPanel, NameTag, PowerBadge, QuestionOverlay, TimeTag, outline} from '../kit/ui';
import {Confetti, Dizzy, Floaters, PulseVignette, Sparkles, SpeedLines, Sweat, Tint} from '../kit/fx';
import {Basketball, Brain, ChampagneBottle, CiderBottle, Coupe, JuiceBottle, Mocktail, Tumbler} from '../kit/props';
import {Glow} from '../kit/scenery';
import {Signal, IconThought} from './ch3';
import {CHAPTERS} from '../story/story';
import {C, F, H, W, alpha, ease} from '../theme';

const CH = CHAPTERS[3];
const CHAP = `Chapitre 4 — ${CH.title}`;
type CP = Partial<CharacterProps>;

/* =====================================================================
 * La tablée de Noël
 * =================================================================== */
type Who = 'mamie' | 'papa' | 'maman' | 'lily' | 'leo' | 'fred' | 'lucas';
const ORDER: Who[] = ['mamie', 'papa', 'maman', 'lily', 'leo', 'fred', 'lucas'];
/** Places à table : x, « sol » du personnage assis, sens du regard, hauteur gagnée en s'asseyant. */
const SEAT: Record<Who, {x: number; y: number; face: 1 | -1; raise: number; head: number}> = {
  mamie: {x: 140, y: 1265, face: 1, raise: 124, head: 513},
  papa: {x: 360, y: 1302, face: 1, raise: 135, head: 483},
  maman: {x: 580, y: 1302, face: 1, raise: 135, head: 483},
  lily: {x: 770, y: 1000, face: 1, raise: 54, head: 594},
  leo: {x: 940, y: 1089, face: 1, raise: 72, head: 559},
  fred: {x: 1300, y: 1302, face: -1, raise: 135, head: 451},
  lucas: {x: 1580, y: 1260, face: -1, raise: 123, head: 509},
};
/** y à passer à <Say> pour une personne assise. */
const sayY = (w: Who) => SEAT[w].y - SEAT[w].raise;
const NAMES: Record<Who, string> = {mamie: 'Mamie', papa: 'Papa', maman: 'Maman', lily: 'Lily', leo: 'Léo', fred: 'Tonton Fred', lucas: 'Lucas'};

/** Poses calculées pour la table. */
const P_OFFER: Pose = {R: [30, 45], L: [9, 4]}; // Fred pousse la coupe vers Léo (main au niveau de la table)
const P_HOLD: Pose = {R: [12, -118], L: [18, -40]};
const P_TOAST: Pose = {R: [70, 150], L: [18, -40]};
const P_UP_L: Pose = {R: [9, 4], L: [150, 175]}; // bras gauche levé (bouteille)
const clapPose = (f: number): Pose => (Math.floor(f / 4) % 2 === 0 ? {R: [16, -112], L: [16, -112]} : {R: [34, -92], L: [34, -92]});

/** Les sept convives assis (sans jambes : la nappe les cache). */
const Family: React.FC<{p?: Partial<Record<Who, CP>>; hide?: Who[]}> = ({p = {}, hide = []}) => (
  <Layer>
    {ORDER.filter((w) => !hide.includes(w)).map((w) => {
      const s = SEAT[w];
      return <Character key={w} id={w} x={s.x} y={s.y} face={s.face} sit hideLegs expr="smile" {...p[w]} />;
    })}
  </Layer>
);

/** Petite étiquette de prénom (repère monde, au-dessus d'une tête). */
const NamePill: React.FC<{who: Who; at: number; out?: number}> = ({who, at: t, out = 1e9}) => {
  const {f} = useShot();
  if (f < t || f > out + 10) return null;
  const k = lerp(f, t, t + 10, 0, 1, ease.back) * lerp(f, out, out + 10, 1, 0);
  const s = SEAT[who];
  const top = s.head - (who === 'lily' ? 98 : who === 'leo' ? 112 : 104) - 70;
  return (
    <div style={{position: 'absolute', left: s.x, top, transform: `translate(-50%, -50%) scale(${k})`, zIndex: 40}}>
      <div style={{background: '#FFFFFF', border: `5px solid ${CH.color}`, borderRadius: 30, padding: '6px 22px 2px', fontFamily: F.title, fontSize: 38, color: '#1B1530', whiteSpace: 'nowrap', boxShadow: '0 8px 18px rgba(0,0,0,0.25)'}}>{NAMES[who]}</div>
    </div>
  );
};

/** Bûche de Noël. */
const Log: React.FC<{x: number; s?: number}> = ({x, s = 0.8}) => (
  <g transform={`translate(${x} ${XMAS_TABLE_Y + 4}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={170} ry={18} fill="#E9ECEF" />
    <rect x={-140} y={-80} width={280} height={84} rx={40} fill="#6B3A1E" />
    <ellipse cx={140} cy={-38} rx={20} ry={42} fill="#8A5230" />
    <path d="M -120 -60 Q -60 -76 0 -60 Q 60 -44 120 -62" stroke="#4A2611" strokeWidth={6} fill="none" />
    <path d="M -60 -90 l 14 -20 l 14 20 Z M 30 -86 l 10 -16 l 10 16 Z" fill="#1B7F5A" />
    <circle cx={-40} cy={-92} r={8} fill="#D62828" />
    <circle cx={-26} cy={-90} r={7} fill="#D62828" />
    <path d="M -100 -78 q 20 14 40 0 q 20 14 40 0 q 20 14 40 0 q 20 14 40 0 q 20 14 40 0" stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.85} />
  </g>
);

const Candle: React.FC<{x: number}> = ({x}) => {
  const {f} = useShot();
  return (
    <g>
      <rect x={x - 12} y={XMAS_TABLE_Y - 110} width={24} height={110} rx={6} fill="#FFF3E0" />
      <Glow cx={x} cy={XMAS_TABLE_Y - 126} r={60} color="#FFB347" o={0.7} />
      <path d={`M ${x} ${XMAS_TABLE_Y - 146 + Math.sin(f * 0.6 + x) * 2} Q ${x + 9} ${XMAS_TABLE_Y - 128} ${x} ${XMAS_TABLE_Y - 116} Q ${x - 9} ${XMAS_TABLE_Y - 128} ${x} ${XMAS_TABLE_Y - 146 + Math.sin(f * 0.6 + x) * 2} Z`} fill="#FFD166" />
    </g>
  );
};

/** Table : nappe + vaisselle + objets selon le moment. */
const Table: React.FC<{bottle?: boolean; empties?: boolean; leoGlass?: boolean; mocktails?: Who[]; extra?: React.ReactNode}> = ({bottle = true, empties = true, leoGlass = true, mocktails = [], extra}) => (
  <Layer>
    <XmasTable x={860} w={2900} items={false} />
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {ORDER.map((w) => (
        <g key={w}>
          <ellipse cx={SEAT[w].x} cy={XMAS_TABLE_Y + 8} rx={w === 'lily' ? 54 : 70} ry={13} fill="#F1F5F9" stroke="#CBD5E1" strokeWidth={3} />
          <ellipse cx={SEAT[w].x} cy={XMAS_TABLE_Y + 6} rx={w === 'lily' ? 32 : 42} ry={7} fill="#E2E8F0" />
        </g>
      ))}
      <Log x={470} />
      <Candle x={250} />
      <Candle x={1760} />
      <g transform={`translate(700 ${XMAS_TABLE_Y + 4}) scale(0.8)`}>
        <Tumbler fill="#FB8500" level={0.7} />
      </g>
      {leoGlass ? (
        <g transform={`translate(870 ${XMAS_TABLE_Y + 4}) scale(0.8)`}>
          <Tumbler fill="#F4D35E" level={0.75} />
        </g>
      ) : null}
      <g transform={`translate(1110 ${XMAS_TABLE_Y + 4}) scale(0.72)`}>
        <JuiceBottle />
      </g>
      {bottle ? (
        <g transform={`translate(1440 ${XMAS_TABLE_Y + 4}) scale(0.8)`}>
          <ChampagneBottle />
        </g>
      ) : null}
      {empties
        ? [1670, 1715].map((x, i) => (
            <g key={x} transform={`translate(${x} ${XMAS_TABLE_Y + 4}) scale(0.85) rotate(${i ? 4 : -3})`}>
              <Coupe level={0.04} bubbles={false} />
            </g>
          ))
        : null}
      {mocktails.map((w) => (
        <g key={w} transform={`translate(${SEAT[w].x + (SEAT[w].face > 0 ? 92 : -92)} ${XMAS_TABLE_Y + 4}) scale(0.62)`}>
          <Mocktail />
        </g>
      ))}
      {extra}
    </svg>
  </Layer>
);

/** Salle à manger complète : décor + famille + table. */
const Diner: React.FC<{p?: Partial<Record<Who, CP>>; hide?: Who[]; table?: React.ComponentProps<typeof Table>}> = ({p, hide, table}) => (
  <>
    <ChristmasDining />
    <Family p={p} hide={hide} />
    <Table {...table} />
  </>
);

/** Jauge « pression » (repère écran). */
const Pressure: React.FC<{v: number; o?: number}> = ({v, o = 1}) => (
  <AbsoluteFill style={{opacity: o, zIndex: 70}}>
    <Meter x={70} y={975} value={v} label="Pression" colors={['#3DDC97', '#FFD166', '#EF476F']} />
  </AbsoluteFill>
);

/** Petites flammes (cheminée). */
const Fire: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const {f} = useShot();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Glow cx={0} cy={-60} r={200} color="#FF8C42" o={0.6} />
      {[-60, 0, 60].map((dx, i) => {
        const h = 120 + Math.sin(f * 0.5 + i * 2) * 22 - Math.abs(dx) * 0.6;
        return (
          <g key={i}>
            <path d={`M ${dx - 40} 0 Q ${dx - 46} ${-h * 0.5} ${dx} ${-h} Q ${dx + 46} ${-h * 0.5} ${dx + 40} 0 Z`} fill="#FF7A1A" />
            <path d={`M ${dx - 22} 0 Q ${dx - 26} ${-h * 0.35} ${dx} ${-h * 0.66} Q ${dx + 26} ${-h * 0.35} ${dx + 22} 0 Z`} fill="#FFD166" />
          </g>
        );
      })}
      <rect x={-110} y={-6} width={220} height={26} rx={12} fill="#5A3720" />
    </g>
  );
};

/** Bouchon qui saute + mousse. */
const CorkPop: React.FC<{x: number; y: number; at: number}> = ({x, y, at: t}) => {
  const {f} = useShot();
  if (f < t || f > t + 40) return null;
  const k = f - t;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 60}}>
      <g transform={`translate(${x - k * 6} ${y - k * 26 + k * k * 0.35}) rotate(${k * 30})`}>
        <rect x={-12} y={-16} width={24} height={32} rx={8} fill="#C9A274" stroke="#6B4226" strokeWidth={4} />
      </g>
      {new Array(14).fill(0).map((_, i) => {
        const a = -Math.PI / 2 + (random(`fa${i}`) - 0.5) * 1.6;
        const d = k * (5 + random(`fd${i}`) * 7);
        return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d + k * k * 0.2} r={6 + random(`fr${i}`) * 8} fill="#FFFFFF" opacity={Math.max(0, 1 - k / 34)} />;
      })}
    </svg>
  );
};

/** Compteur de verres (Lucas). */
const GlassCount: React.FC<{x: number; y: number; at: number}> = ({x, y, at: t}) => {
  const {f} = useShot();
  if (f < t - 8) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', display: 'flex', gap: 18, background: alpha('#0F172A', 0.55), borderRadius: 30, padding: '16px 26px 8px', zIndex: 66}}>
      {[0, 1, 2].map((i) => {
        const ti = t - 8 + i * 6;
        const k = lerp(f, ti, ti + 10, 0, 1, ease.back);
        const last = i === 2;
        return (
          <div key={i} style={{transform: `scale(${k})`, textAlign: 'center'}}>
            <svg width={110} height={150} viewBox="-55 -130 110 150">
              {last ? <circle cx={0} cy={-62} r={56} fill="none" stroke="#EF476F" strokeWidth={6} /> : null}
              <g transform="translate(0 -6)">
                <Coupe level={last ? 0.7 : 0.05} bubbles={last} />
              </g>
            </svg>
            <div style={{fontFamily: F.title, fontSize: 44, color: last ? '#FF6B6B' : '#FFFFFF', marginTop: -6}}>{i + 1}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Projecteur : assombrit tout sauf un cercle (repère écran). */
const Spotlight: React.FC<{x: number; y: number; r: number; o: number}> = ({x, y, r, o}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at ${x}px ${y}px, transparent ${r}px, rgba(8,10,30,${o}) ${r + 160}px)`, zIndex: 50}} />
);

/** Grande coupe qui avance vers la caméra (point de vue de Léo). */
const PovCoupe: React.FC<{t0: number; t1: number}> = ({t0, t1}) => {
  const {f} = useShot();
  if (f < t0) return null;
  const k = lerp(f, t0, t1, 0, 1, ease.out);
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 62}}>
      <g transform={`translate(${lerp(k, 0, 1, 1760, 1320)} ${lerp(k, 0, 1, 1250, 1080)}) scale(${lerp(k, 0, 1, 2.6, 6.2)}) rotate(${lerp(k, 0, 1, -16, -6)})`}>
        <Coupe level={0.8} />
      </g>
    </svg>
  );
};

/* =====================================================================
 * SITUATION
 * =================================================================== */
const S1Outside: React.FC = () => {
  const {S, Wd} = useShot();
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s1') - 10, {x: 330, y: 560, z: 1.0}], [Wd('s1', 'Toute') - 4, {x: 720, y: 600, z: 1.75}]]}>
        <SnowyHouse />
      </Camera>
      <TimeTag text="24 décembre · chez Mamie" at={S('s1') - 4} icon="calendar" dur={80} />
    </AbsoluteFill>
  );
};

const S1Family: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const fam = Wd('s1', 'famille');
  const out = S('s2') + 4;
  const cam: CamPos = {x: 860, y: 560, z: 1.0};
  return (
    <AbsoluteFill>
      <Camera keys={[[Wd('s1', 'Toute') - 8, {...cam, z: 1.08}], [E('s1') + 14, cam]]}>
        <Diner
          p={{
            mamie: {expr: 'happy', look: [0.6, 0]},
            papa: {expr: 'smile', look: [0.5, 0]},
            maman: {expr: exprKeys(f, [[0, 'smile'], [fam, 'laugh']]), look: [-0.6, 0]},
            lily: {expr: 'happy', pose: f > fam ? 'wave' : undefined, look: [0.2, -0.3]},
            leo: {expr: 'happy', look: [0.2, -0.2]},
            fred: {expr: 'laugh', look: [0.4, 0]},
            lucas: {expr: 'smile', look: [0.6, 0]},
          }}
          table={{bottle: false, empties: false}}
        />
        <Layer>
          {ORDER.map((w, i) => (
            <NamePill key={w} who={w} at={fam - 6 + i * 5} out={out + i * 2} />
          ))}
        </Layer>
      </Camera>
      {void S}
    </AbsoluteFill>
  );
};

const S2Tree: React.FC = () => {
  const {S, f} = useShot();
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s2') - 10, {x: 940, y: 470, z: 2.0}], [S('s2') + 50, {x: 940, y: 430, z: 2.25}]]}>
        <ChristmasDining />
      </Camera>
      <Sparkles x={W / 2} y={460} r={420} n={14} c="#FFE27A" start={S('s2') - 6} />
      {void f}
    </AbsoluteFill>
  );
};

const S2Chestnuts: React.FC = () => {
  const {Wd, f} = useShot();
  const t = Wd('s2', 'ça') - 6;
  return (
    <AbsoluteFill>
      <Camera keys={[[t, {x: 1720, y: 660, z: 2.0}], [t + 50, {x: 1720, y: 640, z: 2.25}]]}>
        <ChristmasDining />
        <Layer>
          <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <Fire x={1720} y={850} s={0.9} />
            <g transform="translate(1720 720)">
              <rect x={130} y={-4} width={170} height={14} rx={7} fill="#2B2440" />
              {[
                [-80, -18],
                [-28, -26],
                [26, -24],
                [78, -16],
                [-54, -46],
                [2, -52],
                [56, -44],
              ].map(([cx, cy], i) => (
                <g key={i} transform={`translate(${cx} ${cy}) rotate(${(i * 37) % 50 - 25})`}>
                  <path d="M -30 10 Q -32 -22 0 -30 Q 32 -22 30 10 Q 0 22 -30 10 Z" fill="#7A3E1D" />
                  <path d="M -22 2 Q -20 -18 0 -24 Q 20 -18 22 2 Q 0 8 -22 2 Z" fill="#9C5A2B" />
                  <path d="M -10 -14 L 10 -4 M 10 -14 L -10 -4" stroke="#F2D7A6" strokeWidth={5} strokeLinecap="round" />
                </g>
              ))}
              <path d="M -150 -10 L 150 -10 Q 140 40 0 44 Q -140 40 -150 -10 Z" fill="#2B2440" />
              {[-100, -50, 0, 50, 100].map((hx) => (
                <circle key={hx} cx={hx} cy={14} r={7} fill="#110E1F" />
              ))}
            </g>
          </svg>
          <Floaters x={1720} y={600} kind="steam" c="#FFFFFF" n={8} spread={180} />
        </Layer>
      </Camera>
      {f > t + 8 ? <KText text="Mmm… les marrons chauds !" x={W / 2} y={985} at={t + 8} size={78} color="#FFFFFF" stroke="#7A3E2B" /> : null}
    </AbsoluteFill>
  );
};

const S2Ball: React.FC = () => {
  const {Wd, E, f} = useShot();
  const t = Wd('s2', 'et') - 6;
  const ball = Wd('s2', 'ballon');
  return (
    <AbsoluteFill>
      <Camera keys={[[t, {x: 820, y: 600, z: 1.3}], [E('s2') + 16, {x: 820, y: 590, z: 1.5}]]}>
        <ChristmasDining />
        <Layer>
          <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            {/* papier cadeau déchiré + boîte ouverte */}
            <path d="M 470 1010 l 60 -40 l 50 30 l 40 -20 l 30 50 Z" fill="#C1121F" />
            <path d="M 1080 1020 l 50 -50 l 70 20 l 20 40 Z" fill="#1B7F5A" />
            <rect x={1000} y={900} width={170} height={110} rx={8} fill="#E5484D" />
            <rect x={1076} y={900} width={18} height={110} fill="#FFD166" />
            <path d="M 990 900 L 1180 900 L 1200 860 L 1010 860 Z" fill="#C1121F" opacity={0.9} />
          </svg>
          <Character
            id="leo"
            x={820}
            y={1010}
            face={1}
            expr={exprKeys(f, [[0, 'surprised'], [ball - 6, 'laugh']])}
            pose={poseKeys(f, [[0, 'holdBoth'], [ball, {R: [140, 170], L: [140, 170]}]])}
            holdR={
              <g transform="translate(-10 -40)">
                <Basketball r={64} ribbon />
              </g>
            }
            bob={f > ball ? -Math.abs(Math.sin((f - ball) * 0.3)) * 24 : 0}
          />
        </Layer>
      </Camera>
      {f > ball - 4 ? <Sparkles x={W / 2} y={340} r={300} n={12} c="#FFD166" start={ball - 4} /> : null}
      {f > ball - 2 ? <Confetti start={ball - 2} n={40} seed="xb" /> : null}
    </AbsoluteFill>
  );
};

const S3Bottle: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const fred = Wd('s3', 'Fred');
  const champ = Wd('s3', 'champagne');
  const cam: CamPos = {x: 1220, y: 470, z: 1.2};
  const up = f > fred - 4;
  // haut de la bouteille levée (calculé pour la pose P_UP_L, bouteille à l'échelle 0.7)
  const [cx, cy] = scr(cam, 1300 + 179, 1302 - 956 - 175);
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s3') - 10, {x: 1180, y: 510, z: 1.1}], [fred, cam], [E('s3') + 10, {...cam, z: 1.24}]]}>
        <Diner
          p={{
            leo: {expr: exprKeys(f, [[0, 'happy'], [champ, 'surprised']]), look: [0.8, -0.4]},
            fred: {expr: exprKeys(f, [[0, 'smile'], [fred, 'laugh']]), pose: up ? P_UP_L : undefined, holdL: up ? <g transform="scale(0.7)"><ChampagneBottle /></g> : undefined, look: [0.3, -0.5]},
            lucas: {expr: exprKeys(f, [[0, 'smile'], [champ, 'laugh']]), pose: 'cheer', hands: {R: 'fist', L: 'fist'}},
            lily: {expr: 'happy'},
          }}
          table={{bottle: !up}}
        />
      </Camera>
      <NameTag name="Tonton Fred" x={930} y={330} side="left" at={fred - 2} dur={80} color={CH.color} />
      <CorkPop x={cx} y={cy} at={champ - 2} />
      {f > champ - 2 ? <KText text="POP !" x={cx - 220} y={cy + 120} at={champ - 2} size={110} color="#FFD166" stroke="#7A3E2B" rot={-10} /> : null}
    </AbsoluteFill>
  );
};

const S4Fred: React.FC = () => {
  const {S, E, f} = useShot();
  const cam: CamPos = {x: 1110, y: 520, z: 1.42};
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s4') - 10, {...cam, z: 1.36}], [E('s4') + 10, cam]]}>
        <Diner
          p={{
            leo: {expr: exprKeys(f, [[0, 'surprised'], [S('s4') + 30, 'embarrassed']]), look: [0.8, 0.1], blush: lerp(f, S('s4'), E('s4'), 0.2, 0.7)},
            fred: {expr: 'laugh', pose: P_OFFER, holdR: <Coupe level={0.8} />, lean: 6, look: [0.9, 0.3]},
          }}
          table={{bottle: true}}
        />
      </Camera>
      <Say seg="s4" who="fred" x={SEAT.fred.x} y={sayY('fred')} cam={cam} side="left" w={820} dx={-20} minY={345} />
      <Pressure v={lerp(f, S('s4'), E('s4'), 0.15, 0.5)} />
    </AbsoluteFill>
  );
};

const S5Lucas: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const lucas = Wd('s5', 'Lucas');
  const trois = Wd('s5', 'troisième');
  const rig = Wd('s5', 'rigole');
  const laugh = f > rig - 4;
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s5') - 10, {x: 1500, y: 520, z: 1.45}], [rig - 6, {x: 1520, y: 520, z: 1.6}], [E('s5') + 10, {x: 1530, y: 525, z: 1.65}]]}>
        <Diner
          p={{
            fred: {expr: 'laugh'},
            lucas: {
              expr: exprKeys(f, [[0, 'smirk'], [rig - 4, 'laugh']]),
              pose: P_HOLD,
              holdR: <Coupe level={0.55} />,
              bob: laugh ? -Math.abs(Math.sin(f * 0.55)) * 14 : 0,
              tilt: laugh ? Math.sin(f * 0.55) * 6 : 0,
              blush: 0.6,
              look: [-0.3, -0.2],
            },
          }}
          table={{bottle: true}}
        />
      </Camera>
      <NameTag name="Lucas" sub="16 ans" x={1130} y={300} at={lucas - 2} dur={70} color="#1B7F5A" />
      <GlassCount x={1560} y={210} at={trois} />
      {laugh ? <KText text="HA HA HA !" x={760} y={250} at={rig - 4} size={110} color="#FFFFFF" stroke="#1B7F5A" rot={-6} /> : null}
      <Pressure v={0.5} />
    </AbsoluteFill>
  );
};

const S6LucasSays: React.FC = () => {
  const {S, E, f} = useShot();
  const cam: CamPos = {x: 1250, y: 520, z: 1.22};
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s6') - 10, {...cam, z: 1.16}], [E('s6') + 10, cam]]}>
        <Diner
          p={{
            leo: {expr: exprKeys(f, [[0, 'embarrassed'], [S('s6') + 50, 'worried']]), look: [0.8, 0], blush: 0.8},
            fred: {expr: 'laugh', pose: P_OFFER, holdR: <Coupe level={0.8} />, look: [0.9, 0.3]},
            lucas: {expr: 'mocking', pose: P_HOLD, holdR: <Coupe level={0.5} />, lean: 10, look: [-0.8, 0.1], blush: 0.6},
          }}
          table={{bottle: true}}
        />
      </Camera>
      <Say seg="s6" who="lucas" x={SEAT.lucas.x} y={sayY('lucas')} cam={cam} side="left" w={760} dx={-90} />
      <Pressure v={lerp(f, S('s6'), E('s6'), 0.55, 0.78)} />
    </AbsoluteFill>
  );
};

const S7AllEyes: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const tend = Wd('s7', 'Fred') - 6;
  const cam: CamPos = {x: 860, y: 560, z: 1.0};
  const [lx, ly] = scr({...cam, z: lerp(f, S('s7'), tend, 1.0, 1.12)}, SEAT.leo.x, SEAT.leo.head);
  const pov = f >= tend;
  const look = (w: Who): [number, number] => [SEAT[w].x < SEAT.leo.x ? 0.9 : -0.9, 0.2];
  return (
    <AbsoluteFill>
      {!pov ? (
        <>
          <Camera keys={[[S('s7') - 10, cam], [tend, {...cam, z: 1.12, x: 900}]]}>
            <Diner
              p={{
                mamie: {expr: 'surprised', look: look('mamie')},
                papa: {expr: 'neutral', look: look('papa')},
                maman: {expr: 'neutral', look: look('maman')},
                lily: {expr: 'surprised', look: look('lily')},
                leo: {expr: 'worried', look: [0, 0.1], blush: 0.8},
                fred: {expr: 'smile', pose: P_OFFER, holdR: <Coupe level={0.8} />, look: look('fred')},
                lucas: {expr: 'mocking', pose: P_HOLD, holdR: <Coupe level={0.5} />, look: look('lucas')},
              }}
            />
          </Camera>
          <Spotlight x={lx} y={ly + 60} r={190} o={lerp(f, S('s7'), S('s7') + 20, 0, 0.6)} />
          {f > S('s7') + 6 ? (
            <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 55}}>
              {ORDER.filter((w) => w !== 'leo').map((w, i) => {
                const [x, y] = scr({...cam, z: lerp(f, S('s7'), tend, 1.0, 1.12)}, SEAT[w].x, SEAT[w].head);
                const k = lerp(f, S('s7') + 6 + i * 3, S('s7') + 22 + i * 3, 0, 1);
                return <line key={w} x1={x} y1={y} x2={x + (lx - x) * k * 0.82} y2={y + (ly - y) * k * 0.82} stroke="#FFE45C" strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" opacity={0.75} />;
              })}
            </svg>
          ) : null}
        </>
      ) : (
        <>
          <Camera keys={[[tend, {x: 1000, y: 560, z: 1.6}], [E('s7') + 10, {x: 1010, y: 560, z: 1.7}]]}>
            <Diner p={{leo: {expr: 'worried', look: [0.5, 0.3], blush: 0.9}, fred: {expr: 'smile', look: [0.9, 0.3]}}} />
          </Camera>
          <AbsoluteFill style={{backdropFilter: 'blur(4px)', background: 'rgba(10,10,30,0.25)', zIndex: 58}} />
          <PovCoupe t0={tend} t1={Wd('s7', 'coupe') + 6} />
        </>
      )}
      <Pressure v={lerp(f, S('s7'), E('s7'), 0.8, 1.05)} />
      {f > S('s7') + 10 ? <PulseVignette bpm={120} amt={0.7} /> : null}
    </AbsoluteFill>
  );
};

const S8Dilemma: React.FC = () => {
  const {S, f} = useShot();
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s8') - 10, {x: 940, y: 560, z: 2.0}], [S('s8') + 60, {x: 940, y: 560, z: 2.2}]]}>
        <Diner p={{leo: {expr: 'thinking', look: [0, 0.2], blush: 0.6}}} />
      </Camera>
      <Pressure v={1.05} />
      {void f}
    </AbsoluteFill>
  );
};

export const CH4_SITUATION: VideoDef = {
  id: 'ch4-situation',
  opts: {lead: 3.8, tail: 3.6},
  shots: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {from: 0, render: () => <ChapterTitle num={4} title={CH.title} theme={CH.theme} color={CH.color} dark={CH.colorDark} icon={<ThemeIcon kind="glass" />} />},
      {from: S('s1', -8), render: () => <S1Outside />, enter: {type: 'circle', color: CH.color}},
      {from: Wd('s1', 'Toute', 0, -8), render: () => <S1Family />, enter: {type: 'zoom'}},
      {from: S('s2', -8), render: () => <S2Tree />, enter: {type: 'whip', dir: 'right'}},
      {from: Wd('s2', 'ça', 0, -6), render: () => <S2Chestnuts />, enter: {type: 'whip', dir: 'right'}},
      {from: Wd('s2', 'et', 0, -6), render: () => <S2Ball />, enter: {type: 'whip', dir: 'left'}},
      {from: S('s3', -8), render: () => <S3Bottle />, enter: {type: 'fade', d: 10}},
      {from: S('s4', -8), render: () => <S4Fred />, enter: {type: 'push', dir: 'left'}},
      {from: S('s5', -8), render: () => <S5Lucas />, enter: {type: 'whip', dir: 'left'}},
      {from: S('s6', -8), render: () => <S6LucasSays />, enter: {type: 'cut'}},
      {from: S('s7', -8), render: () => <S7AllEyes />, enter: {type: 'zoom'}},
      {from: Wd('s7', 'Fred', 0, -6), render: () => <S7AllEyes />, enter: {type: 'flash'}},
      {from: S('s8', -10), render: () => <S8Dilemma />, enter: {type: 'fade', d: 8}},
    ];
  },
  overlay: (tl) => <QuestionOverlay at={at(tl).Wd('s8', 'Que', 0, -4)} color={CH.color} text="Que doit faire Léo ?" />,
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'theme', from: 0, to: S('s1', 30), vol: 0.75, fadeIn: 10, fadeOut: 30, offset: 8},
      {track: 'christmas', from: S('s1', -10), to: S('s4', 0), vol: 0.75, fadeIn: 20, fadeOut: 30},
      {track: 'tension', from: S('s4', -20), to: tl.duration, vol: 0.8, fadeIn: 30, fadeOut: 30},
    ];
  },
  sfx: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {sfx: 'magic', at: 6, vol: 0.45},
      {sfx: 'jingle', at: S('s1', -4), vol: 0.5},
      {sfx: 'bell', at: Wd('s1', 'famille') - 4, vol: 0.4},
      {sfx: 'sparkle', at: S('s2', -2), vol: 0.45},
      {sfx: 'whoosh', at: Wd('s2', 'ça') - 8, vol: 0.35},
      {sfx: 'whoosh', at: Wd('s2', 'et') - 8, vol: 0.35},
      {sfx: 'success', at: Wd('s2', 'ballon') - 4, vol: 0.45},
      {sfx: 'pop', at: Wd('s3', 'champagne') - 2, vol: 0.7},
      {sfx: 'clink', at: S('s4', 10), vol: 0.4},
      {sfx: 'stinger', at: Wd('s5', 'troisième') - 2, vol: 0.35},
      {sfx: 'heartbeat', at: S('s7', 6), vol: 0.6},
      {sfx: 'heartbeat', at: S('s7', 40), vol: 0.6},
      {sfx: 'heartbeat', at: S('s7', 74), vol: 0.65},
      {sfx: 'whoosh', at: Wd('s7', 'Fred') - 8, vol: 0.4},
      {sfx: 'stinger', at: Wd('s8', 'Que') - 4, vol: 0.55},
    ];
  },
  poster: (tl) => at(tl).S('s4', 60),
};

/* =====================================================================
 * Outils communs aux suites
 * =================================================================== */
const suiteTitle = (key: 'A' | 'B' | 'C') => {
  const ch = CH.choices.find((c) => c.key === key)!;
  return {from: 0, render: () => <SuiteTitle letter={key} title={ch.title} chapter={CHAP} color={CH.color} />};
};

/** Mélange de deux poses (k ∈ [0, 1]). */
const mix = (a: Pose, b: Pose, k: number): Pose => ({
  R: [a.R[0] + (b.R[0] - a.R[0]) * k, a.R[1] + (b.R[1] - a.R[1]) * k],
  L: [a.L[0] + (b.L[0] - a.L[0]) * k, a.L[1] + (b.L[1] - a.L[1]) * k],
});
/** 0 → 1 → 0 : porter le verre aux lèvres entre t0 et t1. */
const sipK = (f: number, t0: number, t1: number, d = 8) => Math.min(lerp(f, t0, t0 + d, 0, 1), lerp(f, t1, t1 + d, 1, 0));

const P_REACH_COUPE: Pose = {R: [70, -31], L: [18, -40]}; // la main de Léo attrape la coupe tendue par Fred
const P_SIP: Pose = {R: [100, -96], L: [18, -40]}; // verre aux lèvres (avec une rotation de -40°)
const P_PUT: Pose = {R: [57, -52], L: [18, -40]}; // Léo repose son verre sur la table (x ≈ 1010)
/** Lily admirative : grands yeux brillants. */
const ADMIRE: Expr = {...EXPR.neutral, browY: -0.9, eyeOpen: 1.42, mouthCurve: 0.9, mouthOpen: 0.3, mouthW: 0.62, blush: 0.85};

/** Position (scène) de la main droite d'un personnage debout, pour une pose donnée. */
const handR = (build: keyof typeof DIMS, x: number, y: number, s: number, face: 1 | -1, pose: Pose): [number, number] => {
  const d = DIMS[build];
  const r = Math.PI / 180;
  const hx = d.sh - 2 + Math.sin(pose.R[0] * r) * d.arm1 + Math.sin(pose.R[1] * r) * d.arm2;
  const hy = d.torsoTop + 22 + Math.cos(pose.R[0] * r) * d.arm1 + Math.cos(pose.R[1] * r) * d.arm2;
  return [x + hx * s * face, y + hy * s];
};

const AppleJuice: React.FC = () => (
  <g transform="scale(0.85)">
    <Tumbler fill="#F4D35E" level={0.75} />
  </g>
);

/** Petit visage rond (icônes). */
const Face: React.FC<{x: number; y: number; r?: number; skin?: string; hair?: string; mood: 'happy' | 'sad' | 'sick'}> = ({x, y, r = 30, skin = '#F5C9A3', hair, mood}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={skin} stroke="#1B1530" strokeWidth={r * 0.1} />
    {hair ? <path d={`M ${-r * 1.02} ${-r * 0.05} Q ${-r * 1.05} ${-r * 1.2} 0 ${-r * 1.08} Q ${r * 1.05} ${-r * 1.2} ${r * 1.02} ${-r * 0.05} Q ${r * 0.3} ${-r * 0.75} ${-r * 1.02} ${-r * 0.05} Z`} fill={hair} /> : null}
    <circle cx={-r * 0.36} cy={-r * 0.02} r={r * 0.11} fill="#1B1530" />
    <circle cx={r * 0.36} cy={-r * 0.02} r={r * 0.11} fill="#1B1530" />
    {mood === 'happy' ? <path d={`M ${-r * 0.42} ${r * 0.3} Q 0 ${r * 0.72} ${r * 0.42} ${r * 0.3}`} stroke="#1B1530" strokeWidth={r * 0.12} fill="none" strokeLinecap="round" /> : null}
    {mood === 'sad' ? <path d={`M ${-r * 0.36} ${r * 0.56} Q 0 ${r * 0.26} ${r * 0.36} ${r * 0.56}`} stroke="#1B1530" strokeWidth={r * 0.12} fill="none" strokeLinecap="round" /> : null}
    {mood === 'sick' ? <path d={`M ${-r * 0.4} ${r * 0.45} q ${r * 0.2} ${-r * 0.16} ${r * 0.4} 0 q ${r * 0.2} ${r * 0.16} ${r * 0.4} 0`} stroke="#1B1530" strokeWidth={r * 0.12} fill="none" strokeLinecap="round" /> : null}
    {mood === 'happy' ? (
      <>
        <circle cx={-r * 0.62} cy={r * 0.3} r={r * 0.14} fill="#FF8FA3" opacity={0.7} />
        <circle cx={r * 0.62} cy={r * 0.3} r={r * 0.14} fill="#FF8FA3" opacity={0.7} />
      </>
    ) : null}
  </g>
);

/** Petit cœur. */
const heart = (x: number, y: number, s: number, c = '#FF5C8A') => (
  <path d={`M ${x} ${y + 9 * s} C ${x - 16 * s} ${y - 2 * s} ${x - 12 * s} ${y - 16 * s} ${x} ${y - 8 * s} C ${x + 12 * s} ${y - 16 * s} ${x + 16 * s} ${y - 2 * s} ${x} ${y + 9 * s} Z`} fill={c} />
);

/** Traits « ça pique » autour d'une tête (repère écran). */
const Sting: React.FC<{x: number; y: number; r: number; at: number}> = ({x, y, r, at: t}) => {
  const {f} = useShot();
  if (f < t || f > t + 56) return null;
  const k = lerp(f, t, t + 8, 0, 1, ease.back);
  const o = lerp(f, t + 42, t + 56, 1, 0);
  const angs = [-40, -20, 0, 20, 160, 180, 200, 220];
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 60, opacity: o}}>
      {angs.map((a, i) => {
        const rad = (a * Math.PI) / 180;
        const r0 = r + 20;
        const r1 = r + (80 + Math.sin(f * 0.9 + i) * 14) * k;
        return <path key={i} d={`M ${x + Math.cos(rad) * r0} ${y + Math.sin(rad) * r0} L ${x + Math.cos(rad) * r1} ${y + Math.sin(rad) * r1}`} stroke={i % 2 ? '#FFD166' : '#EF476F'} strokeWidth={12} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/* =====================================================================
 * SUITE A — faire plaisir à Tonton
 * =================================================================== */
const A1Take: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const prend = Wd('s1', 'prend');
  const coupe = Wd('s1', 'coupe');
  const clap = Wd('s1', 'applaudit') - 6;
  const has = f >= coupe;
  const clapping = f >= clap;
  const cl = (i: number): CP => (clapping ? {pose: clapPose(f + i * 2), hands: {R: 'palm', L: 'palm'}, expr: 'laugh'} : {});
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s1') - 10, {x: 1120, y: 560, z: 1.5}], [coupe + 4, {x: 1090, y: 560, z: 1.52}], [clap + 8, {x: 870, y: 565, z: 1.04}], [E('s1') + 10, {x: 860, y: 565, z: 1.0}]]}>
        <Diner
          p={{
            mamie: {expr: 'happy', look: [0.8, 0], ...cl(0)},
            papa: {expr: 'smile', look: [0.8, 0], ...cl(1)},
            maman: {expr: 'smile', look: [0.8, 0], ...cl(2)},
            lily: {expr: 'happy', look: [0.6, -0.2], ...cl(3)},
            leo: {
              expr: exprKeys(f, [[0, 'embarrassed'], [prend, 'smile'], [clap + 4, 'embarrassed']]),
              pose: poseKeys(f, [[0, 'sitIdle'], [prend - 8, P_REACH_COUPE], [coupe + 2, P_HOLD]]),
              holdR: has ? <Coupe level={0.8} /> : undefined,
              blush: 0.6,
              look: [0.8, 0.2],
            },
            fred: {
              expr: 'laugh',
              pose: poseKeys(f, [[0, P_OFFER], [coupe + 2, 'sitIdle'], [clap, clapPose(f)]]),
              holdR: has ? undefined : <Coupe level={0.8} />,
              hands: clapping ? {R: 'palm', L: 'palm'} : undefined,
              look: [-0.8, 0.2],
            },
            lucas: {expr: 'laugh', pose: poseKeys(f, [[0, P_HOLD], [clap, P_TOAST]]), holdR: <Coupe level={0.4} />, blush: 0.6, look: [-0.8, 0]},
          }}
        />
      </Camera>
      {clapping ? <KText text="Clap ! Clap ! Clap !" x={W / 2} y={150} at={clap} size={92} color="#FFFFFF" stroke={CH.color} rot={-4} /> : null}
    </AbsoluteFill>
  );
};

const A2Sip: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const boit = Wd('s2', 'boit') - 6;
  const amer = Wd('s2', 'amer');
  const pique = Wd('s2', 'pique');
  const grim = Wd('s2', 'grimace');
  const k = sipK(f, boit, amer - 10);
  const cam: CamPos = {x: 960, y: 600, z: 2.2};
  const shake = f > grim - 4 && f < grim + 18 ? Math.sin(f * 2.1) * 6 : 0;
  const [hx, hy] = scr(cam, 940, SEAT.leo.head);
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s2') - 10, {...cam, z: 2.1}], [E('s2') + 10, {...cam, z: 2.35}]]}>
        <Diner
          p={{
            lily: {expr: 'surprised', look: [0.8, -0.3]},
            leo: {
              expr: exprKeys(f, [[0, 'neutral'], [boit + 4, 'sleep'], [amer - 8, 'grimace'], [pique - 2, 'shock'], [grim - 4, 'grimace']]),
              pose: mix(P_HOLD, P_SIP, k),
              holdR: (
                <g transform={`rotate(${-40 * k})`}>
                  <Coupe level={lerp(f, boit, amer, 0.8, 0.62)} />
                </g>
              ),
              blush: 0.5,
              tilt: shake,
              look: [0, 0],
            },
            fred: {expr: 'laugh', look: [-0.9, 0.2]},
          }}
        />
      </Camera>
      {f > amer - 6 ? <KText text="Amer !" x={1500} y={170} at={amer - 6} size={130} color="#C7F464" stroke="#2D4A14" rot={8} /> : null}
      <Sting x={hx} y={hy} r={112 * cam.z} at={pique - 2} />
      {f > pique ? <KText text="Ça pique le nez !" x={430} y={170} at={pique} size={78} color="#FFFFFF" stroke="#C1121F" rot={-6} /> : null}
      {f > grim - 4 ? <KText text="Beurk !" x={W / 2} y={970} at={grim - 4} size={120} color="#FFD166" stroke="#7A3E2B" /> : null}
    </AbsoluteFill>
  );
};

const A3Hot: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const s0 = S('s3');
  const joues = Wd('s3', 'joues');
  const tete = Wd('s3', 'tête');
  const tourne = Wd('s3', 'tourne');
  const bien = Wd('s3', 'bien');
  const k = Math.max(sipK(f, s0 - 8, s0 + 6), sipK(f, s0 + 22, s0 + 36));
  const sw = f > tourne - 8 ? Math.sin((f - tourne) * 0.13) * lerp(f, tourne - 8, tourne + 24, 0, 1) : 0;
  const heat = lerp(f, joues - 8, joues + 24, 0, 1);
  const cam: CamPos = {x: 940, y: 600, z: 1.8};
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: `blur(${Math.abs(sw) * 2.2}px)`}}>
        <Camera keys={[[S('s3') - 10, {...cam, z: 1.7}], [tourne - 8, {...cam, z: 1.8}], [E('s3') + 10, {...cam, z: 1.95}]]}>
          <AbsoluteFill style={{transform: `rotate(${sw * 3}deg) translateX(${sw * 26}px)`}}>
            <Diner
              p={{
                lily: {expr: 'surprised', look: [0.8, -0.3]},
                leo: {
                  expr: exprKeys(f, [[0, 'neutral'], [s0 - 4, 'sleep'], [s0 + 40, 'neutral'], [joues - 4, 'embarrassed'], [tete - 4, 'dizzy'], [bien - 8, 'sick']]),
                  pose: mix(P_HOLD, P_SIP, k),
                  holdR: (
                    <g transform={`rotate(${-40 * k})`}>
                      <Coupe level={lerp(f, s0, s0 + 40, 0.6, 0.3)} />
                    </g>
                  ),
                  blush: 0.5 + heat * 0.5,
                  skinTint: '#FF5A4E',
                  skinTintAmt: heat * 0.28,
                  tilt: sw * 8,
                  look: [0, 0],
                },
                fred: {expr: 'laugh', look: [-0.9, 0.2]},
              }}
            />
            {f > tourne - 6 ? (
              <Layer>
                <Dizzy x={SEAT.leo.x} y={SEAT.leo.head - 150} s={1.4} />
              </Layer>
            ) : null}
          </AbsoluteFill>
        </Camera>
      </AbsoluteFill>
      {heat > 0 ? <Tint c="#FF6B4A" o={heat * 0.12} mode="multiply" /> : null}
      <Signal x={1560} y={250} at={joues - 2} label="Joues brûlantes" c="#EF476F">
        <path d="M 0 -50 C 30 -20 40 0 30 28 C 22 50 -22 50 -30 28 C -40 0 -20 -10 -6 -30 C -4 -10 6 -4 0 -50 Z" fill="#FF7A1A" />
        <path d="M 0 -6 C 14 8 18 20 12 32 C 6 42 -8 42 -12 32 C -16 20 -8 10 0 -6 Z" fill="#FFD166" />
      </Signal>
      <Signal x={1560} y={470} at={tourne - 2} label="Tête qui tourne" c="#7B2CBF">
        <path d="M 0 0 m -6 0 a 6 6 0 1 1 12 0 a 14 14 0 1 1 -28 0 a 22 22 0 1 1 44 0 a 30 30 0 1 1 -60 0" stroke="#7B2CBF" strokeWidth={8} fill="none" strokeLinecap="round" />
      </Signal>
      <Signal x={1560} y={690} at={bien - 4} label="Pas bien…" c="#2A9D8F">
        <Face x={0} y={0} r={46} skin="#CFE8B8" mood="sick" />
      </Signal>
    </AbsoluteFill>
  );
};

const A4Lily: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const lily = Wd('s4', 'Lily');
  const yeux = Wd('s4', 'yeux');
  const reg = Wd('s4', 'regarde');
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s4') - 10, {x: 940, y: 600, z: 1.75}], [lily - 12, {x: 860, y: 610, z: 1.9}], [yeux - 6, {x: 805, y: 620, z: 2.3}], [E('s4') + 10, {x: 800, y: 620, z: 2.4}]]}>
        <Diner
          p={{
            lily: {expr: exprKeys(f, [[0, 'smile'], [reg - 4, 'surprised'], [yeux - 6, ADMIRE]]), look: [0.9, -0.35], tilt: lerp(f, yeux - 6, yeux + 4, 0, 6)},
            leo: {expr: 'sick', pose: P_HOLD, holdR: <Coupe level={0.3} />, blush: 0.9, skinTint: '#FF5A4E', skinTintAmt: 0.22, look: [-0.2, 0.2]},
            maman: {expr: 'smile', look: [0.8, 0]},
          }}
        />
        <Layer>{f > yeux - 4 ? <Sparkles x={SEAT.lily.x} y={SEAT.lily.head} r={170} n={10} c="#FFE27A" start={yeux - 4} /> : null}</Layer>
      </Camera>
      <NameTag name="Lily" sub="6 ans" x={140} y={250} at={lily - 2} dur={90} color="#E63946" />
    </AbsoluteFill>
  );
};

const A5LilySays: React.FC = () => {
  const {S, E, f} = useShot();
  const cam: CamPos = {x: 860, y: 600, z: 1.55};
  const t = S('s5');
  return (
    <AbsoluteFill>
      <Camera keys={[[t - 10, {...cam, z: 1.5}], [E('s5') + 10, cam]]}>
        <Diner
          p={{
            maman: {expr: exprKeys(f, [[0, 'smile'], [t + 20, 'worried']]), look: [0.8, 0.1]},
            lily: {expr: 'laugh', pose: poseKeys(f, [[0, 'sitIdle'], [t - 4, 'reach']]), hands: {R: 'open'}, look: [0.9, -0.3], bob: -Math.abs(Math.sin(f * 0.35)) * 16},
            leo: {
              expr: exprKeys(f, [[0, 'sick'], [t + 10, 'worried']]),
              pose: poseKeys(f, [[0, P_HOLD], [t + 6, {R: [112, 168], L: [18, -40]}]]),
              holdR: <Coupe level={0.3} />,
              blush: 0.8,
              skinTint: '#FF5A4E',
              skinTintAmt: 0.18,
              look: [-0.8, 0],
            },
          }}
        />
      </Camera>
      <Say seg="s5" who="lily" x={SEAT.lily.x} y={sayY('lily')} cam={cam} side="left" w={640} dx={-20} />
    </AbsoluteFill>
  );
};

/** Silhouettes à contre-jour : Lily imite Léo (les verres restent en couleur). */
const Mirror: React.FC<{t0: number}> = ({t0}) => {
  const {f} = useShot();
  const leoK = sipK(f, t0 + 8, t0 + 46, 10);
  const lilyK = sipK(f, t0 + 30, t0 + 70, 10);
  const sil: React.CSSProperties = {filter: 'brightness(0) drop-shadow(0 0 26px rgba(255,190,110,0.9))'};
  const lp = mix(P_HOLD, P_SIP, leoK);
  const yp = mix(P_HOLD, P_SIP, lilyK);
  const [lx, ly] = handR('kid', 740, 1080, 1.2, 1, lp);
  const [yx, yy] = handR('child', 1210, 1080, 1.25, -1, yp);
  const copy = lerp(f, t0 + 26, t0 + 36, 0, 1);
  return (
    <AbsoluteFill>
      <SpotBg c="#2A1638" spot="#FF9F4A" x={W / 2} y={560} />
      <Sparkles x={W / 2} y={420} r={600} n={16} c="#FFD9A0" start={t0} />
      <AbsoluteFill style={sil}>
        <Character id="leo" x={740} y={1080} s={1.2} face={1} expr="neutral" pose={lp} />
        <Character id="lily" x={1210} y={1080} s={1.25} face={-1} expr="neutral" pose={yp} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <g transform={`translate(${lx} ${ly}) scale(1.2) rotate(${-40 * leoK})`} style={{filter: 'drop-shadow(0 0 14px rgba(255,220,120,0.9))'}}>
          <Coupe level={0.7} />
        </g>
        <g transform={`translate(${yx} ${yy}) scale(-1.25 1.25) rotate(${-40 * lilyK})`} style={{filter: 'drop-shadow(0 0 14px rgba(255,170,80,0.9))'}}>
          <Tumbler fill="#FB8500" level={0.7} />
        </g>
        <path d={`M 860 ${330 + Math.sin(f * 0.1) * 6} Q 975 250 1090 ${330 + Math.sin(f * 0.1) * 6}`} stroke="#FFD166" strokeWidth={10} strokeDasharray="4 22" strokeLinecap="round" fill="none" opacity={copy} />
        <path d="M 1076 310 l 28 22 l -34 10" stroke="#FFD166" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={copy} />
      </svg>
    </AbsoluteFill>
  );
};

const A6PutDown: React.FC = () => {
  const {S, Wd, f} = useShot();
  const pose = Wd('s6', 'pose');
  const envie = Wd('s6', 'envie');
  const plaisir = Wd('s6', 'plaisir');
  const now = Wd('s6', 'maintenant') - 6;
  const petits = Wd('s6', 'petits');
  const down = f >= pose + 4;
  const cam: CamPos = {x: 940, y: 600, z: 1.75};
  if (f >= now) {
    return (
      <AbsoluteFill>
        <Mirror t0={now} />
        {f > petits - 6 ? <KText text="Les plus petits nous imitent…" x={W / 2} y={150} at={petits - 6} size={86} color="#FFFFFF" stroke="#5A2A6E" /> : null}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s6') - 10, {...cam, z: 1.7}], [now, {...cam, z: 1.85}]]}>
        <Diner
          p={{
            lily: {expr: 'happy', look: [0.9, -0.3]},
            leo: {
              expr: exprKeys(f, [[0, 'worried'], [pose + 6, 'sad'], [envie - 4, 'thinking'], [plaisir - 4, 'sad']]),
              pose: poseKeys(f, [[0, P_HOLD], [pose - 8, P_PUT], [pose + 6, 'sitIdle']]),
              holdR: down ? undefined : <Coupe level={0.3} />,
              blush: 0.7,
              skinTint: '#FF5A4E',
              skinTintAmt: 0.12,
              look: [0.1, 0.35],
            },
          }}
          table={{
            extra: down ? (
              <g transform={`translate(1010 ${XMAS_TABLE_Y + 4})`}>
                <Coupe level={0.3} />
              </g>
            ) : null,
          }}
        />
      </Camera>
      <IconThought x={1460} y={330} at={envie - 4} s={1.25}>
        {f < plaisir - 4 ? (
          <g>
            <g transform="translate(0 62) scale(1.45)">
              <Coupe level={0.85} bubbles={false} />
            </g>
            <path d="M -70 -70 L 70 70 M 70 -70 L -70 70" stroke="#EF476F" strokeWidth={18} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <Face x={-58} y={10} r={36} skin="#F2C6A0" hair="#7A4A2A" mood="happy" />
            <Face x={0} y={-30} r={40} skin="#E8B48A" hair="#5A3720" mood="happy" />
            <Face x={58} y={10} r={36} skin="#F5D0B0" hair="#D9A441" mood="happy" />
            {heart(-34, -84, 2.0)}
            {heart(40, -90, 1.6)}
            {heart(0, 74, 1.8)}
          </g>
        )}
      </IconThought>
    </AbsoluteFill>
  );
};

/** Balance « les autres / moi » (repère écran). */
const Balance: React.FC<{x: number; y: number; t0: number; heavy: number; me: number}> = ({x, y, t0, heavy, me}) => {
  const {f} = useShot();
  if (f < t0) return null;
  const k = lerp(f, t0, t0 + 14, 0, 1, ease.back);
  const th = lerp(f, heavy, heavy + 18, 0, 17, ease.back);
  const L = 300;
  const rad = (th * Math.PI) / 180;
  const lx = -L * Math.cos(rad);
  const ly = L * Math.sin(rad);
  const rx = L * Math.cos(rad);
  const ry = -L * Math.sin(rad);
  const pop = (t: number) => lerp(f, t, t + 10, 0, 1, ease.back);
  const pan = (px: number, py: number, label: string, c: string, content: React.ReactNode) => (
    <g transform={`translate(${px} ${py})`}>
      <path d="M 0 0 L -118 170 M 0 0 L 118 170" stroke="#5C677D" strokeWidth={6} />
      <circle r={12} fill="#5C677D" />
      <g transform="translate(0 168)">{content}</g>
      <path d="M -150 170 Q 0 262 150 170 Z" fill={c} stroke="#1B1530" strokeWidth={6} />
      <text x={0} y={300} textAnchor="middle" fontFamily={F.title} fontSize={56} fill="#FFFFFF" stroke="#1B1530" strokeWidth={12} paintOrder="stroke">
        {label}
      </text>
    </g>
  );
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 60}}>
      <g transform={`translate(${x} ${y}) scale(${k * 0.9})`}>
        <path d="M -22 0 L 22 0 L 44 430 L -44 430 Z" fill="#FFD166" stroke="#1B1530" strokeWidth={6} />
        <ellipse cx={0} cy={436} rx={150} ry={28} fill="#FFD166" stroke="#1B1530" strokeWidth={6} />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#1B1530" strokeWidth={34} strokeLinecap="round" />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#FFD166" strokeWidth={22} strokeLinecap="round" />
        {pan(
          lx,
          ly,
          'Les autres',
          '#3DDC97',
          <g transform={`scale(${pop(heavy - 8)})`}>
            <Face x={-66} y={-30} r={38} skin="#F2C6A0" hair="#7A4A2A" mood="happy" />
            <Face x={0} y={-50} r={42} skin="#E8B48A" hair="#5A3720" mood="happy" />
            <Face x={66} y={-30} r={38} skin="#F5D0B0" hair="#D9A441" mood="happy" />
            {heart(-40, -112 - ((f * 1.2) % 30), 1.6)}
            {heart(44, -120 - ((f * 1.2 + 15) % 30), 1.4)}
          </g>,
        )}
        {pan(
          rx,
          ry,
          'Moi',
          '#7FD3FF',
          <g transform={`scale(${pop(me - 6)})`}>
            <Face x={0} y={-44} r={46} skin="#F5C9A3" hair="#5A3720" mood="sad" />
          </g>,
        )}
        <circle r={24} fill="#EF476F" stroke="#1B1530" strokeWidth={6} />
      </g>
    </svg>
  );
};

const A7Scale: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const comp = Wd('s7', 'comprend');
  const autres = Wd('s7', 'autres');
  const moi = Wd('s7', 'soi-même');
  const cam: CamPos = {x: 1280, y: 560, z: 1.4};
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s7') - 10, {...cam, z: 1.3}], [E('s7') + 10, {...cam, z: 1.45}]]}>
        <Diner
          hide={['mamie', 'papa', 'maman', 'lily', 'fred', 'lucas']}
          p={{leo: {expr: exprKeys(f, [[0, 'sad'], [comp - 4, 'thinking'], [moi - 4, 'sad']]), look: [0.6, -0.2], pose: {R: [-30, 170], L: [18, -40]}, tilt: 6}}}
          table={{
            bottle: false,
            empties: false,
            extra: (
              <g transform={`translate(1010 ${XMAS_TABLE_Y + 4})`}>
                <Coupe level={0.3} bubbles={false} />
              </g>
            ),
          }}
        />
      </Camera>
      <Tint c="#1E2A6E" o={0.42} />
      <TimeTag text="Plus tard, ce soir-là…" at={S('s7') - 4} icon="moon" dur={70} />
      <Balance x={1340} y={190} t0={Wd('s7', 'oui') - 6} heavy={autres - 2} me={moi} />
    </AbsoluteFill>
  );
};

export const CH4_A: VideoDef = {
  id: 'ch4-a',
  opts: {lead: 3.8, tail: 4.4},
  shots: (tl) => {
    const {S, Wd} = at(tl);
    return [
      suiteTitle('A'),
      {from: S('s1', -8), render: () => <A1Take />, enter: {type: 'circle', color: C.A}},
      {from: S('s2', -8), render: () => <A2Sip />, enter: {type: 'zoom'}},
      {from: S('s3', -10), render: () => <A3Hot />, enter: {type: 'fade', d: 10}},
      {from: S('s4', -8), render: () => <A4Lily />, enter: {type: 'whip', dir: 'left'}},
      {from: S('s5', -8), render: () => <A5LilySays />, enter: {type: 'cut'}},
      {from: S('s6', -8), render: () => <A6PutDown />, enter: {type: 'push', dir: 'left'}},
      {from: Wd('s6', 'maintenant', 0, -6), render: () => <A6PutDown />, enter: {type: 'iris'}},
      {from: S('s7', -10), render: () => <A7Scale />, enter: {type: 'fade', d: 16}},
    ];
  },
  overlay: (tl) => <MoralPanel at={at(tl).E('s7') + 10} lines={['Même en famille, on a le droit de dire non.', 'L’alcool n’est pas fait pour les enfants.']} skill="pression" y={H * 0.74} />,
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'christmas', from: 0, to: S('s3', 0), vol: 0.6, fadeIn: 10, fadeOut: 30},
      {track: 'regret', from: S('s3', -20), to: tl.duration, vol: 0.8, fadeIn: 30, fadeOut: 40},
    ];
  },
  sfx: (tl) => {
    const {E, Wd} = at(tl);
    return [
      {sfx: 'whoosh', at: 4, vol: 0.4},
      {sfx: 'pop', at: Wd('s1', 'coupe') - 2, vol: 0.35},
      {sfx: 'applause', at: Wd('s1', 'applaudit') - 6, vol: 0.45},
      {sfx: 'blip', at: Wd('s2', 'gorgée') - 2, vol: 0.4},
      {sfx: 'stinger', at: Wd('s2', 'amer') - 6, vol: 0.3},
      {sfx: 'buzz', at: Wd('s2', 'pique') - 2, vol: 0.4},
      {sfx: 'whoosh-down', at: Wd('s2', 'grimace') - 4, vol: 0.4},
      {sfx: 'heartbeat', at: Wd('s3', 'joues') - 2, vol: 0.55},
      {sfx: 'heartbeat', at: Wd('s3', 'joues') + 30, vol: 0.55},
      {sfx: 'whoosh-down', at: Wd('s3', 'tourne') - 6, vol: 0.45},
      {sfx: 'sparkle', at: Wd('s4', 'yeux') - 4, vol: 0.45},
      {sfx: 'pop', at: Wd('s6', 'pose') + 2, vol: 0.4},
      {sfx: 'blip', at: Wd('s6', 'envie') - 4, vol: 0.4},
      {sfx: 'magic', at: Wd('s6', 'maintenant') - 6, vol: 0.4},
      {sfx: 'pop', at: Wd('s7', 'oui') - 6, vol: 0.4},
      {sfx: 'tock', at: Wd('s7', 'autres'), vol: 0.5},
      {sfx: 'ding', at: E('s7') + 10, vol: 0.4},
    ];
  },
  poster: (tl) => at(tl).Wd('s2', 'grimace', 0, 8),
};

/* =====================================================================
 * SUITE B — « Non merci, Tonton ! »
 * =================================================================== */
/** Bulle de calme : anneaux qui respirent autour d'un point (repère écran). */
const CalmAura: React.FC<{x: number; y: number; at: number; r?: number}> = ({x, y, at: t, r = 260}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 16, 0, 1, ease.out);
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 55}}>
      <circle cx={x} cy={y} r={r * k} fill="#7FD3FF" opacity={0.12} />
      {[0, 1, 2].map((i) => {
        const p = (((f - t) / 40 + i / 3) % 1 + 1) % 1;
        return <circle key={i} cx={x} cy={y} r={r * (0.75 + p * 0.55) * k} fill="none" stroke="#BDEBFF" strokeWidth={10 * (1 - p)} opacity={(1 - p) * 0.9} />;
      })}
    </svg>
  );
};

/** Fauteuil devant la cheminée (repère scène). */
const Armchair: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={-150} y={600} width={300} height={330} rx={60} fill="#8E2A2A" />
    <rect x={-120} y={630} width={240} height={250} rx={40} fill="#A63A3A" />
    <rect x={-170} y={780} width={70} height={170} rx={30} fill="#7A2222" />
    <rect x={100} y={780} width={70} height={170} rx={30} fill="#7A2222" />
    <rect x={-130} y={860} width={260} height={80} rx={26} fill="#B84A4A" />
    <rect x={-150} y={940} width={20} height={50} rx={6} fill="#4A2611" />
    <rect x={130} y={940} width={20} height={50} rx={6} fill="#4A2611" />
  </g>
);

/** Plaid posé sur les épaules de Lucas, avec un bol fumant (repère scène). */
const Blanket: React.FC<{x: number; at?: number}> = ({x, at: t = -1e9}) => {
  const {f} = useShot();
  const k = lerp(f, t, t + 12, 0, 1, ease.out);
  if (k <= 0) return null;
  const id = `plaid${x}`;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs>
        <pattern id={id} width={60} height={60} patternUnits="userSpaceOnUse">
          <rect width={60} height={60} fill="#2A9D8F" />
          <rect width={60} height={14} y={10} fill="#264653" opacity={0.55} />
          <rect width={14} height={60} x={10} fill="#264653" opacity={0.55} />
          <rect width={60} height={4} y={40} fill="#E9C46A" opacity={0.8} />
          <rect width={4} height={60} x={40} fill="#E9C46A" opacity={0.8} />
        </pattern>
      </defs>
      <g transform={`translate(0 ${(1 - k) * -120})`} opacity={k}>
        <path d={`M ${x - 112} 712 Q ${x} 662 ${x + 112} 712 L ${x + 150} 1000 Q ${x} 1034 ${x - 150} 1000 Z`} fill={`url(#${id})`} stroke="#1F6F66" strokeWidth={6} />
        <path d={`M ${x - 40} 690 Q ${x} 720 ${x + 40} 690`} stroke="#1F6F66" strokeWidth={8} fill="none" />
        {/* bol fumant tenu à deux mains */}
        <g transform={`translate(${x} 840)`}>
          <path d="M -46 -40 L 46 -40 Q 44 20 0 26 Q -44 20 -46 -40 Z" fill="#F4A261" stroke="#9C5A2B" strokeWidth={5} />
          <ellipse cx={0} cy={-40} rx={46} ry={10} fill="#7A3E1D" />
          <circle cx={-52} cy={-6} r={20} fill="#F0C5A0" />
          <circle cx={52} cy={-6} r={20} fill="#F0C5A0" />
        </g>
      </g>
    </svg>
  );
};

/** Porte de la maison qui s'ouvre, lumière chaude (repère scène, maison enneigée). */
const OpenDoor: React.FC<{at: number}> = ({at: t}) => {
  const {f} = useShot();
  const k = lerp(f, t, t + 8, 0, 1, ease.out);
  if (k <= 0) return null;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <rect x={250} y={600} width={180} height={320} rx={12} fill="#FFD38A" opacity={k} />
      <Glow cx={340} cy={760} r={300} color="#FFB347" o={0.6 * k} />
      <path d={`M 250 600 L ${250 - 60 * k} ${590} L ${250 - 60 * k} ${930} L 250 920 Z`} fill="#1B7F5A" />
      <path d={`M 340 920 L ${340 - 200 * k} 1010 L ${340 + 200 * k} 1010 Z`} fill="#FFD38A" opacity={0.35 * k} />
    </svg>
  );
};

const B1NoThanks: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const non = S('s1');
  const jus = Wd('s1', 'jus') - 8;
  const juice = f >= jus;
  const cam: CamPos = {x: 1090, y: 560, z: 1.42};
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s1') - 10, {...cam, z: 1.36}], [E('s1') + 10, cam]]}>
        <Diner
          p={{
            leo: {
              expr: exprKeys(f, [[0, 'determined'], [non + 12, 'smile'], [jus, 'happy']]),
              pose: poseKeys(f, [[0, 'sitIdle'], [non - 6, {R: [70, 115], L: [18, -40]}], [jus, P_HOLD]]),
              hands: {R: juice ? 'fist' : 'palm'},
              holdR: juice ? <AppleJuice /> : undefined,
              look: [0.8, 0],
            },
            fred: {expr: exprKeys(f, [[0, 'smile'], [non + 4, 'surprised'], [jus + 10, 'smile']]), pose: P_OFFER, holdR: <Coupe level={0.8} />, look: [-0.8, 0.2]},
            lucas: {expr: 'smirk', pose: P_HOLD, holdR: <Coupe level={0.5} />, blush: 0.6, look: [-0.8, 0]},
          }}
          table={{leoGlass: !juice}}
        />
        <Layer>{juice ? <Floaters x={943} y={690} kind="bubble" c="#FFFFFF" n={6} spread={36} s={0.45} seed="pj" /> : null}</Layer>
      </Camera>
      <Say seg="s1" who="leo" x={SEAT.leo.x} y={sayY('leo')} cam={cam} side="left" w={760} />
    </AbsoluteFill>
  );
};

const B2Insist: React.FC = () => {
  const {S, E, f} = useShot();
  const cam: CamPos = {x: 1180, y: 540, z: 1.5};
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s2') - 10, {...cam, z: 1.44}], [E('s2') + 10, {...cam, z: 1.58}]]}>
        <Diner
          p={{
            leo: {expr: 'embarrassed', pose: P_HOLD, holdR: <AppleJuice />, look: [0.8, 0], blush: 0.6},
            fred: {expr: 'laugh', pose: {R: P_OFFER.R, L: [40, 160]}, hands: {L: 'point'}, holdR: <Coupe level={0.8} />, lean: 8, look: [-0.9, 0.2]},
            lucas: {expr: 'laugh', pose: P_HOLD, holdR: <Coupe level={0.5} />, blush: 0.6, look: [-0.8, 0]},
          }}
          table={{leoGlass: false}}
        />
        <Layer>{f > S('s2') + 20 ? <Sweat x={SEAT.leo.x + 96} y={SEAT.leo.head - 70} s={1.1} /> : null}</Layer>
      </Camera>
      <Say seg="s2" who="fred" x={SEAT.fred.x} y={sayY('fred')} cam={cam} side="left" w={700} minY={345} />
      <Pressure v={lerp(f, S('s2'), E('s2'), 0.45, 0.82)} />
    </AbsoluteFill>
  );
};

const B3Calm: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const sourit = Wd('s3', 'sourit');
  const calme = Wd('s3', 'calmement');
  const cam: CamPos = {x: 940, y: 590, z: 2.1};
  const [hx, hy] = scr(cam, SEAT.leo.x, SEAT.leo.head);
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s3') - 8, {...cam, z: 2.0}], [E('s3') + 10, {...cam, z: 2.2}]]}>
        <Diner
          p={{
            leo: {
              expr: exprKeys(f, [[0, 'embarrassed'], [sourit - 6, 'smile'], [calme - 8, 'sleep'], [calme + 10, 'smile']]),
              pose: P_HOLD,
              holdR: <AppleJuice />,
              look: [0.4, 0],
              bob: f > calme - 8 && f < calme + 10 ? -Math.sin(((f - calme + 8) / 18) * Math.PI) * 10 : 0,
            },
          }}
          table={{leoGlass: false}}
        />
      </Camera>
      <CalmAura x={hx} y={hy} at={calme - 10} r={300} />
      {f > calme - 4 ? <KText text="Calme… et sûr de lui." x={W / 2} y={960} at={calme - 4} size={74} color="#FFFFFF" stroke="#1D4E89" /> : null}
      <Pressure v={lerp(f, calme - 10, calme + 24, 0.82, 0.32)} />
    </AbsoluteFill>
  );
};

const B4Toast: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const tr = Wd('s4', 'trinque') - 8;
  const cam: CamPos = {x: 1060, y: 560, z: 1.42};
  const up = f >= tr;
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s4') - 10, {...cam, z: 1.38}], [E('s4') + 10, {...cam, z: 1.48}]]}>
        <Diner
          p={{
            leo: {expr: 'happy', pose: poseKeys(f, [[0, P_HOLD], [tr, {R: [60, 160], L: [18, -40]}]]), holdR: <AppleJuice />, look: [0.8, -0.2]},
            fred: {
              expr: exprKeys(f, [[0, 'surprised'], [tr, 'laugh']]),
              pose: poseKeys(f, [[0, P_OFFER], [tr + 2, {R: [40, 150], L: [18, -40]}]]),
              holdR: <Coupe level={0.8} />,
              look: [-0.8, 0],
            },
            lucas: {expr: 'smile', pose: P_HOLD, holdR: <Coupe level={0.5} />, blush: 0.6, look: [-0.8, 0]},
          }}
          table={{leoGlass: false}}
        />
        <Layer>{up ? <Sparkles x={1080} y={560} r={120} n={8} c="#FFE27A" start={tr + 8} /> : null}</Layer>
      </Camera>
      <Say seg="s4" who="leo" x={SEAT.leo.x} y={sayY('leo')} cam={cam} side="left" w={640} />
      <Pressure v={0.3} />
    </AbsoluteFill>
  );
};

const B5Mamie: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const fred = Wd('s5', 'Fred') - 6;
  const tranq = Wd('s5', 'tranquille') - 4;
  const raison = Wd('s5', 'raison') - 6;
  const cam: CamPos = {x: 700, y: 560, z: 1.12};
  const down = f >= tranq + 4;
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s5') - 10, {...cam, z: 1.08}], [E('s5') + 10, {...cam, z: 1.14}]]}>
        <Diner
          p={{
            mamie: {
              expr: exprKeys(f, [[0, 'happy'], [fred, 'determined'], [raison, 'smile']]),
              pose: poseKeys(f, [[0, clapPose(f)], [fred, 'point'], [raison, 'thumbs']]),
              hands: f < fred ? {R: 'palm', L: 'palm'} : f < raison ? {R: 'point'} : {R: 'thumb'},
              look: [0.9, 0],
            },
            papa: {expr: 'smile', look: [-0.8, 0]},
            maman: {expr: 'happy', look: [-0.8, 0]},
            lily: {expr: 'happy', look: [-0.6, 0]},
            leo: {expr: 'proud', pose: P_HOLD, holdR: <AppleJuice />, look: [-0.8, 0]},
            fred: {
              expr: exprKeys(f, [[0, 'smile'], [fred + 6, 'surprised'], [tranq, 'embarrassed']]),
              pose: poseKeys(f, [[0, P_HOLD], [tranq, 'shrug']]),
              hands: down ? {R: 'open', L: 'open'} : undefined,
              holdR: down ? undefined : <Coupe level={0.8} />,
              look: [-0.9, 0],
            },
            lucas: {expr: 'smirk', pose: P_HOLD, holdR: <Coupe level={0.5} />, blush: 0.6, look: [-0.9, 0]},
          }}
          table={{
            leoGlass: false,
            extra: down ? (
              <g transform={`translate(1215 ${XMAS_TABLE_Y + 4})`}>
                <Coupe level={0.8} />
              </g>
            ) : null,
          }}
        />
      </Camera>
      <Say seg="s5" who="mamie" x={SEAT.mamie.x} y={sayY('mamie')} cam={cam} side="right" w={900} />
    </AbsoluteFill>
  );
};

const B6Cheers: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const tr = Wd('s6', 'trinque') - 8;
  const fier = Wd('s6', 'fier') - 6;
  const up = f >= tr;
  const toast = (fill: React.ReactNode): CP => ({pose: poseKeys(f, [[0, P_HOLD], [tr, P_TOAST]]), holdR: fill});
  const cp = <Coupe level={0.7} />;
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s6') - 10, {x: 860, y: 560, z: 1.0}], [fier - 4, {x: 870, y: 560, z: 1.04}], [fier + 16, {x: 960, y: 560, z: 1.5}], [E('s6') + 20, {x: 960, y: 560, z: 1.56}]]}>
        <Diner
          p={{
            mamie: {expr: 'laugh', ...toast(cp)},
            papa: {expr: 'happy', ...toast(cp)},
            maman: {expr: 'happy', ...toast(cp)},
            lily: {expr: 'laugh', ...toast(<Tumbler fill="#FB8500" level={0.7} />)},
            leo: {expr: exprKeys(f, [[0, 'happy'], [fier, 'proud']]), ...toast(<AppleJuice />)},
            fred: {expr: 'laugh', ...toast(cp)},
            lucas: {expr: 'laugh', blush: 0.6, ...toast(<Coupe level={0.5} />)},
          }}
          table={{leoGlass: false}}
        />
        <Layer>
          {up ? <Sparkles x={860} y={330} r={700} n={18} c="#FFE27A" start={tr + 6} /> : null}
          {f > fier ? (
            <>
              <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                <Glow cx={SEAT.leo.x} cy={SEAT.leo.head} r={260} color="#FFE27A" o={lerp(f, fier, fier + 12, 0, 0.7)} />
              </svg>
              <div style={{position: 'absolute', left: 1120, top: 410, transform: `translate(-50%, -50%) scale(${lerp(f, fier + 4, fier + 18, 0, 1, ease.back)})`}}>
                <PowerBadge id="confiance" size={150} glow={1} />
              </div>
            </>
          ) : null}
        </Layer>
      </Camera>
      {f > fier + 6 ? <KText text="Fier de lui !" x={W / 2} y={120} at={fier + 6} size={100} color="#FFFFFF" stroke={CH.color} /> : null}
    </AbsoluteFill>
  );
};

/** Lucas, malade, sur le banc du jardin. */
const LUCAS_BENCH = {x: 2140, y: 1235};
/** Avant du banc (redessiné devant les personnes assises). */
const BenchFront: React.FC = () => (
  <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <g transform="translate(2050 0)">
      <rect x={-176} y={812} width={352} height={32} rx={10} fill="#6B4226" />
      <rect x={-176} y={806} width={352} height={12} rx={6} fill="#FFFFFF" />
      <rect x={-166} y={850} width={352} height={22} rx={8} fill="#5A3720" />
    </g>
  </svg>
);
const B7Garden: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const tr = Wd('s7', 'trouve') - 10;
  const pale = Wd('s7', 'pâle');
  const froid = Wd('s7', 'froid');
  const trop = Wd('s7', 'trop');
  const lx = lerp(f, tr, tr + 46, 1500, 1820, ease.out);
  const walking = f > tr && f < tr + 44;
  const shiver = Math.sin(f * 1.9) * 3;
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s7') - 10, {x: 1640, y: 600, z: 1.0}], [Wd('s7', 'jardin'), {x: 1950, y: 620, z: 1.22}], [trop - 6, {x: 2010, y: 640, z: 1.42}], [E('s7') + 10, {x: 2020, y: 640, z: 1.48}]]}>
        <SnowyHouse />
        <Layer>
          <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <g transform="translate(2330 985) rotate(78)">
              <Coupe level={0} bubbles={false} />
            </g>
          </svg>
          <Character id="lucas" x={LUCAS_BENCH.x + shiver} y={LUCAS_BENCH.y} face={-1} sit expr="sick" pose="crossed" skinTint="#A8D5A0" skinTintAmt={0.45} blush={0} look={[-0.5, 0.3]} tilt={-6} />
          <BenchFront />
          <Floaters x={LUCAS_BENCH.x - 30} y={500} kind="steam" c="#FFFFFF" n={3} spread={40} s={0.5} seed="lb" />
          <Character
            id="leo"
            x={lx}
            y={SNOW_FLOOR}
            face={1}
            walk={walking ? (f - tr) / 12 : undefined}
            expr={exprKeys(f, [[0, 'smile'], [Wd('s7', 'Lucas') - 4, 'surprised'], [pale, 'worried']])}
            pose="idle"
            look={[0.8, 0.2]}
          />
        </Layer>
      </Camera>
      <TimeTag text="Un peu plus tard…" at={S('s7') - 4} icon="moon" dur={70} />
      <Signal x={1600} y={250} at={pale - 2} label="Tout pâle" c="#2A9D8F">
        <Face x={0} y={0} r={48} skin="#CFE8B8" mood="sick" />
      </Signal>
      <Signal x={1600} y={460} at={froid - 2} label="Il fait froid" c="#3A86FF">
        <rect x={-12} y={-56} width={24} height={86} rx={12} fill="#FFFFFF" stroke="#3A86FF" strokeWidth={6} />
        <circle cx={0} cy={40} r={22} fill="#3A86FF" />
        <rect x={-5} y={-10} width={10} height={50} fill="#3A86FF" />
        <path d="M 36 -40 l 20 -10 M 36 -20 l 24 0 M 36 0 l 20 10" stroke="#7FD3FF" strokeWidth={6} strokeLinecap="round" />
      </Signal>
      <Signal x={1600} y={670} at={trop - 2} label="Il a trop bu" c="#EF476F">
        <g transform="translate(0 50) scale(0.9)">
          <Coupe level={0.2} bubbles={false} />
        </g>
        <path d="M -52 -52 L 52 52" stroke="#EF476F" strokeWidth={14} strokeLinecap="round" />
      </Signal>
    </AbsoluteFill>
  );
};

const B8Help: React.FC = () => {
  const {S, Wd, f} = useShot();
  const seul = Wd('s8', 'seul') - 8;
  const court = Wd('s8', 'court') - 6;
  const adultes = Wd('s8', 'adultes') - 6;
  const inside = Wd('s8', 'Lucas') - 8;
  const chaud = Wd('s8', 'chaud') - 6;
  const charge = Wd('s8', 'charge') - 6;
  if (f < inside) {
    const running = f >= court && f < adultes - 2;
    const lx = lerp(f, court, adultes - 2, 1915, 340, (t) => t);
    const run = Math.floor(f / 4) % 2 === 0 ? 'run1' : 'run2';
    const px = lerp(f, adultes + 2, adultes + 40, 340, 1000, ease.out);
    const fx = lerp(f, adultes + 12, adultes + 50, 340, 690, ease.out);
    return (
      <AbsoluteFill>
        <Camera keys={[[S('s8') - 10, {x: 2030, y: 640, z: 1.45}], [court, {x: 2020, y: 640, z: 1.4}], [adultes - 4, {x: 640, y: 620, z: 1.12}], [inside, {x: 760, y: 620, z: 1.12}]]}>
          <SnowyHouse />
          <Layer>
            <OpenDoor at={adultes - 4} />
            <Character id="lucas" x={LUCAS_BENCH.x + Math.sin(f * 1.9) * 3} y={LUCAS_BENCH.y} face={-1} sit expr={exprKeys(f, [[0, 'sick'], [seul + 10, 'tired']])} pose="crossed" skinTint="#A8D5A0" skinTintAmt={0.45} blush={0} look={[-0.7, 0]} tilt={-4} />
            <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              <g transform="translate(2330 985) rotate(78)">
                <Coupe level={0} bubbles={false} />
              </g>
            </svg>
            {f > adultes + 12 ? <Character id="fred" x={fx} y={SNOW_FLOOR} face={1} walk={(f - adultes) / 7 + 0.3} expr="worried" pose={Math.floor(f / 4) % 2 === 0 ? 'run2' : 'run1'} look={[0.8, 0]} /> : null}
            {f > adultes + 2 ? <Character id="papa" x={px} y={SNOW_FLOOR} face={1} walk={(f - adultes) / 7} expr="worried" pose={Math.floor(f / 4) % 2 === 0 ? 'run1' : 'run2'} look={[0.8, 0]} /> : null}
            {f < court ? (
              <Character id="leo" x={1915} y={1059} face={1} sit expr={exprKeys(f, [[0, 'worried'], [seul + 8, 'caring']])} pose={poseKeys(f, [[0, 'sitIdle'], [seul, {R: [150, 100], L: [18, -40]}]])} hands={{R: 'open'}} look={[0.8, 0]} />
            ) : running ? (
              <Character id="leo" x={lx} y={SNOW_FLOOR} face={-1} walk={(f - court) / 6} expr="determined" pose={run} look={[-0.8, 0]} />
            ) : null}
            <BenchFront />
            {f < court && f > seul + 6 ? <Floaters x={2030} y={380} kind="heart" c="#FF5C8A" n={4} spread={90} s={0.8} seed="bh" /> : null}
          </Layer>
        </Camera>
        {running ? <SpeedLines c="#FFFFFF" o={0.35} /> : null}
        {f >= court ? <KText text="Vite, les adultes !" x={W / 2} y={150} at={court + 2} size={96} color="#FFFFFF" stroke="#C1121F" rot={-3} /> : null}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Camera keys={[[inside - 4, {x: 1400, y: 640, z: 1.22}], [charge + 30, {x: 1410, y: 630, z: 1.32}]]}>
        <ChristmasDining />
        <Layer>
          <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <Fire x={1720} y={850} s={0.9} />
            <Glow cx={1500} cy={760} r={520} color="#FFB347" o={lerp(f, chaud - 6, chaud + 14, 0.2, 0.55)} />
            <Armchair x={1430} />
          </svg>
          <Character id="lucas" x={1430} y={1300} face={-1} sit hideLegs expr={exprKeys(f, [[0, 'tired'], [charge, 'smile']])} pose="sitIdle" skinTint="#A8D5A0" skinTintAmt={lerp(f, inside, charge + 20, 0.4, 0.18)} blush={0.2} look={[-0.6, 0.1]} />
          <Blanket x={1430} at={inside - 2} />
          <Floaters x={1430} y={770} kind="steam" c="#FFFFFF" n={4} spread={40} s={0.6} seed="bw" />
          <Character id="mamie" x={1690} y={1010} face={-1} expr="caring" pose={poseKeys(f, [[0, 'idle'], [charge - 4, {R: [53, -8], L: [9, 4]}]])} holdR={f > charge - 4 ? <Tumbler fill="#BDE0FE" level={0.8} /> : undefined} look={[-0.8, 0.3]} />
          <Character id="papa" x={1030} y={1010} face={1} expr="caring" pose={poseKeys(f, [[0, 'idle'], [chaud - 4, 'heart']])} look={[0.8, 0.3]} />
          <Character id="leo" x={1200} y={1010} face={1} expr={exprKeys(f, [[0, 'worried'], [charge, 'smile']])} look={[0.8, 0]} />
        </Layer>
      </Camera>
      {f > charge - 2 ? <KText text="Au chaud, et pas tout seul." x={W / 2} y={1000} at={charge - 2} size={80} color="#FFFFFF" stroke="#9C3B1E" /> : null}
    </AbsoluteFill>
  );
};

const B9Thanks: React.FC = () => {
  const {S, E, f} = useShot();
  const cam: CamPos = {x: 1350, y: 610, z: 1.55};
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s9') - 10, {...cam, z: 1.5}], [E('s9') + 30, {...cam, z: 1.6}]]}>
        <ChristmasDining />
        <Layer>
          <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <Fire x={1720} y={850} s={0.9} />
            <Glow cx={1500} cy={760} r={520} color="#FFB347" o={0.55} />
            <Armchair x={1430} />
          </svg>
          <Character id="lucas" x={1430} y={1300} face={-1} sit hideLegs expr={exprKeys(f, [[0, 'smile'], [S('s9') + 40, 'tired'], [S('s9') + 70, 'smile']])} pose="sitIdle" skinTint="#A8D5A0" skinTintAmt={0.15} blush={0.3} look={[-0.8, 0]} />
          <Blanket x={1430} />
          <Floaters x={1430} y={770} kind="steam" c="#FFFFFF" n={4} spread={40} s={0.6} seed="bw" />
          <Character id="leo" x={1200} y={1010} face={1} expr={exprKeys(f, [[0, 'smile'], [E('s9') - 10, 'happy']])} pose={poseKeys(f, [[0, 'idle'], [E('s9') - 10, 'thumbs']])} hands={{R: 'thumb'}} look={[0.8, 0]} />
        </Layer>
      </Camera>
      <Say seg="s9" who="lucas" x={1430} y={1300 - 123} cam={cam} side="right" w={660} />
    </AbsoluteFill>
  );
};

export const CH4_B: VideoDef = {
  id: 'ch4-b',
  opts: {lead: 3.8, tail: 4.4},
  shots: (tl) => {
    const {S, Wd} = at(tl);
    return [
      suiteTitle('B'),
      {from: S('s1', -8), render: () => <B1NoThanks />, enter: {type: 'circle', color: C.B}},
      {from: S('s2', -8), render: () => <B2Insist />, enter: {type: 'push', dir: 'left'}},
      {from: S('s3', -8), render: () => <B3Calm />, enter: {type: 'zoom'}},
      {from: S('s4', -8), render: () => <B4Toast />, enter: {type: 'cut'}},
      {from: S('s5', -8), render: () => <B5Mamie />, enter: {type: 'whip', dir: 'right'}},
      {from: S('s6', -8), render: () => <B6Cheers />, enter: {type: 'cut'}},
      {from: S('s7', -10), render: () => <B7Garden />, enter: {type: 'wipe', color: '#0B1033'}},
      {from: S('s8', -8), render: () => <B8Help />, enter: {type: 'cut'}},
      {from: Wd('s8', 'Lucas', 0, -8), render: () => <B8Help />, enter: {type: 'circle', color: '#FFB347'}},
      {from: S('s9', -8), render: () => <B9Thanks />, enter: {type: 'fade', d: 10}},
    ];
  },
  overlay: (tl) => <MoralPanel at={at(tl).E('s9') + 8} lines={['Dire non, c’est possible… même avec le sourire !', 'Quelqu’un a trop bu ? On reste avec lui et on prévient un adulte.']} skill="pression" y={H * 0.74} />,
  music: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {track: 'christmas', from: 0, to: S('s7', 0), vol: 0.65, fadeIn: 10, fadeOut: 30},
      {track: 'night', from: S('s7', -20), to: Wd('s8', 'Lucas'), vol: 0.75, fadeIn: 30, fadeOut: 20},
      {track: 'calm', from: Wd('s8', 'Lucas', 0, -16), to: tl.duration, vol: 0.75, fadeIn: 20, fadeOut: 40},
    ];
  },
  sfx: (tl) => {
    const {S, E, Wd} = at(tl);
    return [
      {sfx: 'whoosh', at: 4, vol: 0.4},
      {sfx: 'pop', at: Wd('s1', 'jus') - 8, vol: 0.35},
      {sfx: 'wind', at: Wd('s3', 'calmement') - 10, vol: 0.4},
      {sfx: 'sparkle', at: Wd('s3', 'calmement') - 4, vol: 0.4},
      {sfx: 'clink', at: Wd('s4', 'trinque'), vol: 0.5},
      {sfx: 'success', at: Wd('s5', 'raison') - 6, vol: 0.4},
      {sfx: 'clink', at: Wd('s6', 'trinque'), vol: 0.5},
      {sfx: 'clink', at: Wd('s6', 'trinque') + 7, vol: 0.4},
      {sfx: 'levelup', at: Wd('s6', 'fier') - 2, vol: 0.45},
      {sfx: 'wind', at: S('s7', 0), vol: 0.5},
      {sfx: 'heartbeat', at: Wd('s7', 'pâle') - 2, vol: 0.5},
      {sfx: 'heartbeat', at: Wd('s7', 'trop') - 2, vol: 0.55},
      {sfx: 'whoosh', at: Wd('s8', 'court') - 6, vol: 0.5},
      {sfx: 'knock', at: Wd('s8', 'adultes') - 8, vol: 0.4},
      {sfx: 'magic', at: Wd('s8', 'Lucas') - 8, vol: 0.35},
      {sfx: 'ding', at: E('s9') + 8, vol: 0.4},
    ];
  },
  poster: (tl) => at(tl).Wd('s6', 'fier', 0, 20),
};

/* =====================================================================
 * SUITE C — demander à ses parents
 * =================================================================== */
const P_PUT_TEEN: Pose = {R: [52, -42], L: [18, -40]}; // Lucas repose sa coupe (x ≈ 1480)

/** Carte « cerveau en construction » (repère écran). */
const BrainCard: React.FC<{x: number; y: number; at: number; sub: number}> = ({x, y, at: t, sub}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 14, 0, 1, ease.back);
  const q = lerp(f, sub, sub + 12, 0, 1, ease.out);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 600, transform: `translate(-50%, -50%) scale(${k}) rotate(2deg)`, background: '#FFFFFF', borderRadius: 40, border: '8px solid #FFB703', boxShadow: '0 14px 0 #C77D00, 0 30px 60px rgba(0,0,0,0.3)', padding: '20px 26px 26px', textAlign: 'center', zIndex: 70}}>
      <div style={{height: 22, margin: '0 -26px', background: 'repeating-linear-gradient(-45deg, #FFB703 0 26px, #1B1530 26px 52px)'}} />
      <svg width={548} height={360} viewBox="-274 -250 548 380" style={{display: 'block'}}>
        <g transform={`translate(0 ${Math.sin(f * 0.15) * 4}) scale(1.05)`}>
          <Brain mode="works" />
        </g>
      </svg>
      <div style={{fontFamily: F.title, fontSize: 52, color: C.ink, lineHeight: 1.05}}>Cerveau en construction</div>
      <div style={{fontFamily: F.round, fontWeight: 800, fontSize: 40, color: '#C77D00', marginTop: 8, opacity: q, transform: `translateY(${(1 - q) * 14}px)`}}>chantier jusqu’à 25 ans environ</div>
    </div>
  );
};

/** Ampoule « idée » (repère écran). */
const Bulb: React.FC<{x: number; y: number; at: number}> = ({x, y, at: t}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 12, 0, 1, ease.back);
  const on = f > t + 6;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 60}}>
      <g transform={`translate(${x} ${y + Math.sin(f * 0.2) * 5}) scale(${k})`}>
        {on ? <Glow cx={0} cy={-10} r={170} color="#FFE45C" o={0.85} /> : null}
        {on
          ? new Array(10).fill(0).map((_, i) => (
              <rect key={i} x={-6} y={-150 - (Math.sin(f * 0.4 + i) + 1) * 6} width={12} height={36} rx={6} fill="#FFD166" transform={`rotate(${i * 36})`} />
            ))
          : null}
        <path d="M -60 -20 C -60 -90 60 -90 60 -20 C 60 16 34 30 30 60 L -30 60 C -34 30 -60 16 -60 -20 Z" fill={on ? '#FFE45C' : '#F1F5F9'} stroke="#1B1530" strokeWidth={8} />
        <rect x={-30} y={60} width={60} height={34} rx={8} fill="#8D99AE" stroke="#1B1530" strokeWidth={7} />
        <path d="M -22 74 L 22 74 M -22 86 L 22 86" stroke="#1B1530" strokeWidth={5} />
        <path d="M -18 30 Q -10 -10 0 20 Q 10 -10 18 30" stroke="#E36414" strokeWidth={6} fill="none" />
      </g>
    </svg>
  );
};

/** Bouteille qui verse (repère écran, au-dessus du grand verre). */
const Pour: React.FC<{x: number; y: number; t0: number; t1: number; c: string; label: string; kind: 'carton' | 'syrup'}> = ({x, y, t0, t1, c, label, kind}) => {
  const {f} = useShot();
  if (f < t0 - 6 || f > t1 + 14) return null;
  const k = Math.min(lerp(f, t0 - 6, t0 + 4, 0, 1, ease.out), lerp(f, t1, t1 + 14, 1, 0));
  const tilt = lerp(f, t0 - 6, t0 + 6, 0, 1, ease.inOut);
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 55, opacity: k}}>
      {tilt > 0.6 && f < t1 ? <path d={`M ${x - 64} ${y + 54} Q ${x - 80} ${y + 160} ${W / 2 + 10} ${y + 330}`} stroke={c} strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.9} /> : null}
      <g transform={`translate(${x} ${y}) rotate(${-115 * tilt})`}>
        {kind === 'carton' ? (
          <g>
            <rect x={-60} y={-200} width={120} height={200} rx={10} fill="#FFFFFF" stroke="#1B1530" strokeWidth={6} />
            <path d="M -60 -200 L 0 -250 L 60 -200 Z" fill="#FFB703" stroke="#1B1530" strokeWidth={6} />
            <circle cx={0} cy={-100} r={40} fill="#FB8500" />
            <circle cx={0} cy={-100} r={28} fill="#FFB703" />
          </g>
        ) : (
          <g>
            <path d="M -40 0 L -40 -130 Q -40 -160 -14 -170 L -14 -220 L 14 -220 L 14 -170 Q 40 -160 40 -130 L 40 0 Z" fill="#D00000" stroke="#1B1530" strokeWidth={6} />
            <rect x={-30} y={-110} width={60} height={50} rx={8} fill="#FFFFFF" />
            <circle cx={0} cy={-85} r={14} fill="#D00000" />
          </g>
        )}
      </g>
      <text x={x} y={y + 120} textAnchor="middle" fontFamily={F.title} fontSize={54} fill="#FFFFFF" stroke="#1B1530" strokeWidth={10} paintOrder="stroke">
        {label}
      </text>
    </svg>
  );
};

/** Glaçons qui tombent dans le verre (repère écran). */
const IceDrop: React.FC<{t0: number; cx: number; top: number}> = ({t0, cx, top}) => {
  const {f} = useShot();
  if (f < t0) return null;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 56}}>
      {[-90, 10, 80, -30].map((dx, i) => {
        const t = f - t0 - i * 4;
        if (t < 0) return null;
        const yy = Math.min(top + 120, -200 + t * t * 1.6 + t * 12);
        const o = lerp(t, 22, 30, 1, 0);
        return <rect key={i} x={cx + dx - 34} y={yy - 34} width={68} height={68} rx={14} fill="#E0FBFF" stroke="#7FD3FF" strokeWidth={6} opacity={o} transform={`rotate(${t * 9 + i * 20} ${cx + dx} ${yy})`} />;
      })}
      {f > t0 + 12 && f < t0 + 34
        ? new Array(8).fill(0).map((_, i) => {
            const a = -Math.PI / 2 + (i - 3.5) * 0.32;
            const d = (f - t0 - 12) * 9;
            return <circle key={i} cx={cx + Math.cos(a) * d} cy={top + Math.sin(a) * d * 0.7} r={10} fill="#FFFFFF" opacity={lerp(f, t0 + 20, t0 + 34, 1, 0)} />;
          })
        : null}
    </svg>
  );
};

/** Plateau de cocktails (tenu par Mamie). */
const Tray: React.FC<{n?: number}> = ({n = 4}) => (
  <g>
    {new Array(n).fill(0).map((_, i) => (
      <g key={i} transform={`translate(${(i - (n - 1) / 2) * 62} -4) scale(0.4)`}>
        <Mocktail />
      </g>
    ))}
    <ellipse cx={0} cy={0} rx={150} ry={20} fill="#C0C7D1" stroke="#5C677D" strokeWidth={5} />
  </g>
);

/** Polaroïd sépia « autrefois » (repère écran). */
const OldPhoto: React.FC<{x: number; y: number; at: number; stamp: number}> = ({x, y, at: t, stamp}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 14, 0, 1, ease.back);
  const st = lerp(f, stamp, stamp + 8, 2.2, 1, ease.out);
  return (
    <div style={{position: 'absolute', left: x - 260, top: y - 250, transform: `rotate(-6deg) scale(${k})`, zIndex: 66}}>
      <div style={{background: '#FFF8E7', padding: '16px 16px 0', borderRadius: 8, boxShadow: '0 20px 50px rgba(0,0,0,0.35)', filter: 'sepia(0.85) contrast(0.95)'}}>
        <Mini w={488} h={340} radius={4} focus={[960, 640]} zoom={1.7}>
          <SoftBg c1="#F3DFC1" c2="#D8B98C" seed="old" />
          <Layer>
            <Character id="kid3" x={900} y={1200} s={1.5} face={1} expr="happy" pose={{R: [60, 150], L: [9, 4]}} holdR={<g transform="scale(0.9)"><CiderBottle /></g>} />
          </Layer>
        </Mini>
        <div style={{height: 86, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Caveat", cursive', fontWeight: 700, fontSize: 52, color: '#3B2A1A'}}>Autrefois…</div>
      </div>
      {f > stamp ? (
        <div style={{position: 'absolute', left: 40, top: 150, transform: `rotate(-14deg) scale(${st})`, border: '8px solid #D62828', borderRadius: 16, padding: '6px 20px 0', fontFamily: F.title, fontSize: 56, color: '#D62828', background: alpha('#FFFFFF', 0.75), whiteSpace: 'nowrap', opacity: lerp(f, stamp, stamp + 4, 0, 1)}}>On ne savait pas !</div>
      ) : null}
    </div>
  );
};

/** Éclairs de « mal de tête » (repère scène). */
const Ache: React.FC<{x: number; y: number; at: number}> = ({x, y, at: t}) => {
  const {f} = useShot();
  if (f < t) return null;
  const k = lerp(f, t, t + 8, 0, 1, ease.back);
  const j = Math.sin(f * 1.3) * 4;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${x + sd * (150 + j)} ${y - 60}) scale(${k * sd} ${k})`}>
          <path d="M 0 0 L 30 -20 L 18 6 L 50 -6" stroke="#EF476F" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 4 40 L 36 26 L 24 50 L 56 42" stroke="#FFB703" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  );
};

const C12Ask: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const tourne = Wd('s1', 'tourne') - 4;
  const ask = S('s2');
  const turned = f >= tourne;
  const cam: CamPos = {x: 760, y: 560, z: 1.3};
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s1') - 10, {x: 900, y: 560, z: 1.32}], [tourne + 6, cam], [E('s2') + 10, {...cam, z: 1.36}]]}>
        <Diner
          p={{
            papa: {expr: exprKeys(f, [[0, 'smile'], [ask, 'surprised'], [ask + 30, 'caring']]), look: [0.9, 0]},
            maman: {expr: exprKeys(f, [[0, 'smile'], [ask, 'surprised'], [ask + 24, 'caring']]), look: [0.9, 0]},
            lily: {expr: 'neutral', look: turned ? [-0.8, 0] : [0.8, 0]},
            leo: {
              face: turned ? -1 : 1,
              expr: exprKeys(f, [[0, 'worried'], [tourne, 'thinking'], [ask, 'neutral']]),
              pose: poseKeys(f, [[0, 'sitIdle'], [ask - 4, 'shrug']]),
              hands: {R: 'open', L: 'open'},
              look: turned ? [-0.9, 0] : [0.8, 0],
            },
            fred: {expr: exprKeys(f, [[0, 'smile'], [ask + 10, 'surprised']]), pose: P_OFFER, holdR: <Coupe level={0.8} />, look: [-0.9, 0.2]},
            lucas: {expr: 'smirk', pose: P_HOLD, holdR: <Coupe level={0.5} />, blush: 0.6},
          }}
        />
      </Camera>
      <Say seg="s2" who="leo" x={SEAT.leo.x} y={sayY('leo')} cam={cam} side="left" w={640} />
    </AbsoluteFill>
  );
};

const C3Papa: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const alc = Wd('s3', 'alcool') - 4;
  const enf = Wd('s3', 'enfants') - 6;
  const cer = Wd('s3', 'cerveau') - 6;
  const cons = Wd('s3', 'construction');
  const cam: CamPos = {x: 560, y: 540, z: 1.35};
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s3') - 10, {...cam, z: 1.3}], [E('s3') + 10, {...cam, z: 1.4}]]}>
        <Diner
          p={{
            papa: {
              expr: exprKeys(f, [[0, 'caring'], [alc, 'determined'], [cer, 'smile']]),
              pose: poseKeys(f, [[0, {R: [50, 110], L: [18, -40]}], [enf, 'point'], [cer, 'head']]),
              hands: {R: f < enf ? 'open' : f < cer ? 'point' : 'point'},
              look: [0.9, 0],
            },
            maman: {expr: exprKeys(f, [[0, 'caring'], [enf, 'smile']]), look: [0.9, 0]},
            lily: {expr: 'neutral', look: [-0.6, 0]},
            leo: {face: -1, expr: exprKeys(f, [[0, 'neutral'], [cer, 'surprised'], [cons + 10, 'smile']]), look: [-0.9, 0]},
          }}
        />
      </Camera>
      <Say seg="s3" who="papa" x={SEAT.papa.x} y={sayY('papa')} cam={cam} side="right" w={900} />
      <BrainCard x={1480} y={640} at={cer} sub={cons - 4} />
    </AbsoluteFill>
  );
};

const C4Fred: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const cidre = Wd('s4', 'cidre') - 8;
  const rien = Wd('s4', 'rien') - 4;
  const cam: CamPos = {x: 1250, y: 520, z: 1.4};
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s4') - 10, {...cam, z: 1.35}], [E('s4') + 10, {...cam, z: 1.45}]]}>
        <Diner
          p={{
            leo: {expr: 'smile', look: [0.8, -0.2]},
            fred: {expr: exprKeys(f, [[0, 'surprised'], [S('s4') + 14, 'embarrassed'], [rien, 'laugh']]), pose: poseKeys(f, [[0, 'sitIdle'], [S('s4') + 8, 'head']]), look: [-0.6, -0.2]},
            lucas: {expr: 'smile', pose: P_HOLD, holdR: <Coupe level={0.5} />, blush: 0.6, look: [-0.6, 0]},
          }}
          table={{
            extra: (
              <g transform={`translate(1215 ${XMAS_TABLE_Y + 4})`}>
                <Coupe level={0.8} />
              </g>
            ),
          }}
        />
      </Camera>
      <Say seg="s4" who="fred" x={SEAT.fred.x} y={sayY('fred')} cam={cam} side="left" w={760} minY={345} />
      <OldPhoto x={440} y={640} at={cidre} stamp={rien} />
    </AbsoluteFill>
  );
};

const C5Recipe: React.FC = () => {
  const {S, Wd, f} = useShot();
  const idee = Wd('s5', 'idée') - 4;
  const prep = Wd('s5', 'prépare') - 6;
  const sans = Wd('s5', 'sans') - 4;
  const jus = Wd('s5', 'jus') - 6;
  const gren = Wd('s5', 'grenadine') - 6;
  const glac = Wd('s5', 'glaçons') - 6;
  if (f < prep) {
    const cam: CamPos = {x: 250, y: 540, z: 1.6};
    const [hx, hy] = scr(cam, SEAT.mamie.x, SEAT.mamie.head);
    return (
      <AbsoluteFill>
        <Camera keys={[[S('s5') - 10, {...cam, z: 1.5}], [prep, cam]]}>
          <Diner
            p={{
              mamie: {expr: exprKeys(f, [[0, 'thinking'], [idee, 'happy']]), pose: poseKeys(f, [[0, 'sitIdle'], [idee, {R: [40, 168], L: [18, -40]}]]), hands: {R: 'point'}, look: [0.4, -0.5]},
              papa: {expr: 'smile', look: [-0.8, 0]},
            }}
          />
        </Camera>
        <Bulb x={hx - 40} y={hy - 270} at={idee} />
      </AbsoluteFill>
    );
  }
  const p = f < gren + 2 ? lerp(f, jus + 4, gren, 0, 0.4) : f < glac + 10 ? lerp(f, gren + 4, glac - 4, 0.4, 0.58) : lerp(f, glac + 10, glac + 24, 0.7, 1);
  const glassTop = 960 - 150 * 3.3;
  return (
    <AbsoluteFill>
      <SoftBg c1="#FFD166" c2="#FF9F1C" shapes={['#FFFFFF', '#FFE8B0']} seed="mk" />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <ellipse cx={W / 2} cy={968} rx={190} ry={30} fill="#C77D00" opacity={0.35} />
        <g transform={`translate(${W / 2} 960) scale(3.3)`}>
          <Mocktail progress={p} />
        </g>
      </svg>
      <Pour x={1420} y={300} t0={jus} t1={gren - 6} c="#FFB703" label="Jus d’orange" kind="carton" />
      <Pour x={1420} y={300} t0={gren} t1={glac - 6} c="#D00000" label="Grenadine" kind="syrup" />
      <IceDrop t0={glac} cx={W / 2} top={glassTop} />
      <Checklist
        x={360}
        y={250}
        w={560}
        title="Le cocktail de Mamie"
        color="#E36414"
        items={[
          {text: 'Jus d’orange', at: jus},
          {text: 'Grenadine', at: gren},
          {text: 'Plein de glaçons !', at: glac},
        ]}
      />
      {f > sans ? (
        <div style={{position: 'absolute', left: 1640, top: 790, transform: `translate(-50%, -50%) rotate(-10deg) scale(${lerp(f, sans, sans + 12, 0, 1, ease.back)})`, width: 270, height: 270, borderRadius: 135, background: '#3DDC97', border: '10px solid #FFFFFF', boxShadow: '0 14px 30px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 70}}>
          <div style={{fontFamily: F.title, fontSize: 92, color: '#FFFFFF', lineHeight: 1, textShadow: outline('#1B7F5A', 5)}}>0 %</div>
          <div style={{fontFamily: F.title, fontSize: 40, color: '#FFFFFF', textShadow: outline('#1B7F5A', 4)}}>d’alcool</div>
        </div>
      ) : null}
      {f > glac + 16 ? <Sparkles x={W / 2} y={560} r={300} n={12} c="#FFFFFF" start={glac + 16} /> : null}
    </AbsoluteFill>
  );
};

const C6Tray: React.FC = () => {
  const {S, E, f} = useShot();
  const cam: CamPos = {x: 420, y: 470, z: 1.35};
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s6') - 10, {...cam, z: 1.3}], [E('s6') + 10, {...cam, z: 1.38}]]}>
        <ChristmasDining />
        <Layer>
          <Character id="mamie" x={140} y={1000} face={1} expr="laugh" pose="holdBoth" holdR={<Tray />} look={[0.6, -0.1]} bob={-Math.abs(Math.sin(f * 0.25)) * 8} />
        </Layer>
        <Family hide={['mamie']} p={{papa: {expr: 'happy', look: [-0.8, -0.3]}, maman: {expr: 'laugh', look: [-0.8, -0.3]}, lily: {expr: 'laugh', look: [-0.8, -0.3]}, leo: {expr: 'happy', look: [-0.8, -0.3]}}} />
        <Table />
      </Camera>
      <Say seg="s6" who="mamie" x={140} y={1000} cam={cam} side="right" w={720} />
    </AbsoluteFill>
  );
};

const C7Lucas: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const pose = Wd('s7', 'pose') - 6;
  const gout = Wd('s7', 'goûter') - 6;
  const tete = Wd('s7', 'tête') - 8;
  const down = f >= pose + 6;
  const k = sipK(f, gout + 10, tete - 12);
  const glass = f >= gout ? (
    <g transform={`rotate(${-40 * k}) scale(0.55)`}>
      <Mocktail />
    </g>
  ) : f < pose + 6 ? (
    <Coupe level={0.5} />
  ) : undefined;
  const cam: CamPos = {x: 1480, y: 540, z: 1.6};
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s7') - 10, {...cam, z: 1.55}], [E('s7') + 10, {...cam, z: 1.66}]]}>
        <Diner
          p={{
            fred: {expr: 'smile', pose: P_HOLD, holdR: <g transform="scale(0.55)"><Mocktail /></g>, look: [0.8, 0]},
            lucas: {
              expr: exprKeys(f, [[0, 'smirk'], [pose, 'neutral'], [gout + 10, 'sleep'], [gout + 30, 'smile'], [tete, 'tired']]),
              pose: f >= tete ? poseKeys(f, [[tete - 8, mix(P_HOLD, P_SIP, k)], [tete, 'head']]) : f >= gout ? mix(P_HOLD, P_SIP, k) : poseKeys(f, [[0, P_HOLD], [pose - 6, P_PUT_TEEN], [pose + 8, P_HOLD]]),
              holdR: f >= tete ? undefined : glass,
              hands: f >= tete ? {R: 'open'} : undefined,
              blush: 0.5,
              look: [-0.5, 0],
            },
          }}
          table={{
            mocktails: ['leo', 'lily'],
            extra: down ? (
              <g transform={`translate(1480 ${XMAS_TABLE_Y + 4})`}>
                <Coupe level={0.5} bubbles={false} />
              </g>
            ) : null,
          }}
        />
        <Layer>
          <Ache x={SEAT.lucas.x} y={SEAT.lucas.head} at={tete + 4} />
        </Layer>
      </Camera>
      {f > tete + 6 ? <KText text="Aïe… ma tête !" x={600} y={190} at={tete + 6} size={84} color="#FFFFFF" stroke="#C1121F" rot={-5} /> : null}
    </AbsoluteFill>
  );
};

const C8Family: React.FC = () => {
  const {S, E, Wd, f} = useShot();
  const comp = Wd('s8', 'compris') - 6;
  const dem = Wd('s8', 'demander') - 6;
  const fam = Wd('s8', 'famille') - 10;
  const toast = (who: Who, glass: React.ReactNode): CP => ({pose: poseKeys(f, [[0, P_HOLD], [fam + (who.length % 3) * 2, P_TOAST]]), holdR: glass});
  const mk = (
    <g transform="scale(0.5)">
      <Mocktail />
    </g>
  );
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s8') - 10, {x: 940, y: 590, z: 1.75}], [dem - 16, {x: 940, y: 580, z: 1.6}], [dem + 10, {x: 870, y: 565, z: 1.02}], [E('s8') + 30, {x: 860, y: 565, z: 1.0}]]}>
        <Diner
          p={{
            mamie: {expr: 'happy', ...toast('mamie', mk)},
            papa: {expr: 'happy', ...toast('papa', mk)},
            maman: {expr: 'happy', ...toast('maman', mk)},
            lily: {expr: 'laugh', ...toast('lily', mk)},
            leo: {expr: exprKeys(f, [[0, 'thinking'], [comp, 'smile'], [dem, 'proud'], [fam, 'laugh']]), ...toast('leo', mk), look: [0, -0.2]},
            fred: {expr: 'laugh', ...toast('fred', mk)},
            lucas: {expr: 'smile', ...toast('lucas', mk)},
          }}
          table={{bottle: false, empties: false}}
        />
        <Layer>
          {f > dem
            ? [
                {id: 'aide' as const, x: 760, t: dem},
                {id: 'communiquer' as const, x: 1120, t: dem + 10},
              ].map((b) =>
                f > b.t ? (
                  <div key={b.id} style={{position: 'absolute', left: b.x, top: 300, transform: `translate(-50%, -50%) scale(${lerp(f, b.t, b.t + 14, 0, 1, ease.back)})`}}>
                    <PowerBadge id={b.id} size={170} glow={1} />
                  </div>
                ) : null,
              )
            : null}
          {f > fam + 6 ? <Sparkles x={860} y={330} r={700} n={18} c="#FFE27A" start={fam + 6} /> : null}
        </Layer>
      </Camera>
      {f > fam + 4 ? <Confetti start={fam + 4} n={50} seed="c4c" /> : null}
    </AbsoluteFill>
  );
};

export const CH4_C: VideoDef = {
  id: 'ch4-c',
  opts: {lead: 3.8, tail: 4.4},
  shots: (tl) => {
    const {S, Wd} = at(tl);
    return [
      suiteTitle('C'),
      {from: S('s1', -8), render: () => <C12Ask />, enter: {type: 'circle', color: C.C}},
      {from: S('s3', -8), render: () => <C3Papa />, enter: {type: 'whip', dir: 'left'}},
      {from: S('s4', -8), render: () => <C4Fred />, enter: {type: 'whip', dir: 'right'}},
      {from: S('s5', -8), render: () => <C5Recipe />, enter: {type: 'whip', dir: 'left'}},
      {from: Wd('s5', 'prépare', 0, -6), render: () => <C5Recipe />, enter: {type: 'zoom'}},
      {from: S('s6', -8), render: () => <C6Tray />, enter: {type: 'wipe', color: '#FFD166'}},
      {from: S('s7', -8), render: () => <C7Lucas />, enter: {type: 'whip', dir: 'right'}},
      {from: S('s8', -8), render: () => <C8Family />, enter: {type: 'fade', d: 10}},
    ];
  },
  overlay: (tl) => <MoralPanel at={at(tl).E('s8') + 10} lines={['Quand on hésite, on peut demander l’avis d’un adulte de confiance.', 'Et les adultes aussi peuvent changer d’avis !']} skill="aide" y={H * 0.74} />,
  music: (tl) => {
    const {S} = at(tl);
    return [
      {track: 'tension', from: 0, to: S('s3', 20), vol: 0.6, fadeIn: 10, fadeOut: 30},
      {track: 'christmas', from: S('s3', 0), to: S('s8', 0), vol: 0.65, fadeIn: 30, fadeOut: 30},
      {track: 'triumph', from: S('s8', -20), to: tl.duration, vol: 0.75, fadeIn: 20, fadeOut: 40},
    ];
  },
  sfx: (tl) => {
    const {E, Wd} = at(tl);
    return [
      {sfx: 'whoosh', at: 4, vol: 0.4},
      {sfx: 'whoosh', at: Wd('s1', 'tourne') - 6, vol: 0.3},
      {sfx: 'magic', at: Wd('s3', 'cerveau') - 6, vol: 0.4},
      {sfx: 'pop', at: Wd('s4', 'cidre') - 8, vol: 0.4},
      {sfx: 'boom', at: Wd('s4', 'rien') - 4, vol: 0.25},
      {sfx: 'ding', at: Wd('s5', 'idée') - 2, vol: 0.5},
      {sfx: 'sparkle', at: Wd('s5', 'sans') - 4, vol: 0.45},
      {sfx: 'pop', at: Wd('s5', 'jus') - 6, vol: 0.35},
      {sfx: 'pop', at: Wd('s5', 'grenadine') - 6, vol: 0.35},
      {sfx: 'clink', at: Wd('s5', 'glaçons') - 2, vol: 0.5},
      {sfx: 'clink', at: Wd('s5', 'glaçons') + 4, vol: 0.4},
      {sfx: 'jingle', at: Wd('s6', 'cocktail') - 6, vol: 0.4},
      {sfx: 'pop', at: Wd('s7', 'pose') - 2, vol: 0.35},
      {sfx: 'buzz', at: Wd('s7', 'tête') - 4, vol: 0.3},
      {sfx: 'levelup', at: Wd('s8', 'demander') - 6, vol: 0.45},
      {sfx: 'clink', at: Wd('s8', 'famille') - 4, vol: 0.5},
      {sfx: 'clink', at: Wd('s8', 'famille') + 3, vol: 0.4},
      {sfx: 'ding', at: E('s8') + 10, vol: 0.4},
    ];
  },
  poster: (tl) => at(tl).Wd('s5', 'glaçons', 0, 20),
};

export const CH4_DEFS = [CH4_SITUATION, CH4_A, CH4_B, CH4_C];
