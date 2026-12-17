import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {VideoDef, at, Polaroid} from './common';
import {Camera, Layer} from '../kit/stage';
import {Character, exprKeys, poseKeys} from '../kit/Character';
import {CollegeExt, Schoolyard} from '../kit/sets-school';
import {BedroomLeo} from '../kit/sets-home';
import {SoftBg, Burst} from '../kit/sets-fx';
import {LogoIntro} from '../kit/titles';
import {KText, LetterBadge, NameTag, VoteHand, outline} from '../kit/ui';
import {Confetti, Floaters, Sparkles} from '../kit/fx';
import {Basketball, Book, Prop} from '../kit/props';
import {useAbsFrame, useTL} from '../timeline';
import {C, F, W, clamp, ease} from '../theme';

const Y = 1000;

/* ---------- s1 : voici Léo ---------- */
const ShotLeo: React.FC = () => {
  const tl = useTL();
  const {S, Wd} = at(tl);
  const f = useAbsFrame();
  const t0 = S('s1');
  const walkEnd = t0 + 50;
  const x = interpolate(f, [t0 - 10, walkEnd], [1900, 1330], {...clamp, easing: ease.out});
  const walking = f < walkEnd - 6;
  return (
    <AbsoluteFill>
      <Camera keys={[[t0 - 10, {x: 1100, y: 560, z: 1.08}], [t0 + 140, {x: 1000, y: 600, z: 1.22}]]}>
        <CollegeExt />
        <Layer>
          <Character
            id="leo"
            x={x}
            y={Y}
            s={1.05}
            face={-1}
            walk={walking ? (f - t0) / 18 : undefined}
            expr={exprKeys(f, [[0, 'smile'], [Wd('s1', 'onze'), 'happy']])}
            pose={poseKeys(f, [[0, 'idle'], [Wd('s1', 'onze') - 4, 'wave']])}
          />
        </Layer>
      </Camera>
      <NameTag name="Léo" sub="11 ans, en 6e" x={1420} y={300} at={Wd('s1', 'Léo') + 4} dur={110} color={C.sun} />
    </AbsoluteFill>
  );
};

/* ---------- s2 : basket, mangas, fous rires ---------- */
const ShotLikes: React.FC = () => {
  const tl = useTL();
  const {Wd} = at(tl);
  const f = useAbsFrame();
  const k = (t: number) => interpolate(f, [t, t + 14], [0, 1], {...clamp, easing: ease.back});
  const t1 = Wd('s2', 'basket') - 6;
  const t2 = Wd('s2', 'mangas') - 6;
  const t3 = Wd('s2', 'fous') - 6;
  return (
    <AbsoluteFill>
      <SoftBg c1="#FFE08A" c2="#FF9F43" shapes={['#FFFFFF', '#FF5C8A', '#5B6CFF']} seed="likes" />
      <Polaroid x={400} y={520} r={-6} k={k(t1)} caption="le basket">
        <Schoolyard kids={false} />
        <Layer>
          <Character id="leo" x={1500} y={960} s={1.25} expr="determined" pose={{R: [120, 160], L: [30, 60]}} turn={0.5} />
          <Prop x={1600 + Math.sin(f * 0.2) * 10} y={300 - Math.abs(Math.sin(f * 0.15)) * 90} s={1.4}>
            <Basketball rot={f * 6} />
          </Prop>
        </Layer>
      </Polaroid>
      <Polaroid x={960} y={500} r={3} k={k(t2)} caption="les mangas">
        <BedroomLeo mood="evening" />
        <Layer>
          <Character id="leo" x={700} y={1060} s={1.35} expr="happy" pose="holdBoth" sit holdR={<Book open />} look={[0, 0.8]} />
        </Layer>
      </Polaroid>
      <Polaroid x={1520} y={530} r={-2} k={k(t3)} caption="les fous rires">
        <Schoolyard kids={false} />
        <Layer>
          <Character id="leo" x={760} y={1000} s={1.3} expr="laugh" pose="belly" bob={-Math.abs(Math.sin(f * 0.4)) * 12} />
          <Character id="sami" x={1180} y={1000} s={1.3} face={-1} expr="laugh" pose="clap" bob={-Math.abs(Math.sin(f * 0.4 + 1)) * 12} />
        </Layer>
      </Polaroid>
      <NameTag name="Sami" sub="son copain" x={1500} y={130} at={Wd('s2', 'Sami')} dur={80} color="#E63946" />
    </AbsoluteFill>
  );
};

