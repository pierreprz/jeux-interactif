import {useAbsFrame} from '../timeline';
import React from 'react';
import {Layer, Svg, useUid} from './stage';
import {Balloon, Bunting, FloorShade, Glow, LinGrad, StarField, StringLights, Tree, Win} from './scenery';
import {darken} from '../theme';

/* =========================================================
 * La fête chez Jade — extérieur au crépuscule.
 *   maison : x ∈ [-600, 1250] ; jardin / haie : x ∈ [1250, 3300]
 * ======================================================= */
export const PARTY_FLOOR = 990;

export const DuskSky: React.FC = () => {
  const id = useUid('dk');
  return (
    <Layer depth={0.12}>
      <Svg>
        <LinGrad id={id} stops={[[0, '#1D1446'], [0.55, '#5B2A86'], [1, '#FF7AA2']]} />
        <rect x={-1500} y={-900} width={5000} height={2400} fill={`url(#${id})`} />
        <StarField x0={-800} x1={2800} y0={-300} y1={420} n={90} seed="dusk" />
        <Glow cx={1700} cy={760} r={900} color="#FF9E7A" o={0.45} />
      </Svg>
    </Layer>
  );
};

export const PartyOutside: React.FC = () => {
  const f = useAbsFrame();
  const disco = ['#FF5C8A', '#7FE3FF', '#FFD166', '#B388FF'];
  const winLight = (i: number) => disco[(Math.floor(f / 10) + i) % disco.length];
  return (
    <>
      <DuskSky />
      <Layer depth={0.4}>
        <Svg>
          <path d="M -1500 820 Q -700 700 0 780 Q 800 690 1600 770 Q 2400 700 3600 780 L 3600 1300 L -1500 1300 Z" fill="#2E1F5E" />
          <Tree x={2100} y={830} s={0.9} c="#2B4C5E" seed={2} sway={false} />
          <Tree x={2600} y={820} s={1.1} c="#284557" seed={3} sway={false} />
        </Svg>
      </Layer>
      <Layer depth={0.8}>
        <Svg>
          {/* maison */}
          <rect x={-560} y={330} width={1700} height={600} fill="#8C6BB1" />
          <rect x={-560} y={330} width={1700} height={600} fill="#2A1A55" opacity={0.25} />
          <path d="M -620 340 L 290 90 L 1200 340 Z" fill="#4A2C6E" />
          <rect x={-640} y={330} width={1860} height={26} rx={8} fill="#3A2259" />
          {[0, 1, 2].map((i) => (
            <Win key={i} x={-460 + i * 300} y={430} w={190} h={230} frame="#E9DDF7" light={winLight(i)}>
              <rect x={-460 + i * 300} y={560} width={190} height={100} fill="#2A1A55" opacity={0.35} />
              {[0, 1].map((k) => {
                const bx = -430 + i * 300 + k * 90 + Math.sin(f * 0.25 + i + k) * 12;
                const by = 600 - Math.abs(Math.sin(f * 0.3 + k * 2 + i)) * 16;
                return (
                  <g key={k} opacity={0.7}>
                    <circle cx={bx + 20} cy={by - 40} r={18} fill="#2A1A55" />
                    <rect x={bx + 4} y={by - 22} width={32} height={60} rx={12} fill="#2A1A55" />
                  </g>
                );
              })}
            </Win>
          ))}
          <Win x={540} y={430} w={190} h={230} frame="#E9DDF7" light="#FFD38A" />
          {/* porte */}
          <rect x={820} y={560} width={200} height={370} rx={14} fill="#FF7AA2" />
          <rect x={840} y={580} width={160} height={350} rx={10} fill="#E0567F" />
          <circle cx={980} cy={760} r={10} fill="#FFD166" />
          <Glow cx={920} cy={560} r={200} color="#FFD38A" o={0.5} />
          <rect x={790} y={520} width={260} height={40} rx={10} fill="#FFFFFF" />
          <text x={920} y={550} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={30} fill="#E0567F">
            JADE 12 ANS
          </text>
          <Balloon x={760} y={500} c="#FF5C8A" seed={1} len={110} />
          <Balloon x={1080} y={490} c="#FFD166" seed={2} len={120} />
          <Balloon x={1110} y={540} c="#7FE3FF" s={0.85} seed={3} len={90} />
        </Svg>
      </Layer>
      <Layer>
        <Svg>
          <rect x={-1500} y={900} width={5200} height={600} fill="#2F6B4F" />
          <rect x={-1500} y={900} width={5200} height={600} fill="#1D1446" opacity={0.3} />
          {/* haie */}
          <path d="M 1250 900 L 1250 690 Q 1300 640 1360 690 Q 1420 630 1490 690 Q 1560 630 1630 690 Q 1700 630 1770 690 Q 1840 630 1910 690 Q 1980 630 2050 690 Q 2120 630 2190 690 Q 2260 630 2330 690 Q 2400 630 2470 690 Q 2540 630 2610 690 Q 2680 630 2750 690 Q 2820 630 2890 690 Q 2960 630 3030 690 L 3300 690 L 3300 900 Z" fill="#24533F" />
          <path d="M 1250 900 L 1250 760 L 3300 760 L 3300 900 Z" fill="#1B4332" opacity={0.6} />
          {/* table de jardin */}
          <g transform="translate(2560 0)">
            <ellipse cx={0} cy={800} rx={150} ry={34} fill="#FFFFFF" />
            <rect x={-8} y={800} width={16} height={130} fill="#E9ECEF" />
            <rect x={-60} y={754} width={34} height={46} rx={6} fill="#FF7AA2" />
            <rect x={-10} y={740} width={30} height={60} rx={6} fill="#7FE3FF" />
            <rect x={40} y={760} width={34} height={40} rx={6} fill="#FFD166" />
          </g>
          {/* lanterne */}
          <g transform="translate(2880 0)">
            <rect x={-6} y={640} width={12} height={290} fill="#2B2440" />
            <rect x={-30} y={600} width={60} height={60} rx={10} fill="#FFD38A" />
            <Glow cx={0} cy={630} r={220} color="#FFD38A" o={0.6} />
          </g>
          <StringLights x1={-200} y1={360} x2={1300} y2={330} sag={60} n={16} seed={0} />
          <StringLights x1={1300} y1={330} x2={3100} y2={380} sag={90} n={18} seed={2} />
          <FloorShade y={900} />
        </Svg>
      </Layer>
    </>
  );
};

