import {useAbsFrame} from '../timeline';
import React from 'react';
import {random} from 'remotion';
import {Layer, Svg, useUid} from './stage';
import {FloorShade, Frame, Glow, LinGrad, Moon, Pine, StarField, Win} from './scenery';
import {darken} from '../theme';

/* Flocons qui tombent (calque plein écran). */
export const SnowFall: React.FC<{n?: number; seed?: string; speed?: number; size?: number; o?: number}> = ({n = 90, seed = 'sn', speed = 1, size = 1, o = 0.9}) => {
  const f = useAbsFrame();
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const x0 = -400 + random(`${seed}x${i}`) * 2800;
        const sp = (0.8 + random(`${seed}v${i}`) * 1.6) * speed;
        const r = (2 + random(`${seed}r${i}`) * 5) * size;
        const y = ((random(`${seed}y${i}`) * 1500 + f * sp * 2.2) % 1500) - 250;
        const x = x0 + Math.sin(f * 0.02 * sp + i) * 30;
        return <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" opacity={o * (0.5 + random(`${seed}o${i}`) * 0.5)} />;
      })}
    </g>
  );
};

/* =========================================================
 * Salle à manger de Mamie (Noël)
 * ======================================================= */
export const XMAS_TABLE_Y = 800;
export const ChristmasDining: React.FC = () => {
  const f = useAbsFrame();
  const id = useUid('xd');
  const bulbs = ['#FF5C5C', '#FFD166', '#7FE3FF', '#3DDC97', '#FF8FD8'];
  return (
    <>
      <Layer depth={0.85}>
        <Svg>
          <LinGrad id={id} stops={[[0, '#F3DDBD'], [1, '#E9C9A0']]} />
          <rect x={-1500} y={-600} width={5200} height={1700} fill={`url(#${id})`} />
          {/* motif du papier peint */}
          {new Array(140).fill(0).map((_, i) => (
            <circle key={i} cx={-1400 + (i % 20) * 240 + (Math.floor(i / 20) % 2) * 120} cy={-100 + Math.floor(i / 20) * 120} r={10} fill="#C9A274" opacity={0.25} />
          ))}
          {/* lambris */}
          <rect x={-1500} y={600} width={5200} height={400} fill="#7A3E2B" />
          <rect x={-1500} y={590} width={5200} height={18} fill="#5C2C1E" />
          {new Array(30).fill(0).map((_, i) => (
            <rect key={i} x={-1450 + i * 180} y={630} width={140} height={230} rx={6} fill="#6B3424" />
          ))}
          {/* fenêtre enneigée */}
          <Win x={-380} y={170} w={380} h={360} glass="#14204F" frame="#F7F1E5">
            <StarField x0={-380} x1={0} y0={170} y1={420} n={14} seed="xw" />
            <Moon x={-80} y={240} r={34} />
            <path d="M -380 480 Q -200 430 0 470 L 0 540 L -380 540 Z" fill="#E8F1FF" />
            <SnowFall n={20} seed="xw" size={0.6} />
          </Win>
          <path d="M -420 150 Q -200 200 30 150" stroke="#1B7F5A" strokeWidth={26} fill="none" />
          {[-380, -280, -180, -80, 0].map((x, i) => (
            <circle key={i} cx={x} cy={170 + Math.sin(i) * 8} r={10} fill={bulbs[(i + Math.floor(f / 12)) % bulbs.length]} />
          ))}
          {/* cheminée */}
          <g transform="translate(1500 0)">
            <rect x={-40} y={330} width={520} height={50} rx={8} fill="#E9D5B5" />
            <rect x={0} y={380} width={440} height={480} fill="#C8553D" />
            {new Array(8).fill(0).map((_, i) => (
              <rect key={i} x={(i % 2) * 40} y={380 + i * 60} width={440} height={4} fill="#A3412E" />
            ))}
            <rect x={80} y={520} width={280} height={340} rx={120} fill="#2B1B17" />
            <Glow cx={220} cy={790} r={220} color="#FF8C42" o={0.8 + Math.sin(f * 0.4) * 0.1} />
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                d={`M ${160 + i * 50} 840 Q ${140 + i * 50 + Math.sin(f * 0.3 + i) * 10} ${760 - i * 10} ${175 + i * 50} ${700 + Math.sin(f * 0.5 + i) * 15} Q ${200 + i * 50} ${770} ${190 + i * 50} 840 Z`}
                fill={i === 1 ? '#FFD166' : '#FF8C42'}
              />
            ))}
            <rect x={110} y={830} width={220} height={26} rx={10} fill="#6B4226" />
            {/* chaussettes */}
            {[60, 200, 340].map((x, i) => (
              <g key={i} transform={`translate(${x} 380) rotate(${Math.sin(f * 0.05 + i) * 3})`}>
                <rect x={-4} y={0} width={8} height={30} fill="#6B4226" />
                <path d="M -26 30 L 26 30 L 26 110 Q 26 140 0 140 L -50 140 Q -70 140 -70 120 Q -70 100 -40 100 L -26 100 Z" fill={['#D62828', '#1B7F5A', '#D62828'][i]} />
                <rect x={-30} y={24} width={60} height={24} rx={8} fill="#FFFFFF" />
              </g>
            ))}
            <path d="M -40 330 Q 220 380 480 330" stroke="#1B7F5A" strokeWidth={24} fill="none" />
          </g>
          {/* tableau de famille */}
          <Frame x={360} y={190} w={260} h={200} c="#C9A274" bg="#FFF3E0">
            <circle cx={90} cy={100} r={34} fill="#F1CBB0" />
            <circle cx={170} cy={104} r={30} fill="#F0B59A" />
            <rect x={56} y={134} width={68} height={60} fill="#9B5DE5" />
            <rect x={140} y={134} width={60} height={60} fill="#C1121F" />
          </Frame>
          {/* sapin */}
          <g transform="translate(940 0)">
            <Pine x={0} y={880} s={1.85} c="#1E7B4E" />
            {new Array(22).fill(0).map((_, i) => {
              const row = Math.floor(i / 5);
              const k = i % 5;
              const w = 230 - row * 60;
              const x = -w + (k / 4) * 2 * w;
              const y = 760 - row * 150 + Math.abs(k - 2) * -16;
              const on = (i + Math.floor(f / 9)) % 3 !== 0;
              const c = bulbs[i % bulbs.length];
              return (
                <g key={i}>
                  {on ? <Glow cx={x} cy={y} r={34} color={c} o={0.75} /> : null}
                  <circle cx={x} cy={y} r={10} fill={on ? c : darken(c, 0.4)} />
                </g>
              );
            })}
            <path d="M 0 210 l 20 44 l 48 6 l -36 32 l 10 48 l -42 -24 l -42 24 l 10 -48 l -36 -32 l 48 -6 Z" fill="#FFD166" transform="translate(0 -40) scale(0.9)" />
            <Glow cx={0} cy={210} r={120} color="#FFE27A" o={0.6} />
            {/* cadeaux */}
            {[
              [-210, 880, 120, 100, '#D62828'],
              [-80, 880, 90, 80, '#118AB2'],
              [150, 880, 140, 110, '#06D6A0'],
            ].map(([x, y, w, h, c], i) => (
              <g key={i}>
                <rect x={(x as number) - (w as number) / 2} y={(y as number) - (h as number)} width={w as number} height={h as number} rx={6} fill={c as string} />
                <rect x={(x as number) - 8} y={(y as number) - (h as number)} width={16} height={h as number} fill="#FFD166" />
                <rect x={(x as number) - (w as number) / 2} y={(y as number) - (h as number) / 2 - 8} width={w as number} height={16} fill="#FFD166" />
              </g>
            ))}
          </g>
        </Svg>
      </Layer>
      <Layer>
        <Svg>
          <rect x={-1500} y={880} width={5200} height={600} fill="#5C3A2A" />
          {new Array(40).fill(0).map((_, i) => (
            <rect key={i} x={-1500 + i * 130} y={880} width={4} height={600} fill="#000" opacity={0.12} />
          ))}
          <FloorShade y={880} />
        </Svg>
      </Layer>
      <Layer>
        <Svg style={{mixBlendMode: 'screen'}}>
          <Glow cx={1720} cy={780} r={700} color="#FF8C42" o={0.18} />
          <Glow cx={940} cy={560} r={600} color="#FFD166" o={0.12} />
        </Svg>
      </Layer>
    </>
  );
};

