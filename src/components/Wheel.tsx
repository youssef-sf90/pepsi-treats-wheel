'use client';

import { forwardRef } from 'react';
import type { Config, Lang } from '@/lib/types';
import { IconPaths } from './Icon';

export const PINK = '#FE2B65';
export const CREAM = '#FFF0D7';
const WHITE = '#FFFFFF';

const R_OUTER = 240; // cream rim
const R_SLICE = 214; // slices
const R_HUB = 62;

function polar(r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: r * Math.cos(rad), y: r * Math.sin(rad) };
}

function slicePath(start: number, end: number, r: number) {
  const a = polar(r, start);
  const b = polar(r, end);
  const large = end - start > 180 ? 1 : 0;
  return `M0 0 L${a.x.toFixed(3)} ${a.y.toFixed(3)} A${r} ${r} 0 ${large} 1 ${b.x.toFixed(3)} ${b.y.toFixed(3)} Z`;
}

export function sliceColors(n: number, i: number) {
  const cream = { bg: CREAM, fg: PINK };
  const pink = { bg: PINK, fg: CREAM };
  const white = { bg: WHITE, fg: PINK };
  // Even count: cream / pink. Odd count divisible by 3 (e.g. 9): cream / pink / white in threes.
  if (n % 2 === 0) return i % 2 === 0 ? cream : pink;
  if (n % 3 === 0) return [cream, pink, white][i % 3];
  // Any other odd count: alternate, and the last slice goes white so two slices of one colour never touch.
  if (i === n - 1) return white;
  return i % 2 === 0 ? cream : pink;
}

interface Props {
  config: Config;
  lang: Lang;
  size?: number | string;
  /** Long-press target in the hub (opens admin). */
  onHubPointerDown?: () => void;
  onHubPointerUp?: () => void;
}

/** The rotating group is exposed through the forwarded ref so the spin can be animated without re-rendering. */
const Wheel = forwardRef<SVGGElement, Props>(function Wheel({ config, lang, size = '100%', onHubPointerDown, onHubPointerUp }, rotRef) {
  const slices = config.slices;
  const n = Math.max(slices.length, 1);
  const a = 360 / n;
  const prizes = new Map(config.prizes.map((p) => [p.id, p]));
  const bulbs = Array.from({ length: 24 }, (_, i) => polar((R_OUTER + R_SLICE) / 2 + 1, (i * 360) / 24));
  const iconSize = Math.min(84, Math.max(34, 470 / n));

  return (
    <svg viewBox="-260 -275 520 535" width={size} height={size} style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#7a0022" floodOpacity="0.35" />
        </filter>
        <filter id="pshadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#7a0022" floodOpacity="0.4" />
        </filter>
      </defs>

      {/* rim */}
      <circle r={R_OUTER} fill={CREAM} filter="url(#shadow)" />
      <circle r={R_SLICE + 3} fill={PINK} />

      <g ref={rotRef}>
        {slices.map((s, i) => {
          const start = i * a - a / 2;
          const end = start + a;
          const { bg, fg } = sliceColors(n, i);
          const prize = prizes.get(s.prizeId);
          const iconPos = polar(R_SLICE * 0.66, i * a);
          const label = prize ? (lang === 'ar' ? prize.nameAr : prize.nameEn) : '';
          return (
            <g key={s.id}>
              {n === 1 ? <circle r={R_SLICE} fill={bg} /> : <path d={slicePath(start, end, R_SLICE)} fill={bg} />}
              {prize && (
                <g
                  transform={`translate(${iconPos.x} ${iconPos.y}) rotate(${i * a}) translate(${-iconSize / 2} ${-iconSize / 2}) scale(${iconSize / 48})`}
                  style={{ color: fg }}
                >
                  <IconPaths name={prize.icon} />
                </g>
              )}
              {prize && config.settings.showLabels && (
                <text
                  transform={`rotate(${i * a}) translate(0 ${-R_SLICE * 0.36}) rotate(-90)`}
                  fill={fg}
                  fontSize={Math.min(17, 150 / n + 4)}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{ fontFamily: lang === 'ar' ? 'PepsiArabic, sans-serif' : 'ArchivoBlack, sans-serif' }}
                >
                  {label.length > 18 ? label.slice(0, 17) + '…' : label}
                </text>
              )}
            </g>
          );
        })}
        {/* slice dividers */}
        {n > 1 &&
          slices.map((_, i) => {
            const p = polar(R_SLICE, i * a - a / 2);
            return <line key={i} x1={0} y1={0} x2={p.x} y2={p.y} stroke={PINK} strokeOpacity={0.35} strokeWidth={2} />;
          })}
      </g>

      {/* bulbs on the rim (static) */}
      {bulbs.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={4.2} fill={i % 2 ? PINK : '#FFC2D3'} className={i % 2 ? 'bulb a' : 'bulb b'} />
      ))}

      {/* hub */}
      <g onPointerDown={onHubPointerDown} onPointerUp={onHubPointerUp} onPointerLeave={onHubPointerUp} style={{ cursor: 'pointer' }}>
        <circle r={R_HUB + 8} fill={PINK} filter="url(#pshadow)" />
        <circle r={R_HUB} fill={WHITE} />
        <image href="/brand/pepsi-logo-pink.svg" x={-R_HUB + 6} y={-R_HUB + 6} width={(R_HUB - 6) * 2} height={(R_HUB - 6) * 2} />
      </g>

      {/* pointer */}
      <g id="pointer" transform={`translate(0 ${-R_OUTER + 6})`}>
        <g className="pointer-inner" filter="url(#pshadow)">
          <path d="M-24 -28 H24 L0 22 Z" fill={CREAM} stroke={PINK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
});

export default Wheel;

/**
 * Rotation (degrees, clockwise) that puts the centre of `index` under the pointer,
 * moving forward from `current` by at least `minTurns` full turns, with a random offset inside the slice.
 */
export function targetRotation(current: number, index: number, n: number, minTurns: number, rand: () => number = Math.random) {
  const a = 360 / n;
  const jitter = (rand() - 0.5) * a * 0.7; // stay well inside the slice
  const want = (((-index * a + jitter) % 360) + 360) % 360;
  const curMod = ((current % 360) + 360) % 360;
  let delta = want - curMod;
  if (delta < 0) delta += 360;
  return current + minTurns * 360 + delta;
}
