import {useAbsFrame} from '../timeline';
import React from 'react';
import {Glow} from './scenery';
import {useUid} from './stage';
import {C, F, darken, lighten} from '../theme';

/*
 * Accessoires : fragments SVG dessinés autour de leur point de prise (0,0),
 * utilisables dans la main d'un personnage (holdR / holdL) ou posés dans
 * la scène avec <Prop>.
 */

export const Prop: React.FC<{x: number; y: number; s?: number; r?: number; o?: number; children: React.ReactNode}> = ({x, y, s = 1, r = 0, o = 1, children}) => (
  <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}}>
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{children}</g>
  </svg>
);

/* ---------- La puff (vapoteuse jetable, fluo, parfum fraise) ---------- */
export const Puff: React.FC<{glow?: number; s?: number}> = ({glow = 1, s = 1}) => {
  const f = useAbsFrame();
  const id = useUid('pf');
  const pulse = 0.75 + 0.25 * Math.sin(f * 0.25);
  return (
    <g transform={`scale(${s})`}>
      <defs>
        <linearGradient id={id} x1={0} y1={0} x2={1} y2={1}>
          <stop offset={0} stopColor="#FF4FB3" />
          <stop offset={0.5} stopColor="#B24DFF" />
          <stop offset={1} stopColor="#2FD8FF" />
        </linearGradient>
      </defs>
      {glow > 0 ? <Glow cx={0} cy={-40} r={110} color="#FF4FB3" o={0.55 * glow * pulse} /> : null}
      <rect x={-17} y={-112} width={34} height={124} rx={15} fill={`url(#${id})`} />
      <rect x={-11} y={-138} width={22} height={30} rx={8} fill="#1B1530" />
      <rect x={-12} y={-80} width={24} height={30} rx={6} fill="#FFFFFF" opacity={0.85} />
      {/* fraise */}
      <path d="M 0 -52 C -10 -60 -10 -74 0 -76 C 10 -74 10 -60 0 -52 Z" fill="#FF3B5C" />
      <path d="M -4 -76 L 0 -80 L 4 -76 Z" fill="#3DDC97" />
      <circle cx={0} cy={2} r={4} fill="#7FFFD4" opacity={pulse} />
      <rect x={-12} y={-104} width={4} height={80} rx={2} fill="#FFFFFF" opacity={0.35} />
    </g>
  );
};

/* ---------- Canette de « Volt » (boisson énergisante fictive) ---------- */
export const VoltCan: React.FC<{open?: boolean; s?: number; label?: boolean; glow?: number}> = ({open, s = 1, label = true, glow = 0}) => {
  const id = useUid('vc');
  return (
    <g transform={`scale(${s})`}>
      <defs>
        <linearGradient id={id} x1={0} y1={0} x2={1} y2={0}>
          <stop offset={0} stopColor="#0E0E0E" />
          <stop offset={0.35} stopColor="#3A3A3A" />
          <stop offset={1} stopColor="#0E0E0E" />
        </linearGradient>
      </defs>
      {glow > 0 ? <Glow cx={0} cy={-60} r={140} color={C.volt} o={0.5 * glow} /> : null}
      <rect x={-34} y={-128} width={68} height={128} rx={10} fill={`url(#${id})`} />
      <rect x={-31} y={-136} width={62} height={12} rx={6} fill="#B8B8B8" />
      <rect x={-34} y={-10} width={68} height={10} rx={5} fill="#8A8A8A" />
      {open ? <ellipse cx={4} cy={-136} rx={12} ry={4} fill="#333" /> : <rect x={-6} y={-140} width={20} height={6} rx={3} fill="#D9D9D9" />}
      <path d="M 4 -108 L -16 -64 L 0 -64 L -10 -24 L 20 -76 L 4 -76 Z" fill={C.volt} />
      {label ? (
        <text x={0} y={-36} textAnchor="middle" fontFamily={F.title} fontSize={20} fill="#FFFFFF" letterSpacing={1}>
          VOLT
        </text>
      ) : null}
      <rect x={-26} y={-118} width={6} height={100} rx={3} fill="#FFFFFF" opacity={0.18} />
    </g>
  );
};

