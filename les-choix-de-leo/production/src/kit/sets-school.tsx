import {useAbsFrame} from '../timeline';
import React from 'react';
import {Layer, Svg, useUid} from './stage';
import {Cloud, FloorShade, Frame, Glow, LinGrad, Plant, Tree, Win} from './scenery';
import {darken, lighten} from '../theme';

/* =========================================================
 * Ciel de jour commun
 * ======================================================= */
export const DaySky: React.FC<{top?: string; bottom?: string; sun?: [number, number]; winter?: boolean}> = ({
  top = '#4FC3FF',
  bottom = '#D7F4FF',
  sun = [1560, 170],
  winter,
}) => {
  const f = useAbsFrame();
  const id = useUid('sky');
  return (
    <Layer depth={0.15}>
      <Svg>
        <LinGrad id={id} stops={[[0, winter ? '#7CB7E8' : top], [1, winter ? '#E9F4FF' : bottom]]} />
        <rect x={-1500} y={-900} width={5000} height={2400} fill={`url(#${id})`} />
        <g transform={`rotate(${f * 0.05} ${sun[0]} ${sun[1]})`} opacity={0.35}>
          {new Array(12).fill(0).map((_, i) => (
            <path key={i} d={`M ${sun[0]} ${sun[1]} L ${sun[0] + 900} ${sun[1] - 70} L ${sun[0] + 900} ${sun[1] + 70} Z`} fill="#FFF6C9" opacity={0.35} transform={`rotate(${i * 30} ${sun[0]} ${sun[1]})`} />
          ))}
        </g>
        <Glow cx={sun[0]} cy={sun[1]} r={360} color="#FFF3B0" o={0.85} />
        <circle cx={sun[0]} cy={sun[1]} r={84} fill={winter ? '#FFF4D6' : '#FFE27A'} />
        <Cloud x={((180 + f * 0.35) % 2900) - 500} y={170} s={1.1} />
        <Cloud x={((1100 + f * 0.25) % 2900) - 500} y={110} s={0.75} o={0.9} />
        <Cloud x={((1900 + f * 0.3) % 2900) - 500} y={260} s={0.9} o={0.95} />
        <Cloud x={((2600 + f * 0.2) % 2900) - 500} y={90} s={0.6} o={0.85} />
      </Svg>
    </Layer>
  );
};

/* =========================================================
 * Le collège (extérieur, matin)
 * ======================================================= */
