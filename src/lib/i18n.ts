import type { Lang } from './types';

export const STRINGS = {
  tapToStart: { ar: 'اضغط للبدء', en: 'TAP TO START' },
  tapToSpin: { ar: 'اضغط ولِف العجلة', en: 'TAP TO SPIN' },
  youWon: { ar: 'مبروك! ربحت', en: 'YOU WON!' },
  deserve: { ar: 'تستاهل!', en: 'You deserve it!' },
  showTeam: { ar: 'ورِّ الشاشة لفريقنا', en: 'Show this screen to the team' },
  done: { ar: 'تم', en: 'DONE' },
  switchLang: { ar: 'English', en: 'عربي' },
} satisfies Record<string, Record<Lang, string>>;

export const t = (key: keyof typeof STRINGS, lang: Lang) => STRINGS[key][lang];
