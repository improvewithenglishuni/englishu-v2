import '@fontsource/playpen-sans-hebrew/400.css';
import '@fontsource/playpen-sans-hebrew/700.css';
import '@fontsource/permanent-marker/400.css';
import '@fontsource/rubik/700.css';
import '@fontsource/rubik/800.css';
import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Easing,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

/* Mock-up v20 (Sharon, Nov 29): nothing reaches Instagram's right-hand button area (x > 950): slider ends at 875,
   plot right edge 721 with full-size labels at tip + 40, answer text 96 px. Crossover marked at 2013, the first year
   whose annual price index is above the wage index (2012: 201.6 vs 201.8).
   Mock-up v19 (Sharon, Nov 29): "vs." in the title not bold; tip labels back to their full size (chart stays shifted).
   Mock-up v18 (Sharon, Nov 29): the whole chart shifted 20 px to the right; tip labels a
   little smaller and closer to the bar so they end inside the right safe zone (x <= 950).
   Mock-up v17 (Sharon, Nov 29): the 14.3-years page sits lower (top at y 1130) so more of the chart shows above it.
   Mock-up v16 (Sharon, Nov 29): title lower and centred on the frame; no sound effects (only the brand end card's
   own sound); the slapped-on price tag leaves sooner and faster.
   Mock-up v15 (Sharon, Nov 29): title "Apartment Prices / vs. Salaries in Israel" (no sub-line); פער in black; no sound
   on the answer page; the answer page much thicker so it covers the bottom of the chart.
   Mock-up v14 (Sharon, Nov 29): DISPARITY highlighted shortly after it appears; title back to ink, wrapped in two
   lines, no underline; no dashed gridlines; much fainter notebook grid; text centred on both torn strips.
   Mock-up v13 (Sharon, Nov 29): y caption left of the axis above the values; no ink burst at the crossover;
   white crossover banner with black text; two-tone title; no thump on DISPARITY or the break-away; no share note;
   the answer in a big centred banner; the Hebrew gloss of DISPARITY in the last 2.7 s of the chart.
   Mock-up v12 (Sharon, Nov 29): crimson bar filled and striped like the green one (both stripes slide); a clear
   effect when apartment prices overtake salaries (2012); x-axis year labels and a y-axis caption.
   Mock-up v11 (Sharon, Nov 28): the hook's verified answer (14.3 years of salary, CBS 2025) appears when the chart
   reaches 2025; DISPARITY label back to its v9 colours; the crimson bar is hatched and dashed like the green one.
   Mock-up v10 (Sharon, Nov 28): thicker strip with the outro's tear-on animation; green while salaries lead,
   crimson once prices lead (bold value, gap bar, DISPARITY); smooth speed change at 2007-08; no push-in.
   Mock-up v9 (Sharon, Nov 28): new hook question on the outro's torn paper strip, tag hangs from a balcony and
   slaps onto the page across the cut, then leaves; 1995-2007 in 4 s; DISPARITY only when the gap is large (thump);
   bar looks different when salaries lead; y value of the last threshold passed in bold; push-in + shake on the
   break-away; tag-a-friend note in the last 2 s.
   Based on mock-up v8 (Sharon, Nov 28): the v6 chart, unchanged, with the v7 first frame (big Hebrew hook on a paper strip,
   red price tag slamming in with the 2025 average price counting up), plus a third palm and no Hebrew under the price.
   v6 notes follow. Mock-up v6 (Sharon, Nov 28, fourth round): EXORBITANT on the tag in a permanent-marker font, one whole line under
   PRICE, and the chart starts in 1995 (CBS wage series linked across its four pieces).
   Based on v5 (Sharon, Nov 28, third round): no coral band, the hook question on a floating cloud; a real hanging
   price tag (red, eyelet, string loop, "PRICE" header, EXORBITANT in the white box) tied to a balcony.
   Based on v4 (Sharon, Nov 28, second round):
   - first frame: a painted, textured Tel Aviv street (after her three reference images) with a bold yellow price tag
     on a string coming in from the side, "EXORBITANT"; the hook question in a top band
   - no text under the chart
   - the year counter starts running right after the cut
   - DISCREPANCY appears within 4 s of the cut, as a label riding the gap bar
   - brand end card (public/brand/englishu-end-card.mp4) */

export const END_CARD_FRAMES = 126;
export const V20 = {
  cut: 96, // hard cut from the painted street to the chart; the counter starts here
  fastTo: 96 + 120, // 1995 -> 2007.5 in 4 s
  drawTo: 756, // 2007.5 -> 2025, about 1 s per year
  tagOff: 96 + 40, // the slapped-on tag leaves the page (sooner)
  share: 816, // tag-a-friend note, last 2 s before the end card
  end: 876, // story 29.2 s
};
export const TOTAL_V20 = V20.end + END_CARD_FRAMES; // 30.4 s

const C = {
  paper: '#F7F6F0',
  grid: '#F0F1F3',
  ink: '#3E414C',
  soft: '#8B8F99',
  blue: '#1F3A8A',
  red: '#C8322B',
  hi: '#FDF551',
  green: '#2E8B57',
  crimson: '#D7153A',
  tag: '#FBE45B',
  band: '#E0615E',
};
const FONT = "'Playpen Sans Hebrew', sans-serif";
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/* CBS data, annual averages, 1995 = 100 (tools/sources/data/apartment_chart_1995-2025.csv).
   Prices: Dwellings Price Index (continuous). Wages: average wage per employee job, four CBS pieces linked
   (1995-2001 / 2002-2004 / 2004-2011 / 2011-2025). */
