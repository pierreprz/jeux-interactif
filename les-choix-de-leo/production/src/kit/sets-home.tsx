import {useAbsFrame} from '../timeline';
import React from 'react';
import {Layer, Svg, useUid} from './stage';
import {FloorShade, Frame, Glow, LinGrad, Moon, Plant, StarField, Win} from './scenery';

/* =========================================================
 * Chambre de Léo
 *   mood : 'night' (clair de lune), 'lamp' (lampe de bureau),
 *          'phone' (seule la lueur du téléphone), 'evening'
 * ======================================================= */
export const BEDROOM_FLOOR = 1000;
export type RoomMood = 'night' | 'lamp' | 'phone' | 'evening' | 'morning';

export const BedroomLeo: React.FC<{mood?: RoomMood; clock?: string; lampOn?: boolean; desk?: boolean}> = ({mood = 'night', clock = '00:30', lampOn, desk = true}) => {
  const id = useUid('br');
  const f = useAbsFrame();
  const lamp = lampOn ?? (mood === 'lamp' || mood === 'evening');
  const wallTop = mood === 'morning' ? '#BFD7FF' : mood === 'evening' ? '#3B4A86' : '#28356B';
  const wallBot = mood === 'morning' ? '#E2ECFF' : mood === 'evening' ? '#2C3A72' : '#1C2654';
  const skyTop = mood === 'morning' ? '#7FC8FF' : '#0E1440';
  const skyBot = mood === 'morning' ? '#FFE3B0' : '#2B3A8C';
  return (
    <>
      <Layer depth={0.9}>
        <Svg>
          <LinGrad id={id} stops={[[0, wallTop], [1, wallBot]]} />
          <rect x={-1200} y={-600} width={4400} height={1700} fill={`url(#${id})`} />
          {/* papier peint : petites étoiles */}
          {new Array(60).fill(0).map((_, i) => (
            <path
              key={i}
              d={`M ${-600 + (i % 12) * 260 + (Math.floor(i / 12) % 2) * 130} ${60 + Math.floor(i / 12) * 150} l 6 14 l 14 6 l -14 6 l -6 14 l -6 -14 l -14 -6 l 14 -6 Z`}
              fill="#FFFFFF"
              opacity={mood === 'morning' ? 0.25 : 0.08}
            />
          ))}
          {/* fenêtre */}
          <Win x={-120} y={160} w={420} h={430} glass={skyTop} frame={mood === 'morning' ? '#FFFFFF' : '#C9D2F0'}>
            <LinGrad id={id + 's'} stops={[[0, skyTop], [1, skyBot]]} />
            <rect x={-120} y={160} width={420} height={430} fill={`url(#${id}s)`} />
            {mood === 'morning' ? (
              <circle cx={180} cy={480} r={60} fill="#FFE27A" />
            ) : (
              <>
                <StarField x0={-120} x1={300} y0={160} y1={560} n={26} seed="br" />
                <Moon x={170} y={280} r={48} />
              </>
            )}
            <path d="M -120 560 L -40 520 L 30 550 L 120 500 L 200 540 L 300 510 L 300 600 L -120 600 Z" fill={mood === 'morning' ? '#5E8C61' : '#141A3A'} />
          </Win>
          {/* rideaux */}
          <path d={`M -170 140 Q -150 400 -190 640 L -110 640 Q -90 400 -110 140 Z`} fill="#FF8A3D" opacity={0.9} />
          <path d={`M 290 140 Q 310 400 290 640 L 370 640 Q 350 400 370 140 Z`} fill="#FF8A3D" opacity={0.9} />
          <rect x={-200} y={130} width={600} height={16} rx={8} fill="#C9D2F0" />
          {/* posters */}
          <Frame x={560} y={150} w={220} h={300} c="#FF5A4F" bg="#FFD166" r={-3}>
            <circle cx={110} cy={120} r={62} fill="#FF8A3D" />
            <path d="M 48 120 L 172 120 M 110 58 L 110 182 M 66 76 Q 96 120 66 164 M 154 76 Q 124 120 154 164" stroke="#7A3B12" strokeWidth={5} fill="none" />
            <text x={110} y={260} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={40} fill="#7A3B12">
              BASKET
            </text>
          </Frame>
          <Frame x={850} y={170} w={200} h={270} c="#FFFFFF" bg="#5B6CFF" r={2}>
            <circle cx={100} cy={110} r={56} fill="#FFFFFF" />
            <circle cx={80} cy={105} r={14} fill="#1B1530" />
            <circle cx={122} cy={105} r={14} fill="#1B1530" />
            <circle cx={76} cy={100} r={5} fill="#fff" />
            <circle cx={118} cy={100} r={5} fill="#fff" />
            <path d="M 70 70 L 50 30 L 90 60 L 100 20 L 112 60 L 150 32 L 130 72 Z" fill="#FFD166" />
            <text x={100} y={225} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={34} fill="#FFFFFF">
              MANGA
            </text>
          </Frame>
          {/* étagère */}
          <rect x={1150} y={330} width={380} height={16} rx={6} fill="#B5733E" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={i} x={1170 + i * 34} y={230 + (i % 3) * 8} width={28} height={100 - (i % 3) * 8} rx={4} fill={['#EF476F', '#FFD166', '#06D6A0', '#118AB2', '#9B5DE5', '#FF8A3D', '#2EC4B6'][i]} />
          ))}
          <g transform="translate(1440 250)">
            <path d="M -30 0 L 30 0 L 22 50 L -22 50 Z" fill="#FFD166" />
            <rect x={-8} y={50} width={16} height={18} fill="#E0A800" />
            <rect x={-26} y={66} width={52} height={14} rx={4} fill="#B5733E" />
          </g>
        </Svg>
      </Layer>
      <Layer>
        <Svg>
          <rect x={-1200} y={860} width={4400} height={600} fill={mood === 'morning' ? '#C9A27E' : '#3A2F55'} />
          <rect x={-1200} y={850} width={4400} height={16} fill={mood === 'morning' ? '#A9825E' : '#2A2140'} />
          <ellipse cx={980} cy={1000} rx={520} ry={70} fill="#6C4AB6" opacity={0.45} />
          {/* bureau */}
          <g transform="translate(500 0)" opacity={desk ? 1 : 0}>
            <rect x={-260} y={640} width={520} height={34} rx={8} fill="#B5733E" />
            <rect x={-240} y={674} width={30} height={230} fill="#8A5A2F" />
            <rect x={210} y={674} width={30} height={230} fill="#8A5A2F" />
            <rect x={60} y={674} width={160} height={150} rx={6} fill="#9C6535" />
            <rect x={-200} y={596} width={170} height={44} rx={4} fill="#118AB2" />
            <rect x={-190} y={566} width={150} height={30} rx={4} fill="#EF476F" />
            <text x={-115} y={630} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={22} fill="#fff">
              MATHS
            </text>
            {/* lampe */}
            <g transform="translate(150 640)">
              <rect x={-40} y={-12} width={80} height={12} rx={6} fill="#3A3355" />
              <path d="M 0 -12 L -30 -120 L 40 -170" stroke="#3A3355" strokeWidth={10} fill="none" strokeLinecap="round" />
              <path d="M 20 -200 L 90 -150 L 40 -110 Z" fill={lamp ? '#FFD166' : '#5C677D'} />
            </g>
          </g>
          {/* lit */}
          <g transform="translate(1520 0)">
            <rect x={-420} y={560} width={30} height={360} rx={10} fill="#B5733E" />
            <rect x={-420} y={700} width={840} height={150} rx={20} fill="#B5733E" />
            <rect x={-400} y={650} width={800} height={90} rx={30} fill="#FFFFFF" />
            <rect x={-360} y={600} width={200} height={70} rx={30} fill="#E9ECEF" />
            <path d="M -260 640 Q 0 600 400 650 L 400 760 L -260 760 Z" fill="#FFC233" />
            <path d="M -260 640 Q 0 600 400 650 L 400 670 Q 0 620 -260 660 Z" fill="#FF8A3D" />
          </g>
          {/* table de nuit + réveil */}
          <g transform="translate(1040 0)">
            <rect x={-70} y={690} width={140} height={200} rx={10} fill="#9C6535" />
            <rect x={-80} y={680} width={160} height={20} rx={6} fill="#B5733E" />
            <rect x={-52} y={630} width={104} height={50} rx={10} fill="#22223B" />
            <text x={0} y={668} textAnchor="middle" fontFamily="Nunito" fontWeight={900} fontSize={34} fill="#FF4D4D">
              {clock}
            </text>
          </g>
          <FloorShade y={866} />
        </Svg>
      </Layer>
      {/* lumière */}
      {mood === 'lamp' || mood === 'evening' || lamp ? (
        <Layer>
          <Svg style={{mixBlendMode: 'screen'}}>
            <Glow cx={690} cy={560} r={560 + Math.sin(f * 0.1) * 4} color="#FFB347" o={0.55} />
          </Svg>
        </Layer>
      ) : null}
      {mood === 'night' || mood === 'phone' ? (
        <Layer depth={0.9}>
          <Svg style={{mixBlendMode: 'screen'}}>
            <path d="M -120 160 L 300 160 L 760 1100 L -60 1100 Z" fill="#7C8CFF" opacity={0.12} />
          </Svg>
        </Layer>
      ) : null}
    </>
  );
};

