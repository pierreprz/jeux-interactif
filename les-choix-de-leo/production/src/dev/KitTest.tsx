import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Character, EXPR, ExprName} from '../kit/Character';
import {ensureFonts} from '../theme';

ensureFonts();

export const KitTest: React.FC = () => {
  const f = useCurrentFrame();
  const row1 = ['leo', 'ines', 'sami', 'jade', 'lily', 'kid1', 'kid2', 'kid3'];
  const row2 = ['hugo', 'yanis', 'theo', 'lucas', 'maman', 'papa', 'mamie', 'fred', 'diallo'];
  const exprs = Object.keys(EXPR) as ExprName[];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#BDE6FF, #FFF3D6)'}}>
      {row1.map((id, i) => (
        <Character key={id} id={id} x={130 + i * 230} y={500} s={0.72} expr={exprs[(i + Math.floor(f / 20)) % exprs.length]} pose={i === 0 ? 'wave' : i === 1 ? 'hips' : i === 2 ? 'phone' : 'idle'} />
      ))}
      {row2.map((id, i) => (
        <Character key={id} id={id} x={110 + i * 212} y={1060} s={0.6} expr={exprs[(i + 3) % exprs.length]} pose={i % 3 === 0 ? 'crossed' : i % 3 === 1 ? 'give' : 'idle'} face={i % 2 ? -1 : 1} />
      ))}
    </AbsoluteFill>
  );
};

export const FaceTest: React.FC = () => {
  const exprs = Object.keys(EXPR) as ExprName[];
  return (
    <AbsoluteFill style={{background: '#FFF3D6'}}>
      {exprs.map((e, i) => (
        <div key={e}>
          <Character id={i % 2 ? 'ines' : 'leo'} x={140 + (i % 8) * 230} y={420 + Math.floor(i / 8) * 330 + 260} s={0.95} expr={e} hideLegs shadow={false} />
          <div style={{position: 'absolute', left: 60 + (i % 8) * 230, top: 30 + Math.floor(i / 8) * 330 + 280, width: 160, textAlign: 'center', font: '700 22px Fredoka'}}>{e}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