const Y0 = 1995;
const YEARS = Array.from({length: 31}, (_, i) => 1995 + i);
const PRICE = [100.0, 116.0, 126.6, 131.4, 136.9, 130.3, 125.7, 132.4, 124.9, 123.9, 124.2, 124.8, 122.8, 132.1, 150.2, 176.7, 195.2, 201.6, 219.9, 233.8, 247.5, 266.0, 276.4, 274.1, 279.2, 287.8, 312.1, 366.0, 378.5, 396.7, 405.4];
const WAGE = [100.0, 113.1, 126.3, 135.9, 146.7, 157.6, 164.1, 163.0, 159.2, 162.5, 166.3, 172.0, 175.8, 182.5, 183.7, 190.0, 197.3, 201.8, 206.8, 210.1, 214.7, 219.6, 226.2, 234.1, 240.8, 256.6, 262.8, 270.3, 287.2, 303.6, 312.3];
const N = YEARS.length - 1;
const Y1 = Y0 + N;

/** chart year at a frame: fast through 1995-2007, then about 1 s per year. The speed eases from fast to slow over
    about 1.3 s (no sudden stall), integrated frame by frame and scaled to land exactly on 2025 at drawTo. */
const YEAR_TABLE = (() => {
  const vFast = 3.2;
  const vSlow = 1;
  const v = (f: number) => {
    const u = Math.min(1, Math.max(0, (f - (V20.fastTo - 20)) / 40));
    const sm = u * u * (3 - 2 * u);
    return vFast + (vSlow - vFast) * sm;
  };
  const acc: number[] = [0];
  for (let f = V20.cut + 1; f <= V20.drawTo; f++) acc.push(acc[acc.length - 1] + v(f));
  const total = acc[acc.length - 1];
  return acc.map((a) => Y0 + (a / total) * (Y1 - Y0));
})();
const yearAt = (f: number) => {
  if (f <= V20.cut) return Y0;
  if (f >= V20.drawTo) return Y1;
  const i = Math.floor(f - V20.cut);
  const u = f - V20.cut - i;
  return YEAR_TABLE[i] + (YEAR_TABLE[i + 1] - YEAR_TABLE[i]) * u;
};
const firstFrame = (cond: (t: number) => boolean) => {
  for (let f = V20.cut; f <= V20.drawTo; f++) if (cond(yearAt(f))) return f;
  return V20.drawTo;
};
const pAt = (t: number) => {
  const i = Math.min(Math.floor(t - 1995), 29);
  const u = Math.max(0, Math.min(1, t - 1995 - i));
  return [PRICE[i] + (PRICE[i + 1] - PRICE[i]) * u, WAGE[i] + (WAGE[i + 1] - WAGE[i]) * u];
};
/** DISPARITY lands once prices lead salaries by 45 index points or more (2016) */
export const LABEL_AT = firstFrame((t) => t > 2008 && pAt(t)[0] - pAt(t)[1] >= 45);
/** the crossover: the first moment after 2008 when the price index passes the wage index (early 2012) */
/** the crossover: 2013 is the first year whose annual price index is above the wage index (1995 = 100:
    2012 price 201.6 vs wage 201.8; 2013 price 219.9 vs wage 206.8) */
const CROSS_YEAR = (() => {
  for (let i = 13; i < YEARS.length; i++) if (PRICE[i] > WAGE[i]) return YEARS[i];
  return 2013;
})();
export const CROSS_AT = firstFrame((t) => t >= CROSS_YEAR);
/** the break-away: 2021-2022 jump */
export const BREAK_AT = firstFrame((t) => t >= 2021.6);

const PX0 = 210;
const PX1 = 721;
const PY0 = 1400;
const PY1 = 600;
const YMAX = 320; // +320%
const yOf = (v: number) => PY0 - ((v - 100) / YMAX) * (PY0 - PY1);
const valueAt = (arr: number[], t: number) => {
  const i = Math.min(Math.floor(t - Y0), N - 1);
  const u = t - Y0 - i;
  return arr[i] + (arr[i + 1] - arr[i]) * Math.max(0, Math.min(1, u));
};
const smooth = (pts: [number, number][]) => {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
};

/* ---------------- textures ---------------- */
const Grain: React.FC<{opacity?: number; id: string}> = ({opacity = 0.13, id}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity}}>
    <filter id={id}>
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} seed={4} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="1080" height="1920" filter={`url(#${id})`} />
  </svg>
);

