'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Wheel, { targetRotation } from '@/components/Wheel';
import { Icon } from '@/components/Icon';
import { appendWin, loadConfig, loadLog } from '@/lib/store';
import { dayKey, pickPrize, pickSliceIndex } from '@/lib/engine';
import { t } from '@/lib/i18n';
import { confetti, fanfare, tick, unlockAudio } from '@/lib/fx';
import type { Config, Lang, Prize } from '@/lib/types';

type Screen = 'attract' | 'wheel' | 'result';

const SPIN_MS = 6200;
const IDLE_MS = 60_000;
const LONG_PRESS_MS = 2500;

const easeOut = (p: number) => 1 - Math.pow(1 - p, 4);

export default function Kiosk() {
  const router = useRouter();
  const [config, setConfig] = useState<Config | null>(null);
  const [lang, setLang] = useState<Lang>('ar');
  const [screen, setScreen] = useState<Screen>('attract');
  const [spinning, setSpinning] = useState(false);
  const [won, setWon] = useState<Prize | null>(null);

  const rotRef = useRef<SVGGElement>(null);
  const rot = useRef(0);
  const confettiRef = useRef<HTMLCanvasElement>(null);
  const pressTimer = useRef<number | null>(null);
  const idleTimer = useRef<number | null>(null);
  const resultTimer = useRef<number | null>(null);

  // load config
  useEffect(() => {
    const cfg = loadConfig();
    setConfig(cfg);
    setLang(cfg.settings.defaultLang);
  }, []);

  // keep <html lang/dir> in sync so fonts and layout flip
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // block pinch-zoom / context menu on the kiosk
  useEffect(() => {
    const stop = (e: Event) => e.preventDefault();
    document.addEventListener('gesturestart', stop);
    document.addEventListener('contextmenu', stop);
    return () => {
      document.removeEventListener('gesturestart', stop);
      document.removeEventListener('contextmenu', stop);
    };
  }, []);

  const goAttract = useCallback(() => {
    if (resultTimer.current) window.clearTimeout(resultTimer.current);
    setWon(null);
    setScreen('attract');
    if (config) setLang(config.settings.defaultLang);
  }, [config]);

  // idle → back to start
  useEffect(() => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    if (screen === 'wheel' && !spinning) idleTimer.current = window.setTimeout(goAttract, IDLE_MS);
    return () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
    };
  }, [screen, spinning, goAttract]);

  // reapply rotation after the wheel re-mounts
  useEffect(() => {
    rotRef.current?.setAttribute('transform', `rotate(${rot.current})`);
  }, [screen, config]);

  const startPress = () => {
    pressTimer.current = window.setTimeout(() => router.push('/admin/'), LONG_PRESS_MS);
  };
  const endPress = () => {
    if (pressTimer.current) window.clearTimeout(pressTimer.current);
    pressTimer.current = null;
  };

  const start = () => {
    unlockAudio();
    // re-read settings in case the admin changed them
    setConfig(loadConfig());
    setScreen('wheel');
  };

  const kickPointer = () => {
    const el = document.querySelector('.pointer-inner');
    if (!el) return;
    el.classList.remove('kick');
    void (el as HTMLElement).getBoundingClientRect();
    el.classList.add('kick');
  };

  const spin = () => {
    if (!config || spinning || config.slices.length === 0) return;
    unlockAudio();
    const cfg = loadConfig();
    const prize = pickPrize(cfg, loadLog());
    if (!prize) return;
    // record immediately so a refresh mid-spin can't give a free re-spin
    appendWin({ ts: Date.now(), day: dayKey(), prizeId: prize.id, nameEn: prize.nameEn });

    const n = cfg.slices.length;
    const a = 360 / n;
    const idx = pickSliceIndex(cfg, prize.id);
    const from = rot.current;
    const to = targetRotation(from, idx, n, 6);
    let lastSlice = Math.round(-from / a);
    const t0 = performance.now();
    setSpinning(true);

    const frame = (now: number) => {
      const p = Math.min(1, (now - t0) / SPIN_MS);
      const r = from + (to - from) * easeOut(p);
      rot.current = r;
      rotRef.current?.setAttribute('transform', `rotate(${r})`);
      const s = Math.round(-r / a + 0.5);
      if (s !== lastSlice) {
        lastSlice = s;
        if (cfg.settings.sound) tick();
        kickPointer();
      }
      if (p < 1) requestAnimationFrame(frame);
      else finish(prize, cfg);
    };
    requestAnimationFrame(frame);
  };

  const finish = (prize: Prize, cfg: Config) => {
    rot.current = rot.current % 360;
    rotRef.current?.setAttribute('transform', `rotate(${rot.current})`);
    setSpinning(false);
    setWon(prize);
    setScreen('result');
    if (cfg.settings.sound) fanfare();
    if (confettiRef.current) confetti(confettiRef.current);
    resultTimer.current = window.setTimeout(goAttract, Math.max(5, cfg.settings.resultSeconds) * 1000);
  };

  useEffect(() => () => {
    if (resultTimer.current) window.clearTimeout(resultTimer.current);
  }, []);

  if (!config) return <main className="kiosk attract" />;

  const langBtn = (
    <button
      className={`lang-btn ${lang === 'ar' ? 'en' : 'ar'}`}
      onClick={(e) => {
        e.stopPropagation();
        setLang(lang === 'ar' ? 'en' : 'ar');
      }}
    >
      {t('switchLang', lang)}
    </button>
  );

  if (screen === 'attract') {
    return (
      <main className="kiosk attract" onClick={start}>
        {langBtn}
        <Sparkles color="pink" />
        <Decor set="attract" />
        <div className="lockup-wrap">
          <img className="lockup" src={`/brand/lockup-${lang}-t.png`} alt={lang === 'ar' ? 'تستاهل تريتس عالماشي - زيرو سكر' : 'Treat yourself with zero sugar'} />
          <div
            className="admin-hotspot"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={startPress}
            onPointerUp={endPress}
            onPointerLeave={endPress}
          />
        </div>
        <button className="pill pink pulse">{t('tapToStart', lang)}</button>
      </main>
    );
  }

  return (
    <main className={`kiosk wheel-screen ${spinning ? 'spinning' : ''}`}>
      <div className="streaks" />
      <Decor set="wheel" />
      {!spinning && screen === 'wheel' && langBtn}
      <div className="header">
        <img src={`/brand/header-${lang}.png`} alt="" />
      </div>
      <div className="wheel-box" onClick={spin}>
        <Wheel ref={rotRef} config={config} lang={lang} onHubPointerDown={startPress} onHubPointerUp={endPress} />
      </div>
      <button className={`pill cream ${spinning ? '' : 'pulse'}`} onClick={spin} disabled={spinning}>
        {t('tapToSpin', lang)}
      </button>

      {screen === 'result' && won && (
        <div className="result-overlay" onClick={(e) => e.stopPropagation()}>
          <div className="result-card">
            <div className="sticker">{t('deserve', lang)}</div>
            <img className="spark" src="/brand/sparkle-pink.svg" alt="" style={{ position: 'absolute', top: '18%', left: '7%' }} />
            <img className="spark" src="/brand/sparkle-pink.svg" alt="" style={{ position: 'absolute', top: '34%', right: '8%', width: 30, animationDelay: '0.8s' }} />
            <img className="card-sticker" src="/brand/stickers/deserve-treat.webp" alt="" />
            <div className="won">{t('youWon', lang)}</div>
            <div className="icon">
              <Icon name={won.icon} />
            </div>
            <h1 className="prize">{lang === 'ar' ? won.nameAr : won.nameEn}</h1>
            <div className="hint">{t('showTeam', lang)}</div>
            <button className="pill pink" onClick={goAttract}>
              {t('done', lang)}
            </button>
          </div>
        </div>
      )}
      <canvas ref={confettiRef} className="confetti" />
    </main>
  );
}