/* =========================================================
 * La fête — salon de Jade (boule à facettes)
 * ======================================================= */
export const PARTYIN_FLOOR = 1000;
export const PartyInside: React.FC<{dance?: boolean}> = ({dance = true}) => {
  const f = useAbsFrame();
  const id = useUid('pi');
  const spots = ['#FF5C8A', '#7FE3FF', '#FFD166', '#B388FF', '#3DDC97'];
  return (
    <>
      <Layer depth={0.85}>
        <Svg>
          <LinGrad id={id} stops={[[0, '#6B2C8C'], [1, '#C2457A']]} />
          <rect x={-1500} y={-600} width={5200} height={1700} fill={`url(#${id})`} />
          {/* bandes murales */}
          {new Array(26).fill(0).map((_, i) => (
            <rect key={i} x={-1500 + i * 200} y={-600} width={90} height={1700} fill="#FFFFFF" opacity={0.04} />
          ))}
          {/* banderole */}
          <g>
            <path d="M 260 150 Q 960 260 1660 150 L 1660 240 Q 960 350 260 240 Z" fill="#FFD166" />
            <text x={960} y={265} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={62} fill="#C2457A">
              JOYEUX ANNIVERSAIRE JADE !
            </text>
          </g>
          <Bunting x1={-500} y1={60} x2={700} y2={80} sag={50} n={12} />
          <Bunting x1={1220} y1={80} x2={2400} y2={60} sag={50} n={12} />
          {/* fenêtre de nuit */}
          <Win x={-560} y={300} w={300} h={380} glass="#1D1446" frame="#E9DDF7">
            <StarField x0={-560} x1={-260} y0={300} y1={600} n={14} seed="pw" />
          </Win>
          {/* enceintes */}
          {[-150, 2000].map((x, i) => {
            const b = 1 + Math.max(0, Math.sin(f * 0.9)) * 0.08;
            return (
              <g key={i} transform={`translate(${x} 0)`}>
                <rect x={0} y={560} width={170} height={330} rx={16} fill="#22223B" />
                <circle cx={85} cy={660} r={36 * b} fill="#3A3355" stroke="#5C677D" strokeWidth={6} />
                <circle cx={85} cy={790} r={56 * b} fill="#3A3355" stroke="#5C677D" strokeWidth={8} />
              </g>
            );
          })}
          {/* ballons */}
          {[
            [100, 520, '#FF5C8A'],
            [180, 470, '#FFD166'],
            [250, 540, '#7FE3FF'],
            [1640, 500, '#B388FF'],
            [1720, 460, '#3DDC97'],
            [1800, 530, '#FF5C8A'],
          ].map(([x, y, c], i) => (
            <Balloon key={i} x={x as number} y={y as number} c={c as string} seed={i} len={240} />
          ))}
        </Svg>
      </Layer>
      <Layer>
        <Svg>
          <rect x={-1500} y={880} width={5200} height={600} fill="#3A1F4F" />
          {/* piste de danse */}
          {dance
            ? new Array(9).fill(0).map((_, i) =>
                new Array(3).fill(0).map((__, j) => (
                  <path
                    key={`${i}-${j}`}
                    d={`M ${560 + i * 100 - j * 30} ${900 + j * 60} l 100 0 l -30 60 l -100 0 Z`}
                    fill={spots[(i + j + Math.floor(f / 8)) % spots.length]}
                    opacity={0.35}
                  />
                )),
              )
            : null}
          <FloorShade y={880} />
        </Svg>
      </Layer>
      {/* boule à facettes + taches de lumière */}
      <Layer depth={0.9}>
        <Svg style={{mixBlendMode: 'screen'}}>
          {spots.map((c, i) => {
            const a = f * 0.03 + i * 1.3;
            const x = 960 + Math.cos(a) * (500 + i * 90);
            const y = 520 + Math.sin(a * 1.3) * 260;
            return <Glow key={i} cx={x} cy={y} r={130} color={c} o={0.5} />;
          })}
        </Svg>
      </Layer>
      <Layer depth={0.9}>
        <Svg>
          <rect x={957} y={-200} width={6} height={260} fill="#C0C0C0" />
          <g transform={`translate(960 110) rotate(${f * 2})`}>
            <circle r={62} fill="#B0B6C3" />
            {new Array(24).fill(0).map((_, i) => (
              <rect key={i} x={-58 + (i % 6) * 20} y={-50 + Math.floor(i / 6) * 25} width={16} height={20} fill={i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#DDE3EE' : '#8D99AE'} opacity={0.85} />
            ))}
          </g>
          <Glow cx={960} cy={110} r={140} color="#FFFFFF" o={0.35} />
        </Svg>
      </Layer>
    </>
  );
};

/* Table avec le gâteau (premier plan de la fête). */
export const CakeTable: React.FC<{x: number; y: number; s?: number; candlesLit?: boolean}> = ({x, y, s = 1, candlesLit = true}) => {
  const f = useAbsFrame();
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x={-330} y={0} width={660} height={36} rx={10} fill="#FFFFFF" />
        <path d="M -330 30 L 330 30 L 310 140 L -310 140 Z" fill="#FFE5EC" />
        {[-260, -160, -60, 40, 140, 240].map((cx, i) => (
          <path key={i} d={`M ${cx} 30 Q ${cx + 50} 90 ${cx + 100} 30`} fill="#FF7AA2" opacity={0.7} />
        ))}
        {/* gâteau */}
        <ellipse cx={0} cy={0} rx={210} ry={30} fill="#E9ECEF" />
        <rect x={-170} y={-170} width={340} height={160} rx={20} fill="#6B3A1E" />
        <path d="M -170 -150 Q -150 -110 -120 -150 Q -90 -100 -60 -150 Q -30 -110 0 -150 Q 30 -100 60 -150 Q 90 -110 120 -150 Q 150 -100 170 -150 L 170 -170 L -170 -170 Z" fill="#3E1F0D" />
        <ellipse cx={0} cy={-170} rx={170} ry={26} fill="#4A2611" />
        {[-120, -40, 40, 120].map((cx, i) => (
          <circle key={i} cx={cx} cy={-174} r={12} fill={['#EF476F', '#FFD166', '#06D6A0', '#FFFFFF'][i]} />
        ))}
        {new Array(12).fill(0).map((_, i) => {
          const cx = -132 + i * 24;
          const cy = -192 - (i % 2) * 8;
          const fl = Math.sin(f * 0.5 + i) * 2;
          return (
            <g key={'c' + i}>
              <rect x={cx - 4} y={cy - 44} width={8} height={44} rx={3} fill={['#7FE3FF', '#FF7AA2', '#FFD166'][i % 3]} />
              {candlesLit ? (
                <>
                  <Glow cx={cx} cy={cy - 56} r={26} color="#FFB347" o={0.8} />
                  <path d={`M ${cx} ${cy - 70 + fl} Q ${cx + 8} ${cy - 54} ${cx} ${cy - 46} Q ${cx - 8} ${cy - 54} ${cx} ${cy - 70 + fl} Z`} fill="#FFD166" />
                </>
              ) : null}
            </g>
          );
        })}
      </g>
    </svg>
  );
};

export const darkGlass = darken('#1D1446', 0.1);