/* ---------- Téléphone (écran personnalisable) ---------- */
export const PhoneShape: React.FC<{w?: number; h?: number; glow?: number; children?: React.ReactNode; screen?: string}> = ({w = 70, h = 130, glow = 0.6, children, screen = '#5CE1FF'}) => {
  const id = useUid('ph');
  return (
    <g>
      {glow > 0 ? <Glow cx={0} cy={-h / 2} r={h * 1.4} color={screen} o={0.35 * glow} /> : null}
      <rect x={-w / 2} y={-h} width={w} height={h} rx={12} fill="#1B1530" />
      <defs>
        <clipPath id={id}>
          <rect x={-w / 2 + 5} y={-h + 6} width={w - 10} height={h - 12} rx={8} />
        </clipPath>
      </defs>
      <rect x={-w / 2 + 5} y={-h + 6} width={w - 10} height={h - 12} rx={8} fill={screen} />
      <g clipPath={`url(#${id})`}>{children}</g>
    </g>
  );
};

/* ---------- Manette ---------- */
export const Controller: React.FC = () => (
  <g>
    <path d="M -70 -10 Q -80 -50 -40 -50 L 40 -50 Q 80 -50 70 -10 L 60 30 Q 52 52 30 36 L 14 20 L -14 20 L -30 36 Q -52 52 -60 30 Z" fill="#22223B" />
    <circle cx={-36} cy={-22} r={12} fill="#3A3355" />
    <circle cx={36} cy={-30} r={6} fill="#FF2BD6" />
    <circle cx={48} cy={-18} r={6} fill="#20F0FF" />
    <circle cx={24} cy={-18} r={6} fill="#FFD166" />
    <circle cx={36} cy={-6} r={6} fill="#7CFC00" />
  </g>
);

/* ---------- Verres et bouteilles ---------- */
export const Coupe: React.FC<{fill?: string; level?: number; bubbles?: boolean}> = ({fill = '#F6D365', level = 0.8, bubbles = true}) => {
  const f = useAbsFrame();
  const id = useUid('cp');
  const lv = Math.max(0, Math.min(1, level));
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d="M -40 -110 L 40 -110 Q 36 -62 0 -56 Q -36 -62 -40 -110 Z" />
        </clipPath>
      </defs>
      <path d="M -40 -110 L 40 -110 Q 36 -62 0 -56 Q -36 -62 -40 -110 Z" fill="#FFFFFF" opacity={0.35} stroke="#FFFFFF" strokeWidth={3} />
      <g clipPath={`url(#${id})`}>
        <rect x={-42} y={-56 - 54 * lv} width={84} height={60} fill={fill} />
        {bubbles
          ? [0, 1, 2, 3].map((i) => <circle key={i} cx={-20 + i * 13} cy={-60 - ((f * 1.5 + i * 13) % (54 * lv + 1))} r={2.5} fill="#FFFFFF" opacity={0.8} />)
          : null}
      </g>
      <rect x={-3} y={-58} width={6} height={52} fill="#FFFFFF" opacity={0.7} />
      <ellipse cx={0} cy={-4} rx={24} ry={5} fill="#FFFFFF" opacity={0.7} />
    </g>
  );
};

export const Tumbler: React.FC<{fill?: string; level?: number}> = ({fill = '#FFB703', level = 0.75}) => (
  <g>
    <path d="M -28 -86 L 28 -86 L 22 0 L -22 0 Z" fill="#FFFFFF" opacity={0.35} stroke="#FFFFFF" strokeWidth={3} />
    <path d={`M ${-28 + 6 * (1 - level)} ${-86 * level} L ${28 - 6 * (1 - level)} ${-86 * level} L 22 0 L -22 0 Z`} fill={fill} opacity={0.9} />
  </g>
);