function Sparkles({ color }: { color: 'pink' | 'cream' }) {
  const spots = [
    { top: '8%', left: '10%', w: 38, d: '0s' },
    { top: '16%', left: '84%', w: 26, d: '0.7s' },
    { top: '78%', left: '8%', w: 30, d: '1.3s' },
    { top: '86%', left: '86%', w: 42, d: '0.4s' },
    { top: '46%', left: '4%', w: 20, d: '1.9s' },
    { top: '58%', left: '92%', w: 22, d: '1.1s' },
  ];
  return (
    <>
      {spots.map((s, i) => (
        <img key={i} className="spark" src={`/brand/sparkle-${color}.svg`} alt="" style={{ top: s.top, left: s.left, width: s.w, animationDelay: s.d }} />
      ))}
    </>
  );
}

type Deco = { src: string; top?: string; bottom?: string; left?: string; right?: string; h: string; rot: number; delay: string };

const DECOR: Record<'attract' | 'wheel', Deco[]> = {
  attract: [
    { src: 'good-nails', top: '9%', left: '3%', h: '15vh', rot: -10, delay: '0s' },
    { src: 'can-strawberry', top: '10%', right: '2%', h: '16vh', rot: 9, delay: '1.2s' },
    { src: 'gloss', top: '44%', left: '-2%', h: '11vh', rot: -14, delay: '2.1s' },
    { src: 'strawberries', top: '47%', right: '-2%', h: '10vh', rot: 12, delay: '0.6s' },
    { src: 'cupcake', bottom: '3%', left: '4%', h: '14vh', rot: 8, delay: '1.7s' },
    { src: 'sunglasses', bottom: '5%', right: '3%', h: '8vh', rot: -8, delay: '0.3s' },
  ],
  wheel: [
    { src: 'cup', top: '9%', left: '3%', h: '11vh', rot: -9, delay: '0s' },
    { src: 'cake', top: '9%', right: '3%', h: '8vh', rot: 10, delay: '1.1s' },
    { src: 'gloss', top: '47%', left: '-3%', h: '8vh', rot: -12, delay: '0.5s' },
    { src: 'strawberries', top: '52%', right: '-3%', h: '7vh', rot: 11, delay: '1.6s' },
  ],
};

function Decor({ set }: { set: 'attract' | 'wheel' }) {
  return (
    <>
      {DECOR[set].map((d, i) => (
        <img
          key={i}
          className="deco"
          src={`/brand/stickers/${d.src}.webp`}
          alt=""
          style={{ top: d.top, bottom: d.bottom, left: d.left, right: d.right, height: d.h, ['--rot' as string]: `${d.rot}deg`, animationDelay: d.delay }}
        />
      ))}
    </>
  );
}