export const COLLEGE_FLOOR = 985;
export const CollegeExt: React.FC<{winter?: boolean}> = ({winter}) => {
  const wall = winter ? '#F1D7B3' : '#F7D9AE';
  const wallShade = darken(wall, 0.1);
  const roof = '#E2725B';
  const leaf = winter ? '#8FB9A8' : '#3DBE8B';
  return (
    <>
      <DaySky winter={winter} />
      <Layer depth={0.35}>
        <Svg>
          <path d="M -1200 760 Q -600 560 0 700 Q 500 600 1000 690 Q 1500 580 2100 700 Q 2700 620 3200 720 L 3200 1300 L -1200 1300 Z" fill={winter ? '#B9D9C9' : '#9BE0B0'} />
          <path d="M -1200 820 Q -500 700 200 790 Q 800 700 1400 800 Q 2000 720 3200 800 L 3200 1300 L -1200 1300 Z" fill={winter ? '#A3CBB8' : '#78D39D'} />
        </Svg>
      </Layer>
      <Layer depth={0.75}>
        <Svg>
          {/* bâtiment principal */}
          <rect x={300} y={300} width={1320} height={600} fill={wall} />
          <rect x={300} y={300} width={1320} height={36} fill={wallShade} />
          <path d="M 270 300 L 960 170 L 1650 300 Z" fill={roof} />
          <path d="M 270 300 L 960 170 L 960 300 Z" fill={darken(roof, 0.08)} />
          <rect x={250} y={296} width={1420} height={24} rx={8} fill={darken(roof, 0.2)} />
          {/* ailes */}
          <rect x={-260} y={420} width={580} height={480} fill={darken(wall, 0.05)} />
          <rect x={1600} y={420} width={620} height={480} fill={darken(wall, 0.05)} />
          <rect x={-280} y={404} width={620} height={26} rx={8} fill={darken(roof, 0.2)} />
          <rect x={1580} y={404} width={660} height={26} rx={8} fill={darken(roof, 0.2)} />
          {/* fenêtres */}
          {[0, 1].map((row) =>
            [0, 1, 2, 3, 4, 5].map((col) => {
              if (row === 1 && (col === 2 || col === 3)) return null;
              return <Win key={`w${row}${col}`} x={380 + col * 200} y={390 + row * 230} w={120} h={150} glass={winter ? '#B7DDF5' : '#8DD3FF'} frame="#FFFFFF" />;
            }),
          )}
          {[0, 1, 2].map((col) => (
            <Win key={`wl${col}`} x={-200 + col * 170} y={520} w={110} h={140} glass="#8DD3FF" />
          ))}
          {[0, 1, 2].map((col) => (
            <Win key={`wr${col}`} x={1680 + col * 180} y={520} w={110} h={140} glass="#8DD3FF" />
          ))}
          {/* entrée */}
          <rect x={790} y={610} width={340} height={290} rx={20} fill="#3A6EA5" />
          <rect x={810} y={630} width={145} height={270} rx={10} fill="#5B8FD0" />
          <rect x={965} y={630} width={145} height={270} rx={10} fill="#5B8FD0" />
          <rect x={720} y={520} width={480} height={78} rx={14} fill="#FFFFFF" />
          <text x={960} y={576} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={50} fill="#2B3A67" letterSpacing={3}>
            COLLÈGE DES TILLEULS
          </text>
          {/* drapeaux */}
          {[0, 1].map((i) => (
            <g key={'fl' + i} transform={`translate(${700 + i * 520} 440)`}>
              <rect x={0} y={0} width={6} height={90} fill="#777" />
              <rect x={6} y={2} width={22} height={40} fill="#1F4BB8" />
              <rect x={28} y={2} width={22} height={40} fill="#FFFFFF" />
              <rect x={50} y={2} width={22} height={40} fill="#E63946" />
            </g>
          ))}
          <rect x={-400} y={890} width={2800} height={20} fill={darken(wall, 0.2)} />
        </Svg>
      </Layer>
      <Layer depth={0.9}>
        <Svg>
          <Tree x={150} y={930} s={1.05} c={leaf} seed={1} />
          <Tree x={1790} y={930} s={1.15} c={leaf} seed={2} />
          <Tree x={-250} y={940} s={0.9} c={darken(leaf, 0.05)} seed={3} />
          <Tree x={2250} y={940} s={0.95} c={darken(leaf, 0.05)} seed={4} />
        </Svg>
      </Layer>
      <Layer>
        <Svg>
          <rect x={-1200} y={900} width={4400} height={600} fill={winter ? '#E4DED3' : '#E8DCC8'} />
          <rect x={-1200} y={900} width={4400} height={30} fill={winter ? '#D2CABE' : '#D9C9AE'} />
          {/* grille */}
          {new Array(44).fill(0).map((_, i) => {
            const x = -600 + i * 36;
            if (x > 700 && x < 1220) return null;
            return <rect key={i} x={x} y={800} width={8} height={130} rx={3} fill="#2D6A4F" />;
          })}
          <rect x={-620} y={810} width={1330} height={12} rx={6} fill="#2D6A4F" />
          <rect x={1210} y={810} width={1400} height={12} rx={6} fill="#2D6A4F" />
          <rect x={-620} y={880} width={1330} height={10} rx={5} fill="#2D6A4F" />
          <rect x={1210} y={880} width={1400} height={10} rx={5} fill="#2D6A4F" />
          <rect x={696} y={770} width={20} height={170} rx={6} fill="#1B4332" />
          <rect x={1204} y={770} width={20} height={170} rx={6} fill="#1B4332" />
          <ellipse cx={960} cy={1080} rx={900} ry={60} fill="#000" opacity={0.05} />
          {/* massifs */}
          {[-380, 360, 1560, 2300].map((x, i) => (
            <g key={'b' + i}>
              <ellipse cx={x} cy={950} rx={110} ry={50} fill={darken(leaf, 0.12)} />
              <ellipse cx={x + 40} cy={935} rx={70} ry={42} fill={leaf} />
              {!winter
                ? [0, 1, 2, 3].map((k) => <circle key={k} cx={x - 60 + k * 40} cy={930 + (k % 2) * 14} r={9} fill={['#FF5C8A', '#FFD166', '#FFFFFF', '#FF8A3D'][k]} />)
                : null}
            </g>
          ))}
        </Svg>
      </Layer>
    </>
  );
};