const Paper: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: C.paper}}>
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(${C.grid} 1px, transparent 1px), linear-gradient(90deg, ${C.grid} 1px, transparent 1px)`,
        backgroundSize: '54px 54px',
        backgroundPosition: '-1px 26px',
      }}
    />
    <Grain id="g20p" />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 60%, rgba(60,55,40,0.12) 100%)'}} />
    {children}
  </AbsoluteFill>
);

/* ---------------- 1. Painted Tel Aviv street + price tag ---------------- */
/** One white International-Style apartment block with rounded balconies */
const Block: React.FC<{x: number; w: number; top: number; floors: number; tint: string; shade: string; round?: 'left' | 'right'}> = ({
  x,
  w,
  top,
  floors,
  tint,
  shade,
  round = 'right',
}) => {
  const fh = 112;
  const h = floors * fh;
  const r = 70;
  const bodyPath =
    round === 'right'
      ? `M${x} ${top} H${x + w - r} Q${x + w} ${top} ${x + w} ${top + r} V${top + h} H${x} Z`
      : `M${x + r} ${top} H${x + w} V${top + h} H${x} V${top + r} Q${x} ${top} ${x + r} ${top} Z`;
  return (
    <g>
      <path d={bodyPath} fill={tint} />
      {/* shaded side */}
      <rect x={round === 'right' ? x + w * 0.72 : x} y={top + r * 0.6} width={w * 0.28} height={h - r * 0.6} fill={shade} opacity={0.55} />
      {Array.from({length: floors}, (_, i) => {
        const y = top + i * fh;
        return (
          <g key={i}>
            {/* balcony slab with rounded end */}
            <rect x={x - 14} y={y + fh * 0.7} width={w + 28} height={14} rx={7} fill="#FFFFFF" opacity={0.95} />
            <rect x={x - 14} y={y + fh * 0.7 + 14} width={w + 28} height={6} fill={shade} opacity={0.5} />
            {/* windows and shutters */}
            {[0.1, 0.42, 0.72].map((u, k) => (
              <g key={k}>
                <rect x={x + w * u} y={y + fh * 0.18} width={w * 0.17} height={fh * 0.46} fill="#5D6E86" />
                <rect x={x + w * u} y={y + fh * 0.18} width={w * 0.17} height={fh * 0.2} fill="#C98A5A" opacity={k === 1 ? 0.9 : 0} />
                <rect x={x + w * u} y={y + fh * 0.18} width={w * 0.17} height={fh * 0.08} fill="#7F92AB" />
              </g>
            ))}
          </g>
        );
      })}
    </g>
  );
};

const Palm: React.FC<{x: number; base: number; h: number; lean: number; sway: number}> = ({x, base, h, lean, sway}) => {
  const tx = x + lean;
  const ty = base - h;
  const fronds = [-150, -115, -75, -35, 5, 40];
  return (
    <g>
      <path d={`M${x} ${base} Q ${x + lean * 0.3} ${base - h * 0.5} ${tx} ${ty}`} stroke="#8A6A45" strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d={`M${x} ${base} Q ${x + lean * 0.3} ${base - h * 0.5} ${tx} ${ty}`} stroke="#6E5236" strokeWidth={22} strokeDasharray="6 26" fill="none" />
      {fronds.map((a, i) => {
        const ang = ((a + sway) * Math.PI) / 180;
        const L = 170 + (i % 2) * 30;
        const ex = tx + Math.cos(ang) * L;
        const ey = ty + Math.sin(ang) * L * 0.6 + 60;
        const mx = tx + Math.cos(ang) * L * 0.5;
        const my = ty + Math.sin(ang) * L * 0.6 - 30;
        return <path key={i} d={`M${tx} ${ty} Q ${mx} ${my} ${ex} ${ey} Q ${mx + 10} ${my + 34} ${tx} ${ty + 6}`} fill={i % 2 ? '#3F7D3A' : '#2F6A33'} />;
      })}
    </g>
  );
};

/** A real-looking hanging price tag: red card with clipped top corners, a metal eyelet, a white string loop,
    a white "PRICE" header and a white box where the price would be, which says EXORBITANT. */
const HangTag: React.FC<{w: number; scale?: number}> = ({w}) => {
  const h = w * 1.55;
  const cut = w * 0.16;
  const eyeY = w * 0.17;
  const boxTop = h * 0.42;
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <svg width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 16px 18px rgba(0,0,0,0.32))'}}>
        <defs>
          <linearGradient id={`tagred${w}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E3342C" />
            <stop offset="1" stopColor="#C4231D" />
          </linearGradient>
        </defs>
        <path d={`M${cut} 0 H${w - cut} L${w} ${cut} V${h - 10} Q${w} ${h} ${w - 10} ${h} H10 Q0 ${h} 0 ${h - 10} V${cut} Z`} fill={`url(#tagred${w})`} />
        {/* eyelet */}
        <circle cx={w / 2} cy={eyeY} r={w * 0.075} fill="#B5462E" stroke="#8E2E1E" strokeWidth={w * 0.012} />
        <circle cx={w / 2} cy={eyeY} r={w * 0.04} fill="#F3EFE6" />
        {/* white price box */}
        <rect x={w * 0.06} y={boxTop} width={w * 0.88} height={h * 0.5} rx={w * 0.03} fill="#FFFFFF" />
        {/* thin rules around "price" like a sale tag */}
        <path d={`M${w * 0.16} ${h * 0.345} H${w * 0.84}`} stroke="#FFFFFF" strokeWidth={w * 0.012} strokeLinecap="round" />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: h * 0.2, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: w * 0.17, color: '#FFFFFF', letterSpacing: w * 0.006}}>
        PRICE
      </div>
      <div
        style={{
          position: 'absolute',
          left: w * 0.06,
          width: w * 0.88,
          top: boxTop,
          height: h * 0.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: "'Permanent Marker', cursive",
          fontWeight: 400,
          fontSize: w * 0.125,
          letterSpacing: 0,
          color: '#1A1A1A',
          transform: 'rotate(-25deg)',
        }}
      >
        EXORBITANT
      </div>
    </div>
  );
};