/* ---------- s3 : Inès ---------- */
const ShotFriends: React.FC = () => {
  const tl = useTL();
  const {S, Wd, E} = at(tl);
  const f = useAbsFrame();
  const t0 = S('s3');
  const hi5 = Wd('s3', 'inséparables');
  const ix = interpolate(f, [t0 - 6, t0 + 36], [-200, 700], {...clamp, easing: ease.out});
  return (
    <AbsoluteFill>
      <Camera keys={[[t0 - 10, {x: 960, y: 600, z: 1.15}], [E('s3') + 10, {x: 960, y: 590, z: 1.05}]]}>
        <CollegeExt />
        <Layer>
          <Character id="sami" x={1360} y={Y} s={1} face={-1} expr={exprKeys(f, [[0, 'smile'], [hi5, 'laugh']])} pose={poseKeys(f, [[0, 'idle'], [hi5, 'cheer']])} />
          <Character
            id="ines"
            x={ix}
            y={Y}
            s={1}
            walk={f < t0 + 30 ? (f - t0) / 14 : undefined}
            expr={exprKeys(f, [[0, 'happy'], [hi5, 'laugh']])}
            pose={poseKeys(f, [[0, 'idle'], [hi5 - 8, 'highfive']])}
            hands={{R: 'palm'}}
          />
          <Character
            id="leo"
            x={1000}
            y={Y}
            s={1}
            face={-1}
            expr={exprKeys(f, [[0, 'smile'], [hi5, 'laugh']])}
            pose={poseKeys(f, [[0, 'idle'], [hi5 - 8, 'highfive']])}
            hands={{R: 'palm'}}
          />
        </Layer>
        <Sparkles x={850} y={330} r={160} n={10} start={hi5} />
        <Floaters x={850} y={420} kind="heart" c="#FF5C8A" n={7} spread={300} />
      </Camera>
      <NameTag name="Inès" sub="sa meilleure amie" x={120} y={200} at={Wd('s3', 'Inès')} dur={90} color="#2EC4B6" />
    </AbsoluteFill>
  );
};

/* ---------- s4 : nouveau collège, nouvelles questions ---------- */
const ShotCollege: React.FC = () => {
  const tl = useTL();
  const {S, E, Wd} = at(tl);
  const f = useAbsFrame();
  const q = Wd('s4', 'questions');
  const kids = ['kid1', 'kid2', 'kid3', 'kid4'];
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s4') - 10, {x: 960, y: 560, z: 1.0}], [Wd('s4', 'copains'), {x: 960, y: 520, z: 0.92}], [E('s4') + 10, {x: 960, y: 640, z: 1.12}]]}>
        <CollegeExt />
        <Layer>
          {kids.map((k, i) => {
            const dir = i % 2 ? 1 : -1;
            const x = ((i * 520 + (f - S('s4')) * 3.2 * dir) % 2600) + (dir > 0 ? -300 : 2200 - 2600);
            return <Character key={k} id={k} x={x} y={930} s={0.7} face={dir > 0 ? 1 : -1} walk={f / 16 + i} expr="smile" />;
          })}
          <Character id="ines" x={720} y={Y} s={1} expr={exprKeys(f, [[0, 'smile'], [q, 'thinking']])} look={f > q ? [0.3, -1] : undefined} />
          <Character id="leo" x={980} y={Y} s={1} expr={exprKeys(f, [[0, 'happy'], [q, 'surprised']])} look={f > q ? [0, -1] : undefined} />
          <Character id="sami" x={1240} y={Y} s={1} face={-1} expr={exprKeys(f, [[0, 'smile'], [q, 'worried']])} look={f > q ? [-0.3, -1] : undefined} />
        </Layer>
        {f > q - 4 ? <Floaters x={980} y={340} kind="question" c={C.sun} n={9} spread={900} s={1.3} seed="pq" /> : null}
      </Camera>
      <KText text="Nouveau collège !" x={W / 2} y={150} at={Wd('s4', 'nouveau')} size={84} color={C.sun} exit={Wd('s4', 'questions') - 6} />
      <KText text="Nouvelles questions…" x={W / 2} y={150} at={q} size={90} color="#FFFFFF" stroke="#3A4FD8" />
    </AbsoluteFill>
  );
};