/* =========================================================
 * Cour de récréation (panier de basket, préau)
 * ======================================================= */
export const YARD_FLOOR = 960;
export const Schoolyard: React.FC<{kids?: boolean}> = ({kids = true}) => {
  const f = useAbsFrame();
  return (
    <>
      <DaySky sun={[300, 150]} />
      <Layer depth={0.6}>
        <Svg>
          {/* bâtiment / préau au fond */}
          <rect x={-500} y={420} width={1500} height={420} fill="#F2C9A0" />
          <rect x={-500} y={400} width={1500} height={30} rx={8} fill="#C8553D" />
          {[0, 1, 2, 3].map((i) => (
            <Win key={i} x={-380 + i * 330} y={480} w={150} h={150} glass="#8DD3FF" />
          ))}
          <rect x={1000} y={520} width={1500} height={320} fill="#7AA6C2" />
          <path d="M 980 520 L 2520 520 L 2480 470 L 1020 470 Z" fill="#4F7CAC" />
          {[1040, 1400, 1760, 2120, 2460].map((x, i) => (
            <rect key={i} x={x} y={520} width={22} height={320} fill="#E9ECEF" />
          ))}
          <rect x={1000} y={700} width={1500} height={140} fill="#5E89A8" opacity={0.6} />
          {/* fresque */}
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={'m' + i} cx={1150 + i * 270} cy={620} r={60} fill={['#FFD166', '#EF476F', '#06D6A0', '#118AB2', '#9B5DE5'][i]} opacity={0.8} />
          ))}
        </Svg>
      </Layer>
      {kids ? (
        <Layer depth={0.7}>
          <Svg>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const x = 200 + i * 330 + Math.sin(f * 0.05 + i) * 30;
              const jump = Math.max(0, Math.sin(f * 0.18 + i * 2)) * (i % 2 ? 18 : 0);
              const c = ['#EF476F', '#118AB2', '#06D6A0', '#FFD166', '#9B5DE5', '#FF8A3D'][i];
              return (
                <g key={i} transform={`translate(${x} ${840 - jump})`} opacity={0.55}>
                  <circle cx={0} cy={-120} r={30} fill="#7A86A8" />
                  <rect x={-24} y={-90} width={48} height={70} rx={18} fill={c} />
                  <rect x={-20} y={-24} width={14} height={30} rx={6} fill="#555" />
                  <rect x={6} y={-24} width={14} height={30} rx={6} fill="#555" />
                </g>
              );
            })}
          </Svg>
        </Layer>
      ) : null}
      <Layer depth={0.85}>
        <Svg>
          <Tree x={-120} y={900} s={1.2} seed={5} />
          <Tree x={2150} y={900} s={1.1} seed={6} c="#35B37E" />
        </Svg>
      </Layer>
      <Layer>
        <Svg>
          <rect x={-1200} y={840} width={4400} height={700} fill="#E3D3BC" />
          <rect x={-1200} y={840} width={4400} height={26} fill="#CDBB9F" />
          {/* lignes de jeu */}
          <ellipse cx={1500} cy={1010} rx={420} ry={70} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={0.75} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={160 + i * 92} y={960} width={84} height={52} fill="none" stroke="#FFD166" strokeWidth={6} opacity={0.8} />
          ))}
          {[1, 2, 3, 4].map((i) => (
            <text key={'n' + i} x={160 + (i - 1) * 92 + 42} y={1000} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill="#FFD166" opacity={0.8}>
              {i}
            </text>
          ))}
          {/* panier de basket */}
          <g transform="translate(1720 0)">
            <rect x={-12} y={380} width={24} height={600} rx={8} fill="#4A4E69" />
            <rect x={-120} y={300} width={240} height={160} rx={10} fill="#FFFFFF" stroke="#D0D4DC" strokeWidth={6} />
            <rect x={-48} y={370} width={96} height={70} fill="none" stroke="#EF476F" strokeWidth={6} />
            <ellipse cx={0} cy={466} rx={56} ry={12} fill="none" stroke="#FF6B35" strokeWidth={8} />
            {[-44, -22, 0, 22, 44].map((x, i) => (
              <path key={i} d={`M ${x} 470 L ${x * 0.6} 540`} stroke="#FFFFFF" strokeWidth={3} opacity={0.9} />
            ))}
            <path d="M -44 500 Q 0 510 44 500 M -36 525 Q 0 534 36 525" stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.9} />
          </g>
          {/* banc */}
          <g transform="translate(330 905)">
            <rect x={-150} y={-60} width={300} height={22} rx={8} fill="#C1803E" />
            <rect x={-150} y={-30} width={300} height={22} rx={8} fill="#A86A2F" />
            <rect x={-130} y={-10} width={16} height={60} fill="#4A4E69" />
            <rect x={114} y={-10} width={16} height={60} fill="#4A4E69" />
          </g>
          <FloorShade y={866} />
        </Svg>
      </Layer>
    </>
  );
};