/* =========================================================
 * Chambre de Sami (écran de jeu, néons)
 * ======================================================= */
export const SamiRoom: React.FC = () => {
  const f = useAbsFrame();
  const id = useUid('sr');
  return (
    <>
      <Layer depth={0.85}>
        <Svg>
          <LinGrad id={id} stops={[[0, '#1A0B3B'], [1, '#2B0F57']]} />
          <rect x={-1200} y={-600} width={4400} height={1700} fill={`url(#${id})`} />
          {/* bande LED */}
          <rect x={-1200} y={120} width={4400} height={10} fill={`hsl(${(f * 2) % 360}, 100%, 65%)`} />
          <Glow cx={960} cy={125} r={900} color={`hsl(${(f * 2) % 360}, 100%, 60%)`} o={0.18} />
          {/* posters néon */}
          <Frame x={200} y={220} w={260} h={330} c="#FF2BD6" bg="#120428">
            <path d="M 40 260 L 130 60 L 220 260 Z" fill="none" stroke="#20F0FF" strokeWidth={8} />
            <text x={130} y={305} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={34} fill="#FF2BD6">
              NÉON
            </text>
          </Frame>
          <Frame x={1460} y={240} w={300} h={220} c="#20F0FF" bg="#120428">
            <circle cx={150} cy={110} r={70} fill="none" stroke="#FF2BD6" strokeWidth={8} />
            <circle cx={150} cy={110} r={30} fill="#FFD166" />
          </Frame>
          {/* pyramide de canettes */}
          {[
            [1580, 780],
            [1640, 780],
            [1700, 780],
            [1610, 700],
            [1670, 700],
            [1640, 620],
          ].map(([x, y], i) => (
            <g key={i}>
              <rect x={x - 24} y={y - 80} width={48} height={80} rx={8} fill="#1A1A1A" />
              <path d={`M ${x - 4} ${y - 64} L ${x - 14} ${y - 38} L ${x - 2} ${y - 38} L ${x - 8} ${y - 14} L ${x + 12} ${y - 46} L ${x} ${y - 46} Z`} fill="#C6FF00" />
              <rect x={x - 24} y={y - 84} width={48} height={8} rx={4} fill="#A0A0A0" />
            </g>
          ))}
          <rect x={1520} y={780} width={240} height={20} rx={6} fill="#3B2A5E" />
        </Svg>
      </Layer>
      <Layer>
        <Svg>
          <rect x={-1200} y={880} width={4400} height={500} fill="#24133F" />
          <FloorShade y={880} />
        </Svg>
      </Layer>
    </>
  );
};