/* ---------- s5 : c'est vous qui décidez ---------- */
const ShotYou: React.FC = () => {
  const tl = useTL();
  const {S, Wd} = at(tl);
  const f = useAbsFrame();
  const v = Wd('s5', 'vous');
  return (
    <AbsoluteFill>
      <Burst c1="#5BC8FF" c2="#3A4FD8" speed={0.3} cx={500} cy={700} />
      <Camera keys={[[S('s5') - 6, {z: 1.1}], [S('s5') + 120, {z: 1.0}]]} drift={0.6}>
        <Layer>
          <Character id="leo" x={480} y={1280} s={1.9} turn={0} expr={exprKeys(f, [[0, 'smile'], [v, 'happy']])} pose={poseKeys(f, [[0, 'idle'], [v - 6, 'point']])} hands={{R: 'point'}} />
        </Layer>
      </Camera>
      <KText text="C'est vous" x={1260} y={360} at={v} size={150} color={C.sun} stroke="#1B2470" stagger={4} />
      <KText text="qui décidez !" x={1260} y={560} at={v + 10} size={130} color="#FFFFFF" stroke="#1B2470" stagger={4} />
    </AbsoluteFill>
  );
};

/* ---------- s6 + s7 : A, B, C et le vote avec les doigts ---------- */
const ShotVote: React.FC = () => {
  const tl = useTL();
  const {S, Wd} = at(tl);
  const f = useAbsFrame();
  const letters = ['A', 'B', 'C'] as const;
  const appear = [Wd('s6', 'A'), Wd('s6', 'B'), Wd('s6', 'C')];
  const count = [Wd('s7', '3'), Wd('s7', '2'), Wd('s7', '1')];
  const hands = [Wd('s7', 'un'), Wd('s7', 'deux'), Wd('s7', 'trois')];
  const countOn = f >= count[0] - 2 && f < count[2] + 26;
  const badgeY = interpolate(f, [S('s7'), S('s7') + 20], [0, -90], {...clamp, easing: ease.inOut});
  return (
    <AbsoluteFill>
      <SoftBg c1="#3A4FD8" c2="#1B2470" shapes={[C.A, C.B, C.C, '#FFFFFF']} seed="vote" />
      <KText text="Trois choix possibles" x={W / 2} y={140} at={S('s6') + 4} size={88} color="#FFFFFF" exit={S('s7') - 4} />
      <KText text="Votez avec vos doigts !" x={W / 2} y={140} at={S('s7') + 2} size={88} color={C.sun} />
      {letters.map((l, i) => {
        const p = interpolate(f, [appear[i] - 4, appear[i] + 10], [0, 1], {...clamp, easing: ease.back});
        const hp = interpolate(f, [hands[i] - 4, hands[i] + 12], [0, 1], {...clamp, easing: ease.back});
        const bob = Math.sin(f * 0.12 + i) * 6;
        const x = W / 2 + (i - 1) * 520;
        return (
          <div key={l}>
            <div style={{position: 'absolute', left: x - 120, top: 360 + badgeY + bob, transform: `scale(${p}) rotate(${(1 - p) * 90}deg)`}}>
              <LetterBadge letter={l} size={240} />
            </div>
            <div style={{position: 'absolute', left: x - 110, top: 600, transform: `scale(${hp}) rotate(${(1 - hp) * -30 + Math.sin(f * 0.2 + i) * 4}deg)`, transformOrigin: 'center bottom'}}>
              <VoteHand n={(i + 1) as 1 | 2 | 3} size={220} />
            </div>
            <div style={{position: 'absolute', left: x - 200, top: 900, width: 400, textAlign: 'center', opacity: hp, fontFamily: F.round, fontWeight: 700, fontSize: 46, color: '#FFFFFF'}}>
              {i + 1} doigt{i ? 's' : ''}
            </div>
          </div>
        );
      })}
      {countOn
        ? count.map((c, i) => {
            const nx = i < 2 ? count[i + 1] : c + 24;
            if (f < c - 2 || f >= nx) return null;
            const p = interpolate(f, [c - 2, c + 6], [2.2, 1], {...clamp, easing: ease.out});
            const o = interpolate(f, [nx - 6, nx], [1, 0], clamp);
            return (
              <AbsoluteFill key={i} style={{alignItems: 'center', justifyContent: 'center', background: `rgba(10,8,40,${0.45 * o})`}}>
                <div style={{fontFamily: F.title, fontSize: 420, color: [C.A, C.B, C.C][i], textShadow: outline('#FFFFFF', 16, 14), transform: `scale(${p})`, opacity: o, paddingTop: 80}}>
                  {3 - i}
                </div>
              </AbsoluteFill>
            );
          })
        : null}
    </AbsoluteFill>
  );
};