export const ChampagneBottle: React.FC = () => (
  <g>
    <path d="M -26 0 L -26 -140 Q -26 -172 -9 -188 L -9 -238 L 9 -238 L 9 -188 Q 26 -172 26 -140 L 26 0 Z" fill="#1F4D2C" />
    <rect x={-11} y={-250} width={22} height={22} rx={4} fill="#FFD166" />
    <rect x={-24} y={-118} width={48} height={54} rx={6} fill="#F2E8CF" />
    <rect x={-20} y={-100} width={40} height={6} rx={3} fill="#C1121F" />
    <rect x={-18} y={-150} width={6} height={130} rx={3} fill="#FFFFFF" opacity={0.2} />
  </g>
);

export const JuiceBottle: React.FC = () => (
  <g>
    <path d="M -26 0 L -26 -130 Q -26 -160 -9 -176 L -9 -222 L 9 -222 L 9 -176 Q 26 -160 26 -130 L 26 0 Z" fill="#E9C46A" opacity={0.95} />
    <rect x={-11} y={-234} width={22} height={20} rx={4} fill="#2A9D8F" />
    <rect x={-24} y={-112} width={48} height={60} rx={8} fill="#FFFFFF" />
    <circle cx={0} cy={-82} r={16} fill="#8AC926" />
    <path d="M 0 -98 Q 6 -108 12 -104" stroke="#6B4226" strokeWidth={4} fill="none" />
    <rect x={-18} y={-150} width={6} height={130} rx={3} fill="#FFFFFF" opacity={0.3} />
  </g>
);

export const Mocktail: React.FC<{progress?: number}> = ({progress = 1}) => {
  const id = useUid('mk');
  const p = progress;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#FFB703" />
          <stop offset={0.55} stopColor="#FB8500" />
          <stop offset={1} stopColor="#D00000" />
        </linearGradient>
        <clipPath id={id + 'c'}>
          <path d="M -46 -150 L 46 -150 L 34 0 L -34 0 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect x={-50} y={-150 * Math.min(1, p) + 4} width={100} height={160} fill={`url(#${id})`} />
        {p > 0.6
          ? [
              [-18, -110],
              [14, -90],
              [-6, -60],
            ].map(([x, y], i) => <rect key={i} x={x - 14} y={y - 14} width={28} height={28} rx={6} fill="#FFFFFF" opacity={0.55} transform={`rotate(${15 + i * 20} ${x} ${y})`} />)
          : null}
      </g>
      <path d="M -46 -150 L 46 -150 L 34 0 L -34 0 Z" fill="#FFFFFF" opacity={0.25} stroke="#FFFFFF" strokeWidth={4} />
      {p > 0.85 ? (
        <>
          <rect x={14} y={-210} width={8} height={120} rx={4} fill="#EF476F" transform="rotate(14 18 -150)" />
          <circle cx={-40} cy={-150} r={26} fill="#FFB703" />
          <circle cx={-40} cy={-150} r={18} fill="#FFD166" />
          <path d="M -30 -200 L 20 -176 L -60 -176 Z" fill="#06D6A0" transform="rotate(-10 -20 -185)" />
          <rect x={-22} y={-182} width={4} height={40} fill="#6B4226" transform="rotate(-10 -20 -185)" />
        </>
      ) : null}
    </g>
  );
};

/* ---------- Ballon de basket ---------- */
export const Basketball: React.FC<{r?: number; rot?: number; ribbon?: boolean}> = ({r = 46, rot = 0, ribbon}) => (
  <g transform={`rotate(${rot})`}>
    <circle r={r} fill="#F37A2A" />
    <circle r={r} fill="none" stroke="#7A3B12" strokeWidth={r * 0.06} />
    <path d={`M ${-r} 0 L ${r} 0 M 0 ${-r} L 0 ${r} M ${-r * 0.62} ${-r * 0.78} Q ${-r * 0.1} 0 ${-r * 0.62} ${r * 0.78} M ${r * 0.62} ${-r * 0.78} Q ${r * 0.1} 0 ${r * 0.62} ${r * 0.78}`} stroke="#7A3B12" strokeWidth={r * 0.06} fill="none" />
    <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.25} ry={r * 0.15} fill="#FFFFFF" opacity={0.25} transform={`rotate(-30 ${-r * 0.35} ${-r * 0.4})`} />
    {ribbon ? (
      <g>
        <rect x={-r} y={-6} width={r * 2} height={12} fill="#D62828" />
        <path d={`M 0 ${-r} L -30 ${-r - 26} L -30 ${-r + 8} Z M 0 ${-r} L 30 ${-r - 26} L 30 ${-r + 8} Z`} fill="#D62828" />
      </g>
    ) : null}
  </g>
);