/** Dos d'écran d'ordinateur au premier plan + lueur sur le joueur. */
export const MonitorBack: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useAbsFrame();
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <Glow cx={0} cy={-260} r={700} color="#20F0FF" o={0.28 + Math.sin(f * 0.3) * 0.05} />
        <rect x={-420} y={-300} width={840} height={360} rx={24} fill="#15122A" />
        <rect x={-60} y={60} width={120} height={80} fill="#15122A" />
        <rect x={-200} y={130} width={400} height={30} rx={12} fill="#15122A" />
        <rect x={-500} y={150} width={1000} height={40} rx={10} fill="#2B2540" />
      </g>
    </svg>
  );
};

/* =========================================================
 * Salon + cuisine (maison de Léo)
 *   le salon occupe x ∈ [-300, 1900], la cuisine x ∈ [1900, 3200]
 * ======================================================= */
export const SALON_FLOOR = 1000;
export const Salon: React.FC<{night?: boolean; lamp?: boolean; fridgeOpen?: number; charging?: boolean}> = ({night = true, lamp = true, fridgeOpen = 0, charging}) => {
  const id = useUid('sa');
  const f = useAbsFrame();
  return (
    <>
      <Layer depth={0.9}>
        <Svg>
          <LinGrad id={id} stops={[[0, night ? '#E8B98C' : '#FFE3C4'], [1, night ? '#D79E70' : '#F8D2A8']]} />
          <rect x={-1500} y={-600} width={5200} height={1700} fill={`url(#${id})`} />
          <rect x={-1500} y={600} width={5200} height={300} fill={night ? '#B9805A' : '#E8B98C'} />
          <rect x={-1500} y={590} width={5200} height={14} fill={night ? '#9A6748' : '#C99A70'} />
          {/* escalier à gauche */}
          <g transform="translate(-650 0)">
            {new Array(7).fill(0).map((_, i) => (
              <rect key={i} x={i * 70} y={880 - i * 90} width={440 - i * 70} height={22} fill="#8A5A3B" />
            ))}
            <path d="M 0 720 L 470 180" stroke="#6B4226" strokeWidth={14} />
            {new Array(7).fill(0).map((_, i) => (
              <rect key={'b' + i} x={20 + i * 66} y={700 - i * 77} width={8} height={90} fill="#6B4226" />
            ))}
          </g>
          {/* fenêtre */}
          <Win x={60} y={190} w={300} h={340} glass={night ? '#1C2A6B' : '#9FDBFF'}>
            {night ? <StarField x0={60} x1={360} y0={190} y1={500} n={16} seed="sal" /> : null}
            {night ? <Moon x={290} y={260} r={32} /> : null}
          </Win>
          {/* cadres */}
          <Frame x={520} y={230} w={200} h={150} c="#6B4226" bg="#BDE0FE">
            <circle cx={70} cy={80} r={30} fill="#FFC233" />
            <circle cx={130} cy={86} r={26} fill="#E76F51" />
            <rect x={40} y={110} width={120} height={40} fill="#2A9D8F" />
          </Frame>
          <Frame x={760} y={260} w={140} h={180} c="#6B4226" bg="#FFE5EC">
            <path d={`M 70 140 C 10 90 30 40 70 70 C 110 40 130 90 70 140 Z`} fill="#EF476F" />
          </Frame>
          {/* bibliothèque */}
          <g transform="translate(1520 0)">
            <rect x={0} y={250} width={300} height={640} rx={8} fill="#8A5A3B" />
            {[0, 1, 2, 3].map((row) => (
              <g key={row}>
                <rect x={14} y={270 + row * 150} width={272} height={130} fill="#6B4226" />
                {new Array(8).fill(0).map((_, i) => (
                  <rect key={i} x={20 + i * 33} y={290 + row * 150 + (i % 3) * 6} width={26} height={110 - (i % 3) * 6} rx={3} fill={['#EF476F', '#FFD166', '#06D6A0', '#118AB2', '#9B5DE5', '#F4A261', '#2A9D8F', '#E9C46A'][(i + row) % 8]} />
                ))}
              </g>
            ))}
          </g>
          {/* cuisine */}
          <g transform="translate(2000 0)">
            <rect x={0} y={150} width={1300} height={760} fill={night ? '#9FC9C0' : '#CDEDE6'} />
            {/* carrelage */}
            {new Array(13).fill(0).map((_, i) =>
              new Array(3).fill(0).map((__, j) => (
                <rect key={`${i}-${j}`} x={i * 100} y={470 + j * 60} width={96} height={56} fill="#FFFFFF" opacity={0.25} />
              )),
            )}
            <rect x={0} y={650} width={900} height={40} fill="#E9ECEF" />
            <rect x={0} y={690} width={900} height={220} fill="#5E8C9A" />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={30 + i * 290} y={710} width={260} height={180} rx={8} fill="#4F7A88" />
            ))}
            <rect x={60} y={260} width={500} height={160} rx={10} fill="#5E8C9A" />
            {/* frigo */}
            <g transform="translate(1000 0)">
              <rect x={0} y={250} width={280} height={660} rx={24} fill="#F1F5F9" />
              <rect x={0} y={480} width={280} height={8} fill="#CBD5E1" />
              {fridgeOpen > 0.01 ? (
                <g>
                  <rect x={12} y={262} width={256} height={636} rx={16} fill="#FFF8D6" />
                  <Glow cx={140} cy={560} r={360} color="#FFF3B0" o={0.7 * fridgeOpen} />
                  {[380, 560, 740].map((y) => (
                    <rect key={y} x={20} y={y} width={240} height={8} fill="#CBD5E1" />
                  ))}
                  <rect x={40} y={320} width={60} height={60} rx={8} fill="#F4A261" />
                  <rect x={120} y={300} width={40} height={80} rx={8} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={4} />
                  <ellipse cx={210} cy={540} rx={40} ry={18} fill="#EF476F" />
                  <rect x={40} y={660} width={80} height={80} rx={10} fill="#06D6A0" />
                  <g transform="translate(205 740)">
                    <rect x={-26} y={-92} width={52} height={92} rx={8} fill="#1A1A1A" />
                    <path d="M -4 -74 L -16 -44 L -2 -44 L -8 -16 L 14 -54 L 0 -54 Z" fill="#C6FF00" />
                  </g>
                  <path d={`M 0 250 L ${-200 * fridgeOpen} ${230} L ${-200 * fridgeOpen} ${930} L 0 910 Z`} fill="#E2E8F0" />
                </g>
              ) : (
                <>
                  <rect x={238} y={300} width={14} height={120} rx={7} fill="#94A3B8" />
                  <rect x={238} y={520} width={14} height={180} rx={7} fill="#94A3B8" />
                  <rect x={60} y={560} width={70} height={50} fill="#FFD166" transform="rotate(-6 95 585)" />
                  <rect x={150} y={620} width={60} height={60} fill="#BDE0FE" transform="rotate(5 180 650)" />
                </>
              )}
            </g>
          </g>
        </Svg>
      </Layer>
      <Layer>
        <Svg>
          <rect x={-1500} y={880} width={5200} height={600} fill={night ? '#7A5236' : '#B98A62'} />
          {new Array(40).fill(0).map((_, i) => (
            <rect key={i} x={-1500 + i * 140} y={880} width={4} height={600} fill="#000" opacity={0.08} />
          ))}
          <ellipse cx={900} cy={990} rx={600} ry={80} fill="#E76F51" opacity={0.35} />
          {/* canapé */}
          <g transform="translate(900 0)">
            <rect x={-430} y={600} width={860} height={220} rx={50} fill="#2A9D8F" />
            <rect x={-470} y={690} width={120} height={200} rx={40} fill="#23867A" />
            <rect x={350} y={690} width={120} height={200} rx={40} fill="#23867A" />
            <rect x={-360} y={730} width={720} height={110} rx={30} fill="#33B3A3" />
            <rect x={-380} y={840} width={760} height={50} rx={14} fill="#23867A" />
            <rect x={-320} y={630} width={150} height={110} rx={30} fill="#FFD166" />
            <rect x={200} y={640} width={130} height={100} rx={30} fill="#EF476F" />
          </g>
          {/* lampadaire */}
          <g transform="translate(1440 0)">
            <rect x={-6} y={420} width={12} height={470} fill="#3A3355" />
            <ellipse cx={0} cy={890} rx={60} ry={14} fill="#3A3355" />
            <path d="M -80 420 L 80 420 L 50 320 L -50 320 Z" fill={lamp ? '#FFE08A' : '#D6C6A8'} />
          </g>
          {/* table basse + chargeur */}
          <g transform="translate(260 0)">
            <rect x={-130} y={800} width={260} height={24} rx={8} fill="#8A5A3B" />
            <rect x={-110} y={824} width={20} height={70} fill="#6B4226" />
            <rect x={90} y={824} width={20} height={70} fill="#6B4226" />
            {charging ? (
              <g>
                <rect x={-30} y={760} width={60} height={40} rx={8} fill="#22223B" />
                <circle cx={0} cy={780} r={6} fill="#3DDC97" opacity={0.6 + 0.4 * Math.sin(f * 0.2)} />
              </g>
            ) : null}
          </g>
          <Plant x={-180} y={900} s={1.3} />
          <FloorShade y={880} />
        </Svg>
      </Layer>
      {lamp ? (
        <Layer>
          <Svg style={{mixBlendMode: 'screen'}}>
            <Glow cx={1440} cy={380} r={620} color="#FFB347" o={0.45} />
          </Svg>
        </Layer>
      ) : null}
    </>
  );
};