/** A painted cloud carrying the hook question */
const CloudText: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, V20.cut], [70, 40]);
  const bob = Math.sin(f / 16) * 6;
  const puffs: [number, number, number][] = [
    [150, 250, 150],
    [300, 170, 170],
    [480, 140, 190],
    [660, 175, 165],
    [800, 250, 140],
    [250, 310, 130],
    [470, 320, 150],
    [680, 310, 130],
  ];
  return (
    <div style={{position: 'absolute', left: x, top: 90 + bob, width: 950, height: 480}}>
      <svg width={950} height={480} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 18px 20px rgba(70,90,130,0.25))'}}>
        <filter id="cloudpaint">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={5} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={10} />
        </filter>
        <g filter="url(#cloudpaint)">
          {puffs.map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy + 20} r={r} fill="#E6ECF6" />
          ))}
          {puffs.map(([cx, cy, r], i) => (
            <circle key={`w${i}`} cx={cx} cy={cy} r={r * 0.96} fill="#FFFFFF" />
          ))}
        </g>
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 70,
          width: 740,
          top: 150,
          direction: 'rtl',
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 58,
          lineHeight: 1.25,
          color: C.ink,
        }}
      >
        חוסכים לדירה ומרגישים
        <br />
        שאתם אף פעם לא מגיעים?
      </div>
    </div>
  );
};

const HEB = "'Rubik', sans-serif";
const MARK = "'Permanent Marker', cursive";
const AVG_PRICE_2025 = 2330800; // CBS Table 2.2, 2025 annual average, NIS
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

/** Red hanging price tag: clipped top corners, eyelet, PRICE header with a whole underline, white box with content */
const PriceTag: React.FC<{w: number; children: React.ReactNode}> = ({w, children}) => {
  const h = w * 1.3;
  const cut = w * 0.16;
  const eyeY = w * 0.15;
  const boxTop = h * 0.4;
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <svg width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 16px 18px rgba(0,0,0,0.32))'}}>
        <defs>
          <linearGradient id={`ptr${Math.round(w)}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E3342C" />
            <stop offset="1" stopColor="#C4231D" />
          </linearGradient>
        </defs>
        <path d={`M${cut} 0 H${w - cut} L${w} ${cut} V${h - 10} Q${w} ${h} ${w - 10} ${h} H10 Q0 ${h} 0 ${h - 10} V${cut} Z`} fill={`url(#ptr${Math.round(w)})`} />
        <circle cx={w / 2} cy={eyeY} r={w * 0.07} fill="#B5462E" stroke="#8E2E1E" strokeWidth={w * 0.012} />
        <circle cx={w / 2} cy={eyeY} r={w * 0.037} fill="#F3EFE6" />
        <rect x={w * 0.06} y={boxTop} width={w * 0.88} height={h * 0.54} rx={w * 0.03} fill="#FFFFFF" />
        <path d={`M${w * 0.18} ${h * 0.335} H${w * 0.82}`} stroke="#FFFFFF" strokeWidth={w * 0.014} strokeLinecap="round" />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: h * 0.19, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: w * 0.15, color: '#FFFFFF', letterSpacing: w * 0.006}}>
        PRICE
      </div>
      <div style={{position: 'absolute', left: w * 0.06, width: w * 0.88, top: boxTop, height: h * 0.54, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        {children}
      </div>
    </div>
  );
};

/** The outro's tear-on: a ragged tear line rips across left to right in 12 frames, the free end lifts, then bobs. */
const rng = (seed: number) => {
  let s0 = seed;
  return () => {
    s0 = (s0 * 16807) % 2147483647;
    return s0 / 2147483647;
  };
};
const tearOn = (f: number, start: number, maxY = 340) => {
  const lin = (a: number, b: number) => Math.min(1, Math.max(0, (f - a) / (b - a)));
  const p = lin(start, start + 12);
  const e = 1 - Math.pow(1 - p, 2);
  const X = -30 + 1140 * e;
  const r = rng(31);
  const pts: [number, number][] = [[-60, -80]];
  for (let y = -80; y <= maxY; y += 9) {
    const j = (r() - 0.5) * 26 + Math.sin(y * 0.09 + f * 0.9) * 6;
    pts.push([X + j, y]);
  }
  pts.push([-60, maxY]);
  const clip = p >= 1 ? 'none' : `polygon(${pts.map((q) => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(',')})`;
  const lift = Math.sin(Math.PI * Math.min(1, Math.max(0, p * 1.05))) * (1 - p);
  const bob = f >= start + 12 ? Math.exp(-(f - start - 12) * 0.5) * Math.sin((f - start - 12) * 1.3) * 1.5 : 0;
  return {p, clip, lift, bob};
};

