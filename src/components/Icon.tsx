import type { IconName } from '@/lib/types';

export const ICON_OPTIONS: { value: IconName; label: string }[] = [
  { value: 'nails', label: 'Nails (hand sticker)' },
  { value: 'dryer', label: 'Hair dryer' },
  { value: 'pouch', label: 'Pouch' },
  { value: 'hairband', label: 'Hairband' },
  { value: 'hat', label: 'Bucket hat' },
  { value: 'mirror', label: 'Mirror' },
  { value: 'sticker', label: 'Sticker' },
  { value: 'pillow', label: 'Pillow' },
  { value: 'tshirt', label: 'T-shirt' },
  { value: 'gift', label: 'Gift box' },
  { value: 'sparkle', label: 'Sparkle' },
  { value: 'polish', label: 'Nail polish' },
  { value: 'bag', label: 'Tote bag' },
  { value: 'can', label: 'Can' },
  { value: 'star', label: 'Star' },
  { value: 'retry', label: 'Try again' },
];

/** Line icons drawn in a 48×48 box, coloured with `currentColor`. */
export function IconPaths({ name }: { name: IconName }) {
  const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  switch (name) {
    case 'nails':
      // the hand from the Pepsi Treats sticker sheet (keeps its own colours)
      return <image href="/brand/stickers/nails-hand.webp" x="4" y="-2" width="40" height="52" preserveAspectRatio="xMidYMid meet" />;
    case 'pouch':
      return (
        <g {...s}>
          <path d="M6 18h36v18a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6z" />
          <path d="M6 18l4-8h28l4 8" />
          <path d="M6 18h36" />
          <circle cx="36" cy="14" r="1.5" fill="currentColor" />
          <path d="M18 29h12" />
        </g>
      );
    case 'hairband':
      return (
        <g {...s}>
          <path d="M7 40C7 24 14 14 24 14s17 10 17 26" strokeWidth={5} />
          <path d="M24 12l-8-5v11zM24 12l8-5v11z" fill="currentColor" strokeWidth={2} />
          <circle cx="24" cy="12" r="2.5" fill="currentColor" />
        </g>
      );
    case 'hat':
      return (
        <g {...s}>
          <path d="M14 30l3-14c1-4 4-6 7-6s6 2 7 6l3 14" />
          <path d="M4 34c4-3 10-4 20-4s16 1 20 4c-4 3-10 5-20 5S8 37 4 34z" />
          <path d="M15 24h18" />
        </g>
      );
    case 'mirror':
      return (
        <g {...s}>
          <circle cx="24" cy="18" r="13" />
          <path d="M18 14a7 7 0 0 1 5-4" />
          <path d="M24 31v13M18 44h12" />
        </g>
      );
    case 'sticker':
      return (
        <g {...s}>
          <path d="M8 8h32v20L28 40H8z" />
          <path d="M28 40V28h12" />
          <path d="M18 18c0-2 1.5-3 3-3s3 1 3 3c0-2 1.5-3 3-3s3 1 3 3c0 4-6 7-6 7s-6-3-6-7z" fill="currentColor" stroke="none" />
        </g>
      );
    case 'pillow':
      return (
        <g {...s}>
          <path d="M6 12c6 2 30 2 36 0-2 8-2 16 0 24-6-2-30-2-36 0 2-8 2-16 0-24z" />
          <path d="M14 24c6-3 14-3 20 0" />
        </g>
      );
    case 'tshirt':
      return (
        <g {...s}>
          <path d="M17 6c2 3 4 4 7 4s5-1 7-4l11 6-4 8-5-2v24H15V18l-5 2-4-8z" />
          <path d="M24 26l1.6 3.4 3.7.5-2.7 2.6.7 3.7-3.3-1.8-3.3 1.8.7-3.7-2.7-2.6 3.7-.5z" fill="currentColor" stroke="none" />
        </g>
      );
    case 'gift':
      return (
        <g {...s}>
          <rect x="8" y="20" width="32" height="22" rx="2" />
          <rect x="5" y="13" width="38" height="8" rx="2" />
          <path d="M24 13v29" />
          <path d="M24 13c-3-7-12-8-12-3s8 3 12 3c4 0 12 2 12-3s-9-4-12 3z" />
        </g>
      );
    case 'sparkle':
      return (
        <g>
          <path
            fill="currentColor"
            d="M24 3c1 11 3 17 18 21-15 4-17 10-18 21-1-11-3-17-18-21 15-4 17-10 18-21z"
          />
        </g>
      );
    case 'polish':
      return (
        <g {...s}>
          <rect x="19" y="4" width="10" height="14" rx="2" />
          <path d="M15 18h18v5c4 3 6 7 6 11v4a6 6 0 0 1-6 6H15a6 6 0 0 1-6-6v-4c0-4 2-8 6-11z" />
          <path d="M14 33h20" />
        </g>
      );
    case 'dryer':
      return (
        <g {...s}>
          <path d="M6 16a10 10 0 0 1 10-10h18v20H16A10 10 0 0 1 6 16z" />
          <circle cx="16" cy="16" r="4" />
          <path d="M34 9l8-3v20l-8-3" />
          <path d="M20 26l4 16h6l-2-16" />
        </g>
      );
    case 'bag':
      return (
        <g {...s}>
          <path d="M9 16h30l-3 26H12z" />
          <path d="M17 20v-6a7 7 0 0 1 14 0v6" />
        </g>
      );
    case 'can':
      return (
        <g {...s}>
          <path d="M14 8h20l-2 4v26l2 4H14l2-4V12z" />
          <path d="M16 19c5-3 11 3 16 0" />
          <path d="M16 27c5 3 11-3 16 0" />
        </g>
      );
    case 'star':
      return (
        <g>
          <path
            fill="currentColor"
            d="M24 4l5.9 12.3 13.4 1.7-9.8 9.3 2.5 13.3L24 34l-12 6.6 2.5-13.3-9.8-9.3 13.4-1.7z"
          />
        </g>
      );
    case 'retry':
      return (
        <g {...s}>
          <path d="M38 24a14 14 0 1 1-4.1-9.9" />
          <path d="M36 6v9h-9" />
        </g>
      );
  }
}

export function Icon({ name, size = 48 }: { name: IconName; size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
      <IconPaths name={name} />
    </svg>
  );
}