/* =========================================================
 * Salle de classe
 * ======================================================= */
export const CLASS_FLOOR = 1010;
export const Classroom: React.FC<{board?: 'fractions' | 'controle' | 'none'; clock?: number}> = ({board = 'fractions', clock}) => {
  const f = useAbsFrame();
  const id = useUid('cl');
  const hour = clock ?? 9.25 + f / 30 / 3600;
  return (
    <>
      <Layer depth={0.85}>
        <Svg>
          <LinGrad id={id} stops={[[0, '#FFE9C9'], [1, '#FFD9A8']]} />
          <rect x={-1200} y={-600} width={4400} height={1700} fill={`url(#${id})`} />
          <rect x={-1200} y={700} width={4400} height={400} fill="#F0C58E" />
          <rect x={-1200} y={690} width={4400} height={16} fill="#D9A86A" />
          {/* fenêtres + rayons */}
          {[-640, -330].map((x, i) => (
            <Win key={i} x={x} y={170} w={230} h={360} glass="#9FDBFF">
              <rect x={x} y={400} width={230} height={140} fill="#7FD39B" />
              <circle cx={x + 120} cy={380} r={70} fill="#4CC38A" />
            </Win>
          ))}
          <path d="M -560 200 L -120 200 L 600 1100 L 60 1100 Z" fill="#FFF8D6" opacity={0.22} />
          {/* tableau */}
          <rect x={300} y={150} width={1320} height={520} rx={18} fill="#7A5230" />
          <rect x={322} y={172} width={1276} height={476} rx={10} fill="#2F5D50" />
          <rect x={360} y={640} width={1200} height={18} rx={6} fill="#5A3A20" />
          <rect x={460} y={628} width={60} height={14} rx={4} fill="#FFFFFF" />
          <rect x={540} y={630} width={40} height={12} rx={4} fill="#FFD166" />
          {board === 'fractions' ? (
            <g fontFamily="Caveat" fontWeight={700} fill="#F1F7EE">
              <text x={400} y={260} fontSize={64}>Les fractions</text>
              <text x={420} y={390} fontSize={86}>1/2  +  1/4  =  3/4</text>
              <circle cx={1360} cy={400} r={150} fill="none" stroke="#F1F7EE" strokeWidth={6} />
              <path d="M 1360 250 L 1360 550 M 1210 400 L 1510 400" stroke="#F1F7EE" strokeWidth={6} />
              <path d="M 1360 400 L 1360 250 A 150 150 0 0 1 1510 400 Z" fill="#FFD166" opacity={0.7} />
              <path d="M 1360 400 L 1510 400 A 150 150 0 0 1 1360 550 Z" fill="#FFD166" opacity={0.7} />
              <path d="M 1360 400 L 1360 550 A 150 150 0 0 1 1210 400 Z" fill="#FFD166" opacity={0.7} />
              <text x={420} y={520} fontSize={60}>2/8 = 1/4</text>
            </g>
          ) : null}
          {board === 'controle' ? (
            <g fontFamily="Caveat" fontWeight={700} fill="#F1F7EE">
              <text x={960} y={330} textAnchor="middle" fontSize={110}>CONTRÔLE</text>
              <text x={960} y={460} textAnchor="middle" fontSize={70}>Fractions — 55 minutes</text>
              <text x={960} y={560} textAnchor="middle" fontSize={56}>Bon courage !</text>
            </g>
          ) : null}
          {/* horloge */}
          <g transform="translate(1780 230)">
            <circle r={86} fill="#FFFFFF" stroke="#3A3355" strokeWidth={10} />
            {new Array(12).fill(0).map((_, i) => (
              <rect key={i} x={-3} y={-74} width={6} height={14} fill="#3A3355" transform={`rotate(${i * 30})`} />
            ))}
            <rect x={-5} y={-44} width={10} height={50} rx={5} fill="#3A3355" transform={`rotate(${(hour % 12) * 30})`} />
            <rect x={-3} y={-66} width={6} height={72} rx={3} fill="#3A3355" transform={`rotate(${(hour % 1) * 360})`} />
            <circle r={8} fill="#EF476F" />
          </g>
          {/* affiches */}
          <Frame x={1760} y={380} w={200} h={260} c="#118AB2" bg="#FFFFFF">
            <circle cx={100} cy={90} r={50} fill="#FFD166" />
            <rect x={30} y={170} width={140} height={16} rx={8} fill="#118AB2" />
            <rect x={50} y={200} width={100} height={14} rx={7} fill="#06D6A0" />
          </Frame>
          <Frame x={2060} y={260} w={300} h={220} c="#EF476F" bg="#FFF3E0">
            <path d="M 30 180 L 100 80 L 160 150 L 210 100 L 270 180 Z" fill="#06D6A0" />
            <circle cx={230} cy={60} r={26} fill="#FFD166" />
          </Frame>
        </Svg>
      </Layer>
      <Layer>
        <Svg>
          <rect x={-1200} y={870} width={4400} height={500} fill="#E6B77E" />
          <FloorShade y={870} />
        </Svg>
      </Layer>
    </>
  );
};

