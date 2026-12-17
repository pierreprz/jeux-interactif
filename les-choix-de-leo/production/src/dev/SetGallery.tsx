import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Camera} from '../kit/stage';
import {CollegeExt, Schoolyard, Classroom, Corridor, Infirmary} from '../kit/sets-school';
import {BedroomLeo, SamiRoom, Salon} from '../kit/sets-home';
import {PartyOutside, PartyInside, CakeTable} from '../kit/sets-party';
import {ChristmasDining, XmasTable, SnowyHouse} from '../kit/sets-xmas';
import {NeonWorld} from '../kit/sets-fx';
import {ensureFonts} from '../theme';

ensureFonts();

const SETS: [string, React.ReactNode, number?][] = [
  ['CollegeExt', <CollegeExt key="a" />],
  ['Schoolyard', <Schoolyard key="b" />],
  ['Classroom', <Classroom key="c" board="controle" clock={10} />],
  ['Corridor', <Corridor key="d" />],
  ['Infirmary', <Infirmary key="e" />],
  ['BedroomLeo lamp', <BedroomLeo key="f" mood="lamp" lampOn />],
  ['BedroomLeo night', <BedroomLeo key="g" mood="night" />],
  ['SamiRoom', <SamiRoom key="h" />],
  ['Salon', <Salon key="i" />],
  ['Salon (kitchen)', <Salon key="i2" fridgeOpen={1} />, 2650],
  ['PartyOutside', <PartyOutside key="j" />],
  ['PartyOutside (garden)', <PartyOutside key="j2" />, 1700],
  ['PartyInside', <><PartyInside key="k" /><CakeTable x={1400} y={1000} /></>],
  ['ChristmasDining', <><ChristmasDining key="l" /><XmasTable /></>],
  ['SnowyHouse', <SnowyHouse key="m" />],
  ['SnowyHouse (right)', <SnowyHouse key="m2" />, 2000],
  ['NeonWorld', <NeonWorld key="n" />],
  ['CollegeExt winter', <CollegeExt key="o" winter />],
];

export const SET_COUNT = SETS.length;

export const SetGallery: React.FC = () => {
  const f = useCurrentFrame();
  const [name, node, cx] = SETS[Math.min(SETS.length - 1, f)];
  return (
    <AbsoluteFill style={{background: '#222'}}>
      <Camera keys={cx ? [[0, {x: cx}]] : []} drift={0}>
        {node}
        <svg width={4000} height={1200} style={{position: 'absolute', left: -1000, top: 0, overflow: 'visible'}}>
          {new Array(31).fill(0).map((_, i) => (
            <g key={i}>
              <line x1={i * 200} y1={0} x2={i * 200} y2={1080} stroke="#f0f" strokeWidth={2} opacity={0.5} />
              <text x={i * 200 + 6} y={1070} fill="#f0f" fontSize={30} fontFamily="sans-serif">{i * 200 - 1000}</text>
            </g>
          ))}
          {new Array(6).fill(0).map((_, j) => (
            <g key={'h' + j}>
              <line x1={0} y1={j * 200} x2={4000} y2={j * 200} stroke="#0ff" strokeWidth={2} opacity={0.5} />
              <text x={1006} y={j * 200 - 6} fill="#0ff" fontSize={30} fontFamily="sans-serif">{j * 200}</text>
            </g>
          ))}
        </svg>
      </Camera>
      <div style={{position: 'absolute', left: 20, top: 20, background: '#000', color: '#ff0', fontSize: 44, padding: '6px 16px', fontFamily: 'sans-serif'}}>{name}</div>
    </AbsoluteFill>
  );
};