/* ---------- Livre / manuel ---------- */
export const Book: React.FC<{c?: string; title?: string; open?: boolean}> = ({c = '#118AB2', title = 'MATHS', open}) =>
  open ? (
    <g>
      <path d="M 0 -10 Q -60 -30 -120 -14 L -120 80 Q -60 64 0 84 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={3} />
      <path d="M 0 -10 Q 60 -30 120 -14 L 120 80 Q 60 64 0 84 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth={3} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={-104} y={4 + i * 14} width={86} height={4} rx={2} fill="#94A3B8" />
          <rect x={18} y={4 + i * 14} width={86} height={4} rx={2} fill="#94A3B8" />
        </g>
      ))}
    </g>
  ) : (
    <g>
      <rect x={-80} y={-110} width={160} height={110} rx={8} fill={c} />
      <rect x={-80} y={-110} width={18} height={110} fill={darken(c, 0.2)} />
      <text x={10} y={-48} textAnchor="middle" fontFamily={F.round} fontWeight={700} fontSize={26} fill="#FFFFFF">
        {title}
      </text>
    </g>
  );

/* ---------- Copie de contrôle ---------- */
export const TestSheet: React.FC<{mark?: string; comment?: string}> = ({mark, comment}) => (
  <g>
    <rect x={-150} y={-200} width={300} height={400} rx={10} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={4} />
    {new Array(12).fill(0).map((_, i) => (
      <rect key={i} x={-120} y={-130 + i * 26} width={240} height={3} fill="#BFDBFE" />
    ))}
    <rect x={-150} y={-200} width={40} height={400} fill="none" stroke="#FCA5A5" strokeWidth={3} />
    <text x={-100} y={-152} fontFamily={F.hand} fontSize={31} fill="#1E3A8A">
      Contrôle : fractions
    </text>
    {[0, 1, 2].map((i) => (
      <text key={i} x={-110} y={-90 + i * 70} fontFamily={F.hand} fontSize={34} fill="#1E293B">
        {['1)  1/2 + 1/4 = 3/4', '2)  2/8 = 1/4', '3)  3/6 = 1/2'][i]}
      </text>
    ))}
    {mark ? (
      <text x={70} y={-150} fontFamily={F.hand} fontSize={52} fill="#DC2626" transform="rotate(-8 70 -150)">
        {mark}
      </text>
    ) : null}
    {comment ? (
      <text x={0} y={comment.includes('\n') ? 136 : 170} textAnchor="middle" fontFamily={F.hand} fontSize={32} fill="#DC2626" transform="rotate(-3 0 160)">
        {comment.split('\n').map((line, i) => (
          <tspan key={i} x={0} dy={i === 0 ? 0 : 38}>
            {line}
          </tspan>
        ))}
      </text>
    ) : null}
  </g>
);