/** Table de Noël au premier plan (couvre le bas des convives assis). */
export const XmasTable: React.FC<{x?: number; y?: number; w?: number; items?: boolean; bottle?: boolean}> = ({x = 960, y = XMAS_TABLE_Y, w = 2400, items = true, bottle = true}) => {
  const f = useAbsFrame();
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <g transform={`translate(${x} ${y})`}>
        <rect x={-w / 2} y={0} width={w} height={420} fill="#FFFFFF" />
        <rect x={-w / 2} y={0} width={w} height={420} fill="#E9ECEF" opacity={0.4} />
        <rect x={-w / 2} y={0} width={w} height={40} fill="#F8F9FA" />
        <rect x={-w / 2} y={30} width={w} height={60} fill="#C1121F" />
        {new Array(Math.ceil(w / 120)).fill(0).map((_, i) => (
          <path key={i} d={`M ${-w / 2 + i * 120} 90 Q ${-w / 2 + i * 120 + 60} 140 ${-w / 2 + i * 120 + 120} 90`} fill="#C1121F" />
        ))}
        {items ? (
          <>
            {/* bûche */}
            <g transform="translate(-40 0)">
              <ellipse cx={0} cy={4} rx={170} ry={18} fill="#E9ECEF" />
              <rect x={-140} y={-80} width={280} height={84} rx={40} fill="#6B3A1E" />
              <ellipse cx={140} cy={-38} rx={20} ry={42} fill="#8A5230" />
              <path d="M -120 -60 Q -60 -76 0 -60 Q 60 -44 120 -62" stroke="#4A2611" strokeWidth={6} fill="none" />
              <path d="M -60 -90 l 14 -20 l 14 20 Z M 30 -86 l 10 -16 l 10 16 Z" fill="#1B7F5A" />
              <circle cx={-40} cy={-92} r={8} fill="#D62828" />
              <circle cx={-26} cy={-90} r={7} fill="#D62828" />
            </g>
            {/* bougies */}
            {[-520, 420].map((cx, i) => (
              <g key={i}>
                <rect x={cx - 12} y={-110} width={24} height={110} rx={6} fill="#FFF3E0" />
                <Glow cx={cx} cy={-126} r={60} color="#FFB347" o={0.7} />
                <path d={`M ${cx} ${-146 + Math.sin(f * 0.6 + i) * 2} Q ${cx + 9} ${-128} ${cx} ${-116} Q ${cx - 9} ${-128} ${cx} ${-146 + Math.sin(f * 0.6 + i) * 2} Z`} fill="#FFD166" />
              </g>
            ))}
            {/* assiettes */}
            {[-860, -660, 240, 640, 860].map((cx, i) => (
              <g key={'p' + i}>
                <ellipse cx={cx} cy={6} rx={84} ry={16} fill="#F1F5F9" stroke="#CBD5E1" strokeWidth={3} />
                <ellipse cx={cx} cy={4} rx={50} ry={9} fill="#E2E8F0" />
              </g>
            ))}
            {bottle ? (
              <g transform="translate(-300 0)">
                <path d="M -24 0 L -24 -130 Q -24 -160 -8 -176 L -8 -226 L 8 -226 L 8 -176 Q 24 -160 24 -130 L 24 0 Z" fill="#1F4D2C" />
                <rect x={-10} y={-236} width={20} height={20} rx={4} fill="#FFD166" />
                <rect x={-22} y={-110} width={44} height={50} rx={6} fill="#F2E8CF" />
              </g>
            ) : null}
          </>
        ) : null}
      </g>
    </svg>
  );
};