/** Pupitre vu de face (premier plan) ; les élèves sont dessinés derrière. */
export const Desk: React.FC<{x: number; y: number; w?: number; s?: number; children?: React.ReactNode; paper?: boolean}> = ({x, y, w = 420, s = 1, children, paper}) => (
  <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={0} width={w} height={34} rx={8} fill="#C98B4E" />
      <rect x={-w / 2} y={30} width={w} height={14} rx={6} fill="#A86A2F" />
      <rect x={-w / 2 + 20} y={44} width={22} height={200} fill="#5C677D" />
      <rect x={w / 2 - 42} y={44} width={22} height={200} fill="#5C677D" />
      <rect x={-w / 2 + 30} y={60} width={w - 60} height={90} rx={8} fill="#8A5A2F" opacity={0.85} />
      {paper ? (
        <g transform="translate(-60 -6) rotate(-4)">
          <rect x={-80} y={-10} width={170} height={22} rx={3} fill="#FFFFFF" />
        </g>
      ) : null}
      {children}
    </g>
  </svg>
);

/* =========================================================
 * Couloir du collège (casiers, porte de l'infirmerie)
 * ======================================================= */
export const CORRIDOR_FLOOR = 990;
export const Corridor: React.FC = () => {
  const id = useUid('co');
  return (
    <>
      <Layer depth={0.9}>
        <Svg>
          <LinGrad id={id} stops={[[0, '#DDEBF7'], [1, '#C9DDF0']]} />
          <rect x={-1200} y={-600} width={4400} height={1700} fill={`url(#${id})`} />
          <rect x={-1200} y={520} width={4400} height={400} fill="#A7C4E2" />
          <rect x={-1200} y={510} width={4400} height={16} fill="#7FA3C8" />
          {/* casiers */}
          {new Array(10).fill(0).map((_, i) => {
            const c = ['#EF476F', '#FFD166', '#06D6A0', '#118AB2'][i % 4];
            return (
              <g key={i} transform={`translate(${-900 + i * 150} 330)`}>
                <rect x={0} y={0} width={140} height={560} rx={8} fill={c} />
                <rect x={12} y={20} width={116} height={250} rx={6} fill={darken(c, 0.08)} />
                <rect x={12} y={290} width={116} height={250} rx={6} fill={darken(c, 0.08)} />
                {[0, 1, 2].map((k) => (
                  <rect key={k} x={30} y={40 + k * 14} width={80} height={6} rx={3} fill={darken(c, 0.25)} />
                ))}
                <rect x={104} y={140} width={10} height={40} rx={5} fill="#E9ECEF" />
              </g>
            );
          })}
          {/* porte de l'infirmerie */}
          <g transform="translate(860 0)">
            <rect x={0} y={240} width={360} height={680} rx={12} fill="#FFFFFF" />
            <rect x={24} y={264} width={312} height={656} rx={8} fill="#6FB7A8" />
            <rect x={50} y={300} width={260} height={200} rx={10} fill="#BFE6F7" opacity={0.85} />
            <circle cx={300} cy={620} r={16} fill="#E9ECEF" />
            <rect x={30} y={120} width={300} height={92} rx={14} fill="#FFFFFF" stroke="#2FA84F" strokeWidth={6} />
            <path d="M 70 166 L 110 166 M 90 146 L 90 186" stroke="#2FA84F" strokeWidth={16} strokeLinecap="round" />
            <text x={210} y={180} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill="#1B4332">
              Infirmerie
            </text>
          </g>
          {/* panneau d'affichage */}
          <g transform="translate(1420 300)">
            <rect x={0} y={0} width={560} height={330} rx={12} fill="#C98B4E" />
            <rect x={16} y={16} width={528} height={298} rx={8} fill="#E9C9A0" />
            <rect x={40} y={40} width={150} height={190} fill="#FFFFFF" transform="rotate(-4 115 135)" />
            <rect x={210} y={50} width={140} height={110} fill="#FFD166" transform="rotate(3 280 105)" />
            <rect x={370} y={40} width={150} height={200} fill="#BDE0FE" transform="rotate(-2 445 140)" />
            <rect x={220} y={180} width={130} height={110} fill="#FFAFCC" transform="rotate(-3 285 235)" />
            {[115, 280, 445, 285].map((x, i) => (
              <circle key={i} cx={x} cy={[50, 58, 48, 186][i]} r={8} fill="#EF476F" />
            ))}
          </g>
          {/* néons */}
          {[-400, 400, 1200, 2000].map((x, i) => (
            <g key={i}>
              <rect x={x} y={-10} width={240} height={22} rx={8} fill="#FFFFFF" />
              <Glow cx={x + 120} cy={10} r={260} color="#FFFFFF" o={0.35} />
            </g>
          ))}
        </Svg>
      </Layer>
      <Layer>
        <Svg>
          <rect x={-1200} y={900} width={4400} height={500} fill="#B8C4D6" />
          {new Array(30).fill(0).map((_, i) => (
            <rect key={i} x={-1200 + i * 150} y={900} width={4} height={500} fill="#A3AFC2" />
          ))}
          <FloorShade y={900} />
        </Svg>
      </Layer>
    </>
  );
};