const StreetScene: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sway = Math.sin(f / 18) * 4;
  // tag slams down onto its string (thump at about frame 12), then swings
  const drop = spring({frame: f, fps, config: {damping: 18, stiffness: 260}});
  const fall = interpolate(drop, [0, 1], [-1600, 0]);
  const swing = 10 * Math.exp(-Math.max(0, f - 10) / 24) * Math.sin(Math.max(0, f - 10) / 4.5) + Math.sin(f / 21) * 1.2;
  // the price counts up fast
  const count = interpolate(f, [10, 52], [0, AVG_PRICE_2025], {...clamp, easing: (x) => 1 - Math.pow(1 - x, 3)});
  const tie = {x: 720, y: 737}; // on the 2nd-floor balcony slab of the right-hand building
  const tagW = 440;
  const swipe = interpolate(f, [16, 26], [0, 1], clamp);
  const tear = tearOn(f, 0);
  const tape = 1 - Math.pow(1 - Math.min(1, Math.max(0, (f - 13) / 3)), 3);
  return (
    <AbsoluteFill style={{background: '#9FB6D9'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="sky7" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8EA7D6" />
            <stop offset="0.6" stopColor="#B9CBE8" />
            <stop offset="1" stopColor="#E9DCC6" />
          </linearGradient>
          <filter id="paint7" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves={3} seed={7} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={9} />
          </filter>
          <filter id="wash7">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.02" numOctaves={3} seed={3} />
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.35 0" />
          </filter>
        </defs>
        <rect width="1080" height="1920" fill="url(#sky7)" />
        <rect width="1080" height="900" filter="url(#wash7)" opacity={0.7} />
        <g filter="url(#paint7)">
          <rect x={-40} y={700} width={260} height={1100} fill="#D9CFC0" />
          <rect x={860} y={640} width={300} height={1160} fill="#D6CBB9" />
          <Block x={40} w={430} top={600} floors={11} tint="#F3EDE2" shade="#C9BBA6" round="right" />
          <Block x={560} w={480} top={540} floors={12} tint="#EFE6D6" shade="#C4B39A" round="left" />
          <rect x={-60} y={1800} width={1200} height={200} fill="#BFA98A" />
          <rect x={-60} y={1800} width={1200} height={22} fill="#E6DCCB" />
          <Palm x={470} base={1840} h={620} lean={-30} sway={sway} />
          <Palm x={1000} base={1850} h={520} lean={25} sway={-sway} />
          <Palm x={60} base={1860} h={480} lean={-20} sway={sway * 0.8} />
          <ellipse cx={140} cy={1810} rx={190} ry={80} fill="#4E8A43" />
          <ellipse cx={780} cy={1820} rx={170} ry={70} fill="#3F7D3A" />
        </g>
      </svg>
      <Grain id="g20s" opacity={0.16} />

      {/* the tag, tied to a balcony railing */}
      <div style={{position: 'absolute', left: tie.x, top: tie.y + fall, width: 0, height: 0, transformOrigin: '0 0', transform: `rotate(${swing}deg)`}}>
        <svg width={120} height={120} style={{position: 'absolute', left: -60, top: -10, overflow: 'visible'}}>
          <circle cx={60} cy={10} r={7} fill="#F4F1E8" stroke="#BDB6A6" strokeWidth={2} />
          <path d="M60 10 C 44 50, 50 80, 60 105" stroke="#F4F1E8" strokeWidth={5} fill="none" style={{filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.45))'}} />
          <path d="M60 10 C 76 50, 70 80, 60 105" stroke="#E3DED2" strokeWidth={5} fill="none" style={{filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.45))'}} />
        </svg>
        <div style={{position: 'absolute', left: -tagW / 2, top: 30, transform: 'rotate(-2deg)'}}>
          <PriceTag w={tagW}>
            <div style={{fontFamily: MARK, fontSize: 64, color: '#1A1A1A', transform: 'rotate(-5deg)', whiteSpace: 'nowrap'}}>₪{fmt(count)}</div>
          </PriceTag>
        </div>
      </div>

      {/* hook question on the outro's torn paper strip, taller, torn on exactly like the outro (frames 0-12),
          the free end lifts and settles, then the tape stretches on */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 214,
          width: 1080,
          height: 270,
          opacity: tear.p > 0 ? 1 : 0,
          clipPath: tear.clip,
          transformOrigin: '0% 50%',
          transform: `translateY(${-14 * tear.lift + tear.bob}px) rotate(${-1.5 - 2.2 * tear.lift + tear.bob * 0.3}deg)`,
        }}
      >
        <Img src={staticFile('brand/torn_strip.png')} style={{position: 'absolute', left: -60, top: -40, width: 1200, height: 350, filter: 'drop-shadow(0 2px 1.5px rgba(0,0,0,.2)) drop-shadow(0 8px 10px rgba(0,0,0,.13))'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 62, direction: 'rtl', textAlign: 'center', fontFamily: HEB, fontWeight: 800, fontSize: 58, lineHeight: 1.18, color: '#1E2028'}}>
          כמה{' '}
          <span style={{position: 'relative', display: 'inline-block'}}>
            <span style={{position: 'absolute', left: -8, right: -8, top: 12, bottom: 2, background: C.hi, borderRadius: '6px 14px 8px 12px', transform: 'rotate(-1deg)', clipPath: `inset(0 0 0 ${(1 - swipe) * 100}%)`}} />
            <span style={{position: 'relative'}}>שנות משכורת</span>
          </span>{' '}
          צריך
          <br />
          כדי לקנות דירה בישראל?
        </div>
      </div>
      <div style={{position: 'absolute', left: 445, top: 214 - 38, width: 190, height: 58, background: 'rgba(236,230,205,.85)', boxShadow: '0 2px 4px rgba(0,0,0,.1)', opacity: tape > 0 ? 1 : 0, transformOrigin: 'left center', transform: `rotate(-4deg) scaleX(${tape})`}} />
    </AbsoluteFill>
  );
};


/* small version of the same tag for the callback */