/* ---------- Pizza des fractions ---------- */
export const Pizza: React.FC<{r?: number; parts?: number; taken?: number; highlight?: number}> = ({r = 120, parts = 4, taken = 0, highlight = 0}) => {
  const slices: React.ReactNode[] = [];
  for (let i = 0; i < parts; i++) {
    const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / parts;
    const a1 = a0 + (2 * Math.PI) / parts;
    const gone = i < taken;
    const hi = i < highlight;
    const x0 = Math.cos(a0) * r;
    const y0 = Math.sin(a0) * r;
    const x1 = Math.cos(a1) * r;
    const y1 = Math.sin(a1) * r;
    const mid = (a0 + a1) / 2;
    const off = gone ? 40 : 0;
    slices.push(
      <g key={i} transform={`translate(${Math.cos(mid) * off} ${Math.sin(mid) * off})`} opacity={gone ? 0.25 : 1}>
        <path d={`M 0 0 L ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1} Z`} fill={hi ? '#FFD166' : '#F4A261'} stroke="#C2410C" strokeWidth={4} />
        <path d={`M 0 0 L ${x0 * 0.86} ${y0 * 0.86} A ${r * 0.86} ${r * 0.86} 0 0 1 ${x1 * 0.86} ${y1 * 0.86} Z`} fill={hi ? '#FFE8A3' : '#FFD07A'} />
        {[0.45, 0.65].map((k, j) => (
          <circle key={j} cx={Math.cos(mid + (j ? 0.25 : -0.2)) * r * k} cy={Math.sin(mid + (j ? 0.25 : -0.2)) * r * k} r={r * 0.09} fill="#D62828" />
        ))}
      </g>,
    );
  }
  return <g>{slices}</g>;
};

/* ---------- Horloges ---------- */
export const WallClock: React.FC<{h: number; m: number; r?: number}> = ({h, m, r = 90}) => (
  <g>
    <circle r={r} fill="#FFFFFF" stroke="#3A3355" strokeWidth={r * 0.11} />
    {new Array(12).fill(0).map((_, i) => (
      <rect key={i} x={-r * 0.035} y={-r * 0.84} width={r * 0.07} height={r * 0.16} fill="#3A3355" transform={`rotate(${i * 30})`} />
    ))}
    <rect x={-r * 0.055} y={-r * 0.5} width={r * 0.11} height={r * 0.56} rx={r * 0.05} fill="#3A3355" transform={`rotate(${((h % 12) + m / 60) * 30})`} />
    <rect x={-r * 0.035} y={-r * 0.74} width={r * 0.07} height={r * 0.8} rx={r * 0.03} fill="#3A3355" transform={`rotate(${m * 6})`} />
    <circle r={r * 0.09} fill="#EF476F" />
  </g>
);

export const DigitalClock: React.FC<{text: string; c?: string; w?: number}> = ({text, c = '#FF4D4D', w = 300}) => (
  <g>
    <rect x={-w / 2} y={-80} width={w} height={130} rx={22} fill="#1B1530" />
    <rect x={-w / 2 + 10} y={-70} width={w - 20} height={110} rx={16} fill="#0B0820" />
    <Glow cx={0} cy={-15} r={w * 0.6} color={c} o={0.25} />
    <text x={0} y={18} textAnchor="middle" fontFamily={F.body} fontWeight={900} fontSize={88} fill={c} letterSpacing={4}>
      {text}
    </text>
  </g>
);

/* ---------- Loupe ---------- */
export const Magnifier: React.FC<{r?: number; color?: string}> = ({r = 90, color = '#16B3A3'}) => (
  <g>
    <rect x={r * 0.62} y={r * 0.62} width={r * 0.3} height={r * 0.95} rx={r * 0.12} fill={darken(color, 0.25)} transform={`rotate(-45 ${r * 0.77} ${r * 0.77})`} />
    <circle r={r} fill="#FFFFFF" fillOpacity={0.15} stroke={color} strokeWidth={r * 0.16} />
    <path d={`M ${-r * 0.55} ${-r * 0.25} Q ${-r * 0.5} ${-r * 0.6} ${-r * 0.15} ${-r * 0.62}`} stroke="#FFFFFF" strokeWidth={r * 0.08} fill="none" strokeLinecap="round" opacity={0.8} />
  </g>
);