/* =========================================================
 * Extérieur enneigé : maison de Mamie (x ∈ [-500, 1300])
 * et jardin avec banc (x ∈ [1300, 3200])
 * ======================================================= */
export const SNOW_FLOOR = 990;
export const SnowyHouse: React.FC<{lightsOn?: boolean}> = ({lightsOn = true}) => {
  const f = useAbsFrame();
  const id = useUid('sh');
  const bulbs = ['#FF5C5C', '#FFD166', '#7FE3FF', '#3DDC97'];
  return (
    <>
      <Layer depth={0.12}>
        <Svg>
          <LinGrad id={id} stops={[[0, '#0B1033'], [1, '#2E4A8C']]} />
          <rect x={-1500} y={-900} width={5200} height={2400} fill={`url(#${id})`} />
          <StarField x0={-800} x1={2800} y0={-300} y1={500} n={80} seed="xs" />
          <Moon x={1620} y={170} r={64} />
        </Svg>
      </Layer>
      <Layer depth={0.45}>
        <Svg>
          <path d="M -1500 800 Q -600 700 200 780 Q 1000 690 1800 770 Q 2600 700 3600 790 L 3600 1300 L -1500 1300 Z" fill="#C9D7F2" />
          {[-500, 1900, 2300, 2700].map((x, i) => (
            <Pine key={i} x={x} y={800} s={0.7 + (i % 2) * 0.2} c="#1C4A3A" snow />
          ))}
        </Svg>
      </Layer>
      <Layer depth={0.8}>
        <Svg>
          <rect x={-420} y={380} width={1500} height={540} fill="#D9A47A" />
          <rect x={-420} y={380} width={1500} height={540} fill="#0B1033" opacity={0.3} />
          <path d="M -500 400 L 330 140 L 1160 400 Z" fill="#7A3E2B" />
          <path d="M -520 404 Q 330 120 1180 404 L 1150 380 L 330 150 L -490 380 Z" fill="#FFFFFF" />
          {lightsOn
            ? new Array(18).fill(0).map((_, i) => {
                const t = i / 17;
                const x = -480 + t * 1620;
                const y = 410 + Math.sin(t * Math.PI * 6) * 8;
                const c = bulbs[(i + Math.floor(f / 10)) % bulbs.length];
                return (
                  <g key={i}>
                    <Glow cx={x} cy={y} r={30} color={c} o={0.8} />
                    <circle cx={x} cy={y} r={8} fill={c} />
                  </g>
                );
              })
            : null}
          {[0, 1].map((i) => (
            <Win key={i} x={-300 + i * 900} y={500} w={240} h={220} frame="#F7F1E5" light="#FFD38A" />
          ))}
          <Glow cx={-180} cy={610} r={240} color="#FFB347" o={0.4} />
          <Glow cx={720} cy={610} r={240} color="#FFB347" o={0.4} />
          {/* porte + couronne */}
          <rect x={250} y={600} width={180} height={320} rx={12} fill="#1B7F5A" />
          <circle cx={340} cy={680} r={46} fill="none" stroke="#2D6A4F" strokeWidth={22} />
          <path d="M 330 712 l -14 30 M 350 712 l 14 30" stroke="#D62828" strokeWidth={8} />
          <circle cx={340} cy={712} r={10} fill="#D62828" />
        </Svg>
      </Layer>
      <Layer>
        <Svg>
          <rect x={-1500} y={900} width={5200} height={600} fill="#EEF3FF" />
          <path d="M -1500 900 Q -800 870 0 905 Q 800 880 1600 905 Q 2400 880 3700 905 L 3700 940 L -1500 940 Z" fill="#FFFFFF" />
          {/* bonhomme de neige */}
          <g transform="translate(1060 0)">
            <circle cx={0} cy={880} r={70} fill="#FFFFFF" />
            <circle cx={0} cy={780} r={52} fill="#FFFFFF" />
            <circle cx={0} cy={705} r={38} fill="#FFFFFF" />
            <circle cx={-12} cy={698} r={5} fill="#1B1530" />
            <circle cx={12} cy={698} r={5} fill="#1B1530" />
            <path d="M 0 708 L 30 714 L 0 718 Z" fill="#FF8A3D" />
            <path d="M -40 740 Q 0 760 40 740" stroke="#D62828" strokeWidth={14} fill="none" />
          </g>
          {/* banc enneigé + réverbère */}
          <g transform="translate(2050 0)">
            <rect x={-170} y={820} width={340} height={22} rx={8} fill="#6B4226" />
            <rect x={-170} y={790} width={340} height={16} rx={8} fill="#FFFFFF" />
            <rect x={-160} y={850} width={340} height={22} rx={8} fill="#5A3720" />
            <rect x={-150} y={860} width={16} height={70} fill="#2B2440" />
            <rect x={134} y={860} width={16} height={70} fill="#2B2440" />
          </g>
          <g transform="translate(2420 0)">
            <rect x={-8} y={500} width={16} height={430} fill="#2B2440" />
            <rect x={-34} y={470} width={68} height={50} rx={10} fill="#FFD38A" />
            <Glow cx={0} cy={500} r={300} color="#FFD38A" o={0.45} />
          </g>
          <FloorShade y={905} c="#5B6C9A" h={40} />
        </Svg>
      </Layer>
      <Layer depth={1.1}>
        <Svg>
          <SnowFall n={110} seed="ext" />
        </Svg>
      </Layer>
    </>
  );
};