/* ---------------- 2. The chart ---------------- */
const ChartScene: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = yearAt(f);
  const span = Math.max(t - Y0, 0.6);
  const xOf = (year: number) => PX0 + ((year - Y0) / span) * (PX1 - PX0);
  const linePts = (arr: number[]) => {
    const pts: [number, number][] = [];
    for (let i = 0; i < YEARS.length && YEARS[i] <= t; i++) pts.push([xOf(YEARS[i]), yOf(arr[i])]);
    if (t > Y0 && t < Y1) pts.push([xOf(t), yOf(valueAt(arr, t))]);
    return pts;
  };
  const pNow = valueAt(PRICE, t);
  const wNow = valueAt(WAGE, t);
  const tipX = xOf(t);
  const pY = yOf(pNow);
  const wY = yOf(wNow);
  let pLabY = pY;
  let wLabY = wY;
  if (Math.abs(wLabY - pLabY) < 104) {
    const mid = (pLabY + wLabY) / 2;
    const priceOnTop = pY <= wY;
    pLabY = priceOnTop ? mid - 52 : mid + 52;
    wLabY = priceOnTop ? mid + 52 : mid - 52;
  }
  const pct = (v: number) => `+${Math.round(v - 100)}%`;
  const breathe = 1 + Math.sin(f / 7) * 0.12;
  const barX = tipX + 26;
  const gap = Math.abs(wY - pY);
  const topY = Math.min(pY, wY);
  const barOpacity = interpolate(gap, [4, 24], [0, 1], clamp);

  const SX0 = 150;
  const SX1 = 875;
  const knobX = SX0 + ((t - Y0) / N) * (SX1 - SX0);
  const ticks = [0, 50, 100, 150, 200, 250, 300];

  // DISPARITY lands only when the gap is large
  const lab = spring({frame: f - LABEL_AT, fps, config: {damping: 13, stiffness: 150}});
  const midY = (pY + wY) / 2;
  const priceLeads = pNow >= wNow;

  // the y value of the last threshold the gap's top line has passed is bold
  const topVal = Math.max(pNow, wNow) - 100;
  const boldTick = Math.max(0, Math.floor(topVal / 50) * 50);
  const boldColor = priceLeads ? C.crimson : C.green;

  // payoff: push-in on the gap from 2018, a shake at the 2021-2022 break-away
  const push = 1; // no zoom (Sharon, Nov 28)
  const sh = f >= BREAK_AT - 2 && f < BREAK_AT + 18 ? Math.exp(-(f - BREAK_AT + 2) / 6) : 0;
  const shakeX = sh * 9 * Math.sin(f * 2.3);
  const shakeY = sh * 7 * Math.cos(f * 2.9);

  // the hook's tag slaps onto the page across the cut, then leaves
  const slap = spring({frame: f - V20.cut, fps, config: {damping: 9, stiffness: 200}});
  const leave = interpolate(f, [V20.tagOff, V20.tagOff + 7], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});

  // crossover effect: rings and a burst at the crossing point, a callout, a flash
  const cx = xOf(CROSS_YEAR);
  const cy = yOf(pAt(CROSS_YEAR)[0]);
  const ck = f - CROSS_AT;
  const crossOn = ck >= 0 && ck < 75;
  const call = spring({frame: ck, fps, config: {damping: 12, stiffness: 170}});
  const callOut = interpolate(ck, [60, 75], [1, 0], clamp);

  // x-axis year labels (every 5 years, shown once reached, kept apart)
  const xYears = [1995, 2000, 2005, 2010, 2015, 2020, 2025].filter((y) => y <= t + 1e-6);
  const xShown: number[] = [];
  for (const y of xYears) {
    const x = xOf(y);
    if (xShown.length === 0 || x - xOf(xShown[xShown.length - 1]) >= 95) xShown.push(y);
  }

  // the hook's answer, when the chart reaches 2025
  const ans = spring({frame: f - V20.drawTo, fps, config: {damping: 12, stiffness: 160}});
  const ansSwipe = interpolate(f, [V20.drawTo + 14, V20.drawTo + 26], [0, 1], clamp);
  const labHi = interpolate(f, [LABEL_AT + 14, LABEL_AT + 26], [0, 1], clamp); // highlighter swipe on DISPARITY
  const glossOn = interpolate(f, [V20.end - 80, V20.end - 70], [0, 1], clamp); // last 2.7 s of the chart

  // tag-a-friend note


  return (
    <Paper>
      <div style={{position: 'absolute', inset: 0, transformOrigin: `560px ${midY}px`, transform: `translate(${shakeX}px, ${shakeY}px) scale(${push})`}}>
      {/* title, wrapped in two lines */}
      <div style={{position: 'absolute', top: 205, left: 0, width: 1080, textAlign: 'center', fontFamily: FONT, color: C.ink}}>
        <div style={{fontSize: 66, fontWeight: 700, lineHeight: 1.08}}>
          Apartment Prices
          <br />
          <span style={{fontWeight: 400}}>vs.</span> Salaries in Israel
        </div>
      </div>

      {/* year slider: starts moving at the cut */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d={`M${SX0} 470 C ${SX0 + 200} 468, ${SX1 - 300} 473, ${SX1} 470`} stroke={C.soft} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={`M${SX0} 470 L ${knobX} 470`} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
        <circle cx={knobX} cy={470} r={20} fill={C.paper} stroke={C.ink} strokeWidth={6} />
        <path d={`M${knobX} 470 L ${knobX} 458 M ${knobX} 470 L ${knobX + 8} 476`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" transform={`rotate(${(t - Y0) * 160} ${knobX} 470)`} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: knobX - 70,
          top: 386,
          width: 140,
          height: 56,
          background: '#FFFDF6',
          border: `4px solid ${C.ink}`,
          borderRadius: '10px 14px 9px 12px',
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 40,
          lineHeight: '50px',
          color: C.ink,
        }}
      >
        {Math.floor(t + 1e-4)}
      </div>

      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <path d={`M${PX0} ${PY0} L${PX0} ${PY1 - 20}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <path d={`M${PX0} ${PY0} L${PX1 + 20} ${PY0}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        {ticks.map((k) => (
          <path key={k} d={`M${PX0 - 12} ${yOf(100 + k)} L${PX0 + 12} ${yOf(100 + k)}`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
        ))}
        <defs>
          <pattern id="hatch20c" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform={`rotate(45) translate(${(f * 0.6) % 14} 0)`}>
            <rect width="14" height="14" fill="#F4B9C3" />
            <line x1="0" y1="0" x2="0" y2="14" stroke={C.crimson} strokeWidth="6" />
          </pattern>
          <pattern id="hatch20" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform={`rotate(45) translate(${(f * 0.6) % 14} 0)`}>
            <rect width="14" height="14" fill="#CDEBD7" />
            <line x1="0" y1="0" x2="0" y2="14" stroke={C.green} strokeWidth="6" />
          </pattern>
        </defs>
        {/* the gap bar */}
        {priceLeads ? (
          <rect x={barX - 10} y={topY + 14} width={20} height={Math.max(0, gap - 28)} rx={6} fill="url(#hatch20c)" stroke={C.crimson} strokeWidth={2.5} strokeDasharray="5 5" opacity={barOpacity} />
        ) : (
          <rect x={barX - 10} y={topY + 14} width={20} height={Math.max(0, gap - 28)} rx={6} fill="url(#hatch20)" stroke={C.green} strokeWidth={2.5} strokeDasharray="5 5" opacity={barOpacity} />
        )}
        <path d={smooth(linePts(WAGE))} stroke={C.blue} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={smooth(linePts(PRICE))} stroke={C.red} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={tipX} cy={wY} r={11} fill={C.blue} />
        <circle cx={tipX} cy={pY} r={11} fill={C.red} />
        {/* pointer from the label to the bar */}
        {lab > 0.05 && <path d={`M${barX - 150} ${midY} L${barX - 16} ${midY}`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" opacity={lab} />}
      </svg>

      {ticks.map((k) => (
        <div key={k} style={{position: 'absolute', left: 50, top: yOf(100 + k) - 24, width: 140, textAlign: 'right', fontFamily: FONT, fontSize: k === boldTick ? 42 : 32, fontWeight: k === boldTick ? 700 : 400, color: k === boldTick ? boldColor : C.soft}}>
          {k === 0 ? '0%' : `+${k}%`}
        </div>
      ))}

      {/* x-axis years (the time axis stretches, so the labels move left as years are added) */}
      {xShown.map((y) => (
        <div key={y} style={{position: 'absolute', left: xOf(y) - 50, top: PY0 + 12, width: 100, textAlign: 'center', fontFamily: FONT, fontSize: 30, color: C.soft}}>
          {y}
        </div>
      ))}
      {xShown.map((y) => (
        <div key={`t${y}`} style={{position: 'absolute', left: xOf(y) - 2, top: PY0 - 8, width: 4, height: 16, background: C.ink}} />
      ))}
      {/* y-axis caption */}
      <div style={{position: 'absolute', left: 0, width: PX0 - 14, top: PY1 - 96, textAlign: 'right', fontFamily: FONT, fontSize: 27, lineHeight: 1.15, color: C.soft}}>
        % growth
        <br />
        since 1995
      </div>

      {/* live labels at the tips */}
      <div style={{position: 'absolute', left: tipX + 40, top: pLabY - 52, width: 300, fontFamily: FONT, color: C.red}}>
        <div style={{fontSize: 38, fontWeight: 700, lineHeight: 1.1, direction: 'rtl', textAlign: 'left'}}>מחיר דירה</div>
        <div style={{fontSize: 52, fontWeight: 700, lineHeight: 1.1}}>{pct(pNow)}</div>
      </div>
      <div style={{position: 'absolute', left: tipX + 40, top: wLabY - 52, width: 300, fontFamily: FONT, color: C.blue}}>
        <div style={{fontSize: 38, fontWeight: 700, lineHeight: 1.1, direction: 'rtl', textAlign: 'left'}}>שכר ממוצע</div>
        <div style={{fontSize: 52, fontWeight: 700, lineHeight: 1.1}}>{pct(wNow)}</div>
      </div>

      {/* DISPARITY: a paper label on the middle of the gap, left of the bar (only once the gap is large) */}
      {lab > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: barX - 150 - 330,
            top: midY - 34,
            width: 330,
            minHeight: 68,
            flexDirection: 'column',
            transformOrigin: '100% 50%',
            transform: `scale(${lab}) rotate(-2deg)`,
            background: 'rgba(255,253,244,0.94)',
            border: `4px solid ${C.ink}`,
            borderRadius: '8px 12px 9px 11px',
            boxShadow: '0 6px 10px rgba(40,35,20,0.18)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 40,
            color: C.ink,
          }}
        >
          <span style={{position: 'relative', display: 'inline-block', lineHeight: 1.2}}>
            <span style={{position: 'absolute', left: -8, right: -8, top: 8, bottom: 2, background: C.hi, borderRadius: '6px 14px 8px 12px', transform: 'rotate(-1deg)', clipPath: `inset(0 ${(1 - labHi) * 100}% 0 0)`}} />
            <span style={{position: 'relative'}}>DISPARITY</span>
          </span>
          {glossOn > 0 && (
            <div style={{fontFamily: HEB, fontWeight: 800, fontSize: 40, color: '#111111', direction: 'rtl', lineHeight: 1.1, opacity: glossOn, marginBottom: 4}}>פער</div>
          )}
        </div>
      )}

      </div>

      {/* crossover: the moment apartment prices overtake salaries */}
      {crossOn && (
        <>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            {[0, 8, 16].map((d) => {
              const k = Math.max(0, ck - d);
              const r = 14 + k * 4.2;
              const o = interpolate(k, [0, 26], [0.9, 0], clamp);
              return <circle key={d} cx={cx} cy={cy} r={r} fill="none" stroke={C.crimson} strokeWidth={6} opacity={ck >= d ? o : 0} />;
            })}
            <circle cx={cx} cy={cy} r={interpolate(ck, [0, 6, 75], [0, 16, 13], clamp)} fill={C.crimson} stroke="#FFFFFF" strokeWidth={4} />
            <path d={`M${cx - 18} ${cy - 30} Q ${cx - 70} ${cy - 120} ${cx - 120} ${cy - 150}`} stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" opacity={call * callOut} />
          </svg>
          <div style={{position: 'absolute', left: cx - 120 - 330, top: cy - 150 - 90, width: 360, transformOrigin: '100% 100%', transform: `rotate(-3deg) scale(${call})`, opacity: callOut, background: '#FFFFFF', color: '#111111', padding: '12px 16px', boxShadow: '0 10px 18px rgba(40,35,20,0.25)', textAlign: 'center', direction: 'rtl', fontFamily: HEB, fontWeight: 800, fontSize: 36, lineHeight: 1.15}}>
            מחיר הדירה עוקף את השכר
            <div style={{fontSize: 30, fontWeight: 700}}>{Math.floor(CROSS_YEAR)}</div>
          </div>
          <AbsoluteFill style={{background: '#FFFFFF', opacity: interpolate(ck, [0, 2, 8], [0, 0.35, 0], clamp)}} />
        </>
      )}

      {/* the answer to the hook, big and centred, on the same torn paper strip, torn on like the hook
          (CBS 2025: average price ÷ 12 × average monthly wage = 14.3) */}
      {f >= V20.drawTo && (() => {
        const tr = tearOn(f, V20.drawTo, 700);
        return (
          <div style={{position: 'absolute', left: 0, top: 1130, width: 1080, height: 430, opacity: tr.p > 0 ? 1 : 0, clipPath: tr.clip, transformOrigin: '0% 50%', transform: `translateY(${-14 * tr.lift + tr.bob}px) rotate(${-1.5 - 2.2 * tr.lift + tr.bob * 0.3}deg)`}}>
            {/* thick page built from the outro strip: its real torn top and bottom edges, plain paper between */}
            <div style={{position: 'absolute', left: -60, top: -20, width: 1200, height: 470, filter: 'drop-shadow(0 4px 3px rgba(0,0,0,.22)) drop-shadow(0 14px 18px rgba(0,0,0,.18))'}}>
              <Img src={staticFile('brand/torn_strip_top.png')} style={{position: 'absolute', left: 0, top: 0, width: 1200, height: 89}} />
              <div style={{position: 'absolute', left: 0, top: 88, width: 1200, height: 470 - 176, background: '#F4F4F4'}} />
              <Img src={staticFile('brand/torn_strip_bottom.png')} style={{position: 'absolute', left: 0, top: 470 - 89, width: 1200, height: 89}} />
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 133, textAlign: 'center', direction: 'rtl'}}>
              <div style={{position: 'relative', display: 'inline-block', fontFamily: HEB, fontWeight: 800, fontSize: 96, lineHeight: 1.05, color: '#111111', whiteSpace: 'nowrap'}}>
                <span style={{position: 'absolute', left: -2, right: -2, top: 26, bottom: 6, background: C.hi, borderRadius: '8px 16px 10px 14px', clipPath: `inset(0 0 0 ${(1 - ansSwipe) * 100}%)`}} />
                <span style={{position: 'relative'}}>14.3 שנות משכורת</span>
              </div>
              <div style={{fontFamily: HEB, fontWeight: 700, fontSize: 40, lineHeight: 1.2, color: '#111111', marginTop: 6, whiteSpace: 'nowrap'}}>לדירה ממוצעת (למ״ס, 2025)</div>
            </div>
          </div>
        );
      })()}

      {/* the hook's tag, slapped onto the notebook page, leaves after about 2 s */}
      {f >= V20.cut && f < V20.tagOff + 8 && (
        <div style={{position: 'absolute', left: 250 + leave * 900, top: 540 - leave * 200, transformOrigin: '0 0', transform: `rotate(${-6 + leave * 30}deg) scale(${interpolate(slap, [0, 1], [1.0, 0.82])})`, opacity: 1 - leave * 0.2}}>
          <PriceTag w={440}>
            <div style={{fontFamily: MARK, fontSize: 64, color: '#1A1A1A', transform: 'rotate(-5deg)', whiteSpace: 'nowrap'}}>₪{fmt(AVG_PRICE_2025)}</div>
          </PriceTag>
        </div>
      )}

    </Paper>
  );
};

/* ---------------- the Reel ---------------- */
export const ApartmentMockupV20: React.FC = () => {
  const [handle] = useState(() => delayRender('font'));
  useEffect(() => {
    Promise.all([
      document.fonts.load(`400 40px "Playpen Sans Hebrew"`, 'אבג abc'),
      document.fonts.load(`700 40px "Playpen Sans Hebrew"`, 'אבג abc'),
      document.fonts.load(`400 40px "Permanent Marker"`, 'EXORBITANT ₪0'),
      document.fonts.load(`800 40px "Rubik"`, 'אבג'),
    ]).then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Sequence from={0} durationInFrames={V20.cut} name="1 painted street + tag">
        <StreetScene />
      </Sequence>
      <Sequence from={V20.cut} durationInFrames={V20.end - V20.cut} name="2 chart">
        <Sequence from={-V20.cut} layout="absolute-fill">
          <ChartScene />
        </Sequence>
      </Sequence>
      <Sequence from={V20.end} durationInFrames={END_CARD_FRAMES} name="brand end card">
        <OffthreadVideo src={staticFile('brand/englishu-end-card.mp4')} />
      </Sequence>
    </AbsoluteFill>
  );
};
