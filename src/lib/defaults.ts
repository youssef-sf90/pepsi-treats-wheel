import type { Config } from './types';

/** Bump when the default prizes change: iPads with an older saved setup switch to the new one. */
export const CONFIG_VERSION = 2;

const GIVEAWAY_ODDS = Math.round((80 / 7) * 100) / 100; // 80% split across the 7 giveaways

export const DEFAULT_CONFIG: Config = {
  version: CONFIG_VERSION,
  prizes: [
    { id: 'manicure', nameEn: 'Base manicure', nameAr: 'مانيكير أساسي', icon: 'nails', odds: 10, dailyCap: 5, totalCap: 30 },
    { id: 'blowout', nameEn: 'Pepsi blowout + hair treatment', nameAr: 'سشوار بيبسي مع علاج للشعر', icon: 'dryer', odds: 10, dailyCap: 5, totalCap: 30 },
    { id: 'pouch', nameEn: 'Pepsi pouch', nameAr: 'شنطة بيبسي صغيرة', icon: 'pouch', odds: GIVEAWAY_ODDS, dailyCap: null, totalCap: null },
    { id: 'hairband', nameEn: 'Satin hairband', nameAr: 'ربطة شعر ساتان', icon: 'hairband', odds: GIVEAWAY_ODDS, dailyCap: null, totalCap: null },
    { id: 'bucket-hat', nameEn: 'Bucket hat', nameAr: 'قبعة باكيت', icon: 'hat', odds: GIVEAWAY_ODDS, dailyCap: null, totalCap: null },
    { id: 'mirror', nameEn: 'Pepsi mirror', nameAr: 'مراية بيبسي', icon: 'mirror', odds: GIVEAWAY_ODDS, dailyCap: null, totalCap: null },
    { id: 'stickers', nameEn: 'Epoxy stickers', nameAr: 'ستيكرات إيبوكسي', icon: 'sticker', odds: GIVEAWAY_ODDS, dailyCap: null, totalCap: null },
    { id: 'pillowcase', nameEn: 'Satin pillowcase', nameAr: 'كيس مخدة ساتان', icon: 'pillow', odds: GIVEAWAY_ODDS, dailyCap: null, totalCap: null },
    { id: 'customize', nameEn: 'Customize your own', nameAr: 'صمّم قطعتك بنفسك', icon: 'tshirt', odds: GIVEAWAY_ODDS, dailyCap: null, totalCap: null },
  ],
  // premium prizes sit opposite-ish each other so they don't cluster
  slices: [
    { id: 's1', prizeId: 'manicure' },
    { id: 's2', prizeId: 'pouch' },
    { id: 's3', prizeId: 'hairband' },
    { id: 's4', prizeId: 'bucket-hat' },
    { id: 's5', prizeId: 'blowout' },
    { id: 's6', prizeId: 'mirror' },
    { id: 's7', prizeId: 'stickers' },
    { id: 's8', prizeId: 'pillowcase' },
    { id: 's9', prizeId: 'customize' },
  ],
  settings: {
    pin: '1234',
    pacing: true,
    openTime: '10:00',
    closeTime: '22:00',
    showLabels: false,
    sound: true,
    defaultLang: 'ar',
    resultSeconds: 20,
  },
};
