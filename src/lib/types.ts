export type IconName =
  | 'gift'
  | 'sparkle'
  | 'polish'
  | 'dryer'
  | 'bag'
  | 'star'
  | 'retry'
  | 'can';

export type Lang = 'ar' | 'en';

export interface Prize {
  id: string;
  nameEn: string;
  nameAr: string;
  icon: IconName;
  /** Relative chance, shown as a % in the admin panel. */
  odds: number;
  /** Max wins per calendar day (device time). null = unlimited. */
  dailyCap: number | null;
  /** Max wins over the whole event. null = unlimited. */
  totalCap: number | null;
}

export interface Slice {
  id: string;
  prizeId: string;
}

export interface Settings {
  pin: string;
  pacing: boolean;
  /** "HH:MM" device-local time. */
  openTime: string;
  closeTime: string;
  showLabels: boolean;
  sound: boolean;
  defaultLang: Lang;
  /** Seconds before the result screen goes back to the start. */
  resultSeconds: number;
}

export interface Config {
  prizes: Prize[];
  slices: Slice[];
  settings: Settings;
}

export interface Win {
  ts: number;
  day: string;
  prizeId: string;
  /** Prize name at the time of winning, so the CSV stays readable if a prize is renamed later. */
  nameEn: string;
}