/* ---------- Cerveau (avec option chantier / sommeil) ---------- */
export const Brain: React.FC<{c?: string; mode?: 'normal' | 'works' | 'sleep'; s?: number}> = ({c = '#FF9EBB', mode = 'normal', s = 1}) => {
  const f = useAbsFrame();
  const sh = darken(c, 0.15);
  return (
    <g transform={`scale(${s})`}>
      <path d="M -150 20 C -190 -40 -150 -120 -80 -120 C -60 -170 20 -170 40 -130 C 100 -160 170 -110 150 -50 C 200 -10 170 70 110 70 C 80 110 0 110 -20 80 C -70 110 -150 90 -150 20 Z" fill={c} />
      <path d="M -100 -40 Q -60 -80 -20 -40 Q 20 0 60 -40 M -110 30 Q -60 0 -20 40 M 20 40 Q 60 0 110 20 M 0 -120 Q -10 -70 10 -20" stroke={sh} strokeWidth={10} fill="none" strokeLinecap="round" />
      <rect x={-20} y={80} width={40} height={60} rx={14} fill={sh} />
      {mode === 'works' ? (
        <g>
          <path d="M -60 -150 Q 0 -230 60 -150 Z" fill="#FFD166" />
          <rect x={-70} y={-156} width={140} height={16} rx={8} fill="#F4A261" />
          <g transform="translate(150 70)">
            <path d="M -30 60 L 0 -10 L 30 60 Z" fill="#FB8500" />
            <rect x={-22} y={18} width={44} height={10} fill="#FFFFFF" />
            <rect x={-36} y={56} width={72} height={10} rx={4} fill="#3A3355" />
          </g>
          <g transform="translate(-170 80)">
            <rect x={-60} y={-20} width={120} height={40} rx={6} fill="#FFD166" />
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M ${-50 + i * 40} 20 L ${-30 + i * 40} -20 L ${-14 + i * 40} -20 L ${-34 + i * 40} 20 Z`} fill="#1B1530" />
            ))}
          </g>
        </g>
      ) : null}
      {mode === 'sleep' ? (
        <g>
          <path d="M -60 -150 Q 30 -210 100 -140 Q 40 -150 -60 -150 Z" fill="#5B6CFF" />
          <circle cx={100} cy={-140} r={14} fill="#FFFFFF" />
          {[0, 1, 2].map((i) => (
            <text key={i} x={140 + i * 36} y={-150 - i * 40 - ((f * 0.6) % 20)} fontFamily={F.title} fontSize={40 + i * 10} fill="#FFFFFF" opacity={0.8}>
              z
            </text>
          ))}
        </g>
      ) : null}
    </g>
  );
};

/* ---------- Cœur (battements) ---------- */
export const HeartIcon: React.FC<{s?: number; c?: string; bpm?: number; beat?: boolean}> = ({s = 1, c = '#EF476F', bpm = 80, beat = true}) => {
  const f = useAbsFrame();
  const period = (60 / bpm) * 30;
  const ph = (f % period) / period;
  const k = beat ? 1 + (ph < 0.12 ? Math.sin((ph / 0.12) * Math.PI) * 0.14 : ph > 0.2 && ph < 0.3 ? Math.sin(((ph - 0.2) / 0.1) * Math.PI) * 0.08 : 0) : 1;
  return (
    <g transform={`scale(${s * k})`}>
      <path d="M 0 60 C -110 -10 -60 -90 0 -40 C 60 -90 110 -10 0 60 Z" fill={c} />
      <ellipse cx={-34} cy={-30} rx={16} ry={10} fill="#FFFFFF" opacity={0.4} transform="rotate(-30 -34 -30)" />
    </g>
  );
};

/* ---------- Bouteille de cidre (souvenir sépia) ---------- */
export const CiderBottle: React.FC = () => (
  <g>
    <path d="M -24 0 L -24 -110 Q -24 -140 -8 -154 L -8 -196 L 8 -196 L 8 -154 Q 24 -140 24 -110 L 24 0 Z" fill="#B5651D" />
    <rect x={-20} y={-90} width={40} height={50} rx={6} fill="#F2E8CF" />
    <circle cx={0} cy={-66} r={12} fill="#C1121F" />
  </g>
);

/* ---------- Marrons chauds ---------- */
export const Chestnuts: React.FC = () => {
  const f = useAbsFrame();
  return (
    <g>
      <path d="M -110 0 Q 0 60 110 0 L 90 -40 L -90 -40 Z" fill="#E9C46A" />
      {[
        [-60, -50],
        [-10, -60],
        [40, -52],
        [-35, -78],
        [15, -84],
      ].map(([x, y], i) => (
        <g key={i}>
          <path d={`M ${x - 22} ${y + 6} Q ${x} ${y - 30} ${x + 22} ${y + 6} Q ${x} ${y + 22} ${x - 22} ${y + 6} Z`} fill="#7A3E1D" />
          <path d={`M ${x - 10} ${y + 6} Q ${x} ${y + 14} ${x + 10} ${y + 6}`} stroke="#E9C46A" strokeWidth={4} fill="none" />
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <path key={'s' + i} d={`M ${-40 + i * 40} -110 Q ${-50 + i * 40 + Math.sin(f * 0.1 + i) * 10} -150 ${-40 + i * 40} -190`} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.5} />
      ))}
    </g>
  );
};

/* ---------- Petites icônes génériques ---------- */
export const Strawberry: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M 0 40 C -40 20 -40 -24 0 -26 C 40 -24 40 20 0 40 Z" fill="#FF3B5C" />
    <path d="M -18 -26 L 0 -40 L 18 -26 L 6 -20 L 0 -30 L -6 -20 Z" fill="#3DDC97" />
    {[
      [-14, -6],
      [10, -8],
      [-4, 10],
      [14, 14],
      [-16, 18],
    ].map(([x, y], i) => (
      <ellipse key={i} cx={x} cy={y} rx={2.5} ry={4} fill="#FFE27A" />
    ))}
  </g>
);

export const Candy: React.FC<{s?: number; c?: string}> = ({s = 1, c = '#B24DFF'}) => (
  <g transform={`scale(${s})`}>
    <path d="M -30 0 L -54 -20 L -54 20 Z M 30 0 L 54 -20 L 54 20 Z" fill={lighten(c, 0.2)} />
    <circle r={30} fill={c} />
    <path d="M -20 -20 Q 0 0 20 20" stroke="#FFFFFF" strokeWidth={6} opacity={0.6} />
  </g>
);

export const Calendar: React.FC<{day: string; month?: string; mark?: string; c?: string}> = ({day, month = '', mark, c = '#EF476F'}) => (
  <g>
    <rect x={-110} y={-120} width={220} height={240} rx={18} fill="#FFFFFF" />
    <rect x={-110} y={-120} width={220} height={70} rx={18} fill={c} />
    <rect x={-110} y={-70} width={220} height={20} fill={c} />
    <text x={0} y={-72} textAnchor="middle" fontFamily={F.round} fontWeight={700} fontSize={34} fill="#FFFFFF">
      {month}
    </text>
    <text x={0} y={60} textAnchor="middle" fontFamily={F.title} fontSize={96} fill="#1B1530">
      {day}
    </text>
    {mark ? (
      <text x={0} y={104} textAnchor="middle" fontFamily={F.hand} fontSize={34} fill={c}>
        {mark}
      </text>
    ) : null}
  </g>
);

export const Backpack: React.FC<{c?: string; open?: boolean}> = ({c = '#118AB2', open}) => (
  <g>
    <path d="M -80 -170 Q -80 -220 0 -220 Q 80 -220 80 -170 L 90 0 L -90 0 Z" fill={c} />
    <rect x={-60} y={-110} width={120} height={80} rx={18} fill={darken(c, 0.15)} />
    <path d="M -30 -220 Q 0 -260 30 -220" stroke={darken(c, 0.3)} strokeWidth={10} fill="none" />
    {open ? <path d="M -80 -180 Q 0 -150 80 -180 L 70 -200 Q 0 -170 -70 -200 Z" fill="#0B0820" /> : null}
  </g>
);