/* ---------- s8 : pas de gagnant, chaque avis compte ---------- */
const ShotOpinions: React.FC = () => {
  const tl = useTL();
  const {S, E, Wd} = at(tl);
  const f = useAbsFrame();
  const av = Wd('s8', 'avis');
  const group = ['kid3', 'sami', 'kid1', 'leo', 'ines', 'kid2', 'kid4'];
  const icons = ['!', '?', '♥', '★', '!', '?', '♥'];
  const cols = [C.A, C.B, '#FF5C8A', C.sun, C.C, '#3DDC97', C.A];
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s8') - 6, {x: 960, y: 620, z: 1.05}], [E('s8') + 10, {x: 960, y: 600, z: 1.0}]]}>
        <CollegeExt />
        <Layer>
          {group.map((id, i) => {
            const x = 200 + i * 255;
            const t = av - 6 + i * 4;
            const p = interpolate(f, [t, t + 12], [0, 1], {...clamp, easing: ease.back});
            return (
              <React.Fragment key={id}>
                <Character id={id} x={x} y={Y} s={0.82} face={i < 3 ? 1 : -1} expr={f > t ? 'happy' : 'smile'} pose={f > t ? (i % 2 ? 'wave' : 'cheer') : 'idle'} seed={i * 3} />
                <div
                  style={{
                    position: 'absolute',
                    left: x - 45,
                    top: 330 - (id.startsWith('kid') ? 0 : 0),
                    width: 90,
                    height: 90,
                    borderRadius: 26,
                    background: '#fff',
                    border: `5px solid ${cols[i]}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: F.title,
                    fontSize: 56,
                    color: cols[i],
                    transform: `scale(${p}) translateY(${Math.sin(f * 0.1 + i) * 6}px)`,
                    paddingTop: 8,
                  }}
                >
                  {icons[i]}
                </div>
              </React.Fragment>
            );
          })}
        </Layer>
      </Camera>
      <KText text="Pas de gagnant, pas de perdant" x={W / 2} y={130} at={Wd('s8', 'gagnant') - 6} size={80} color="#FFFFFF" stroke="#1B2470" exit={av - 10} />
      <KText text="Chaque avis compte !" x={W / 2} y={130} at={av - 4} size={100} color={C.sun} stroke="#1B2470" />
    </AbsoluteFill>
  );
};

/* ---------- s9 : l'aventure commence ---------- */
const ShotGo: React.FC = () => {
  const tl = useTL();
  const {S, Wd} = at(tl);
  const f = useAbsFrame();
  const go = Wd('s9', 'aventure') - 4;
  const jump = (k: number) => (f > go ? -Math.abs(Math.sin((f - go) * 0.18 + k)) * 60 : 0);
  return (
    <AbsoluteFill>
      <Camera keys={[[S('s9') - 6, {x: 960, y: 620, z: 1.25}], [go, {x: 960, y: 600, z: 1.1}], [go + 80, {x: 960, y: 560, z: 1.0}]]}>
        <CollegeExt />
        <Layer>
          <Character id="ines" x={690} y={Y} s={1} expr={f > go ? 'laugh' : 'determined'} pose={f > go ? 'cheer' : 'hips'} bob={jump(0)} />
          <Character id="leo" x={960} y={Y} s={1.05} expr={f > go ? 'laugh' : 'determined'} pose={f > go ? 'cheer' : 'idle'} bob={jump(1)} turn={0} />
          <Character id="sami" x={1230} y={Y} s={1} face={-1} expr={f > go ? 'laugh' : 'smile'} pose={f > go ? 'cheer' : 'idle'} bob={jump(2)} />
        </Layer>
      </Camera>
      <KText text="Prêts ?" x={W / 2} y={170} at={S('s9')} size={120} color="#FFFFFF" stroke="#1B2470" exit={go - 2} />
      <KText text="L'aventure commence !" x={W / 2} y={170} at={go} size={120} color={C.sun} stroke="#1B2470" stagger={4} />
      <Confetti start={go} n={110} seed="go" />
    </AbsoluteFill>
  );
};

export const PROLOGUE_DEF: VideoDef = {
  id: 'prologue',
  opts: {lead: 4.6, tail: 2.2, extra: {s2: 0.3, s6: 0.2, s9: 0}},
  shots: (tl) => {
    const {S} = at(tl);
    return [
      {from: 0, render: () => <LogoIntro />, name: 'Logo'},
      {from: S('s1', -6), render: () => <ShotLeo />, enter: {type: 'circle', color: '#FFD45C'}},
      {from: S('s2', -6), render: () => <ShotLikes />, enter: {type: 'wipe', color: '#FF9F43'}},
      {from: S('s3', -6), render: () => <ShotFriends />, enter: {type: 'push', dir: 'left'}},
      {from: S('s4', -4), render: () => <ShotCollege />, enter: {type: 'zoom'}},
      {from: S('s5', -6), render: () => <ShotYou />, enter: {type: 'iris', x: 480, y: 600}},
      {from: S('s6', -6), render: () => <ShotVote />, enter: {type: 'wipe', color: '#5B6CFF', dir: 'right'}},
      {from: S('s8', -6), render: () => <ShotOpinions />, enter: {type: 'push', dir: 'up'}},
      {from: S('s9', -6), render: () => <ShotGo />, enter: {type: 'whip', dir: 'left'}},
    ];
  },
  music: (tl) => [{track: 'theme', from: 0, to: tl.duration, vol: 1.0, fadeIn: 6, fadeOut: 40}],
  sfx: (tl) => {
    const {S, Wd} = at(tl);
    return [
      {sfx: 'magic', at: 4, vol: 0.5},
      {sfx: 'whoosh', at: S('s1', -14), vol: 0.45},
      {sfx: 'pop', at: Wd('s2', 'basket') - 6, vol: 0.5},
      {sfx: 'pop', at: Wd('s2', 'mangas') - 6, vol: 0.5},
      {sfx: 'pop', at: Wd('s2', 'fous') - 6, vol: 0.5},
      {sfx: 'whoosh', at: S('s3', -12), vol: 0.4},
      {sfx: 'sparkle', at: Wd('s3', 'inséparables') - 2, vol: 0.5},
      {sfx: 'whoosh-down', at: S('s4', -10), vol: 0.35},
      {sfx: 'blip', at: Wd('s4', 'questions'), vol: 0.5},
      {sfx: 'whoosh', at: S('s5', -12), vol: 0.4},
      {sfx: 'pop', at: Wd('s6', 'A') - 4, vol: 0.55},
      {sfx: 'pop', at: Wd('s6', 'B') - 4, vol: 0.55, rate: 1.1},
      {sfx: 'pop', at: Wd('s6', 'C') - 4, vol: 0.55, rate: 1.2},
      {sfx: 'tick', at: Wd('s7', '3') - 2, vol: 0.7},
      {sfx: 'tick', at: Wd('s7', '2') - 2, vol: 0.7},
      {sfx: 'tock', at: Wd('s7', '1') - 2, vol: 0.8},
      {sfx: 'blip', at: Wd('s7', 'un') - 4, vol: 0.5},
      {sfx: 'blip', at: Wd('s7', 'deux') - 4, vol: 0.5},
      {sfx: 'blip', at: Wd('s7', 'trois') - 4, vol: 0.5},
      {sfx: 'whoosh', at: S('s8', -12), vol: 0.4},
      {sfx: 'sparkle', at: Wd('s8', 'avis') - 4, vol: 0.45},
      {sfx: 'success', at: Wd('s9', 'aventure') - 4, vol: 0.6},
    ];
  },
  poster: (tl) => at(tl).S('s3', 40),
};