/* =========================================================
 * Infirmerie (intérieur)
 * ======================================================= */
export const INFIRMARY_FLOOR = 1000;
export const Infirmary: React.FC = () => {
  const id = useUid('inf');
  return (
    <>
      <Layer depth={0.85}>
        <Svg>
          <LinGrad id={id} stops={[[0, '#E3F6EF'], [1, '#CDEDE1']]} />
          <rect x={-1200} y={-600} width={4400} height={1700} fill={`url(#${id})`} />
          <rect x={-1200} y={640} width={4400} height={300} fill="#A8DCC8" />
          <rect x={-1200} y={630} width={4400} height={14} fill="#86C7AE" />
          <Win x={120} y={170} w={340} h={330} glass="#AEE2FF">
            <Tree x={290} y={560} s={0.9} sway />
          </Win>
          <path d="M 200 200 L 460 200 L 1000 1100 L 520 1100 Z" fill="#FFFFFF" opacity={0.2} />
          {/* armoire */}
          <rect x={1480} y={220} width={360} height={560} rx={12} fill="#FFFFFF" />
          <rect x={1500} y={240} width={155} height={520} rx={8} fill="#F1F5F9" />
          <rect x={1665} y={240} width={155} height={520} rx={8} fill="#F1F5F9" />
          <path d="M 1620 300 L 1700 300 M 1660 260 L 1660 340" stroke="#2FA84F" strokeWidth={22} strokeLinecap="round" />
          {/* affiche sommeil */}
          <Frame x={640} y={170} w={300} h={380} c="#5B6CFF" bg="#FFFFFF">
            <rect x={0} y={0} width={300} height={190} fill="#1B2470" />
            <circle cx={200} cy={80} r={44} fill="#F4F1DE" />
            <circle cx={218} cy={68} r={40} fill="#1B2470" />
            {[30, 70, 120, 250, 160].map((x, i) => (
              <circle key={i} cx={x} cy={[40, 120, 60, 150, 150][i]} r={4} fill="#fff" />
            ))}
            <text x={150} y={250} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#1B2470">
              Bien dormir,
            </text>
            <text x={150} y={292} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#1B2470">
              c'est la santé !
            </text>
            <text x={150} y={345} textAnchor="middle" fontFamily="Fredoka" fontWeight={500} fontSize={28} fill="#5B6CFF">
              9 à 11 h par nuit
            </text>
          </Frame>
          {/* lit d'examen */}
          <g transform="translate(-520 0)">
            <rect x={0} y={600} width={520} height={60} rx={20} fill="#2A9D8F" />
            <rect x={20} y={584} width={480} height={30} rx={14} fill="#FFFFFF" />
            <rect x={30} y={660} width={20} height={260} fill="#8D99AE" />
            <rect x={470} y={660} width={20} height={260} fill="#8D99AE" />
          </g>
          <Plant x={1980} y={930} s={1.2} />
        </Svg>
      </Layer>
      <Layer>
        <Svg>
          <rect x={-1200} y={890} width={4400} height={500} fill="#D9E7E1" />
          <FloorShade y={890} />
        </Svg>
      </Layer>
    </>
  );
};

/** Bureau de l'infirmière, au premier plan. */
export const NurseDesk: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <g transform={`translate(${x} ${y})`}>
      <rect x={-330} y={0} width={660} height={40} rx={10} fill="#F1F5F9" />
      <rect x={-310} y={40} width={620} height={240} rx={8} fill="#E2E8F0" />
      <rect x={-280} y={70} width={250} height={180} rx={8} fill="#CBD5E1" />
      <rect x={-200} y={-34} width={140} height={34} rx={4} fill="#FFD166" />
      <rect x={-190} y={-58} width={120} height={26} rx={4} fill="#06D6A0" />
      <rect x={120} y={-90} width={10} height={90} fill={lighten('#2B2D42', 0.2)} />
      <circle cx={125} cy={-100} r={26} fill="#EF476F" />
    </g>
  </svg>
);
