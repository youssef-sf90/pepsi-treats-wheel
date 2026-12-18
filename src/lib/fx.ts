/** Tiny Web Audio helpers. The context must be unlocked from a tap (iPad rule). */
let ctx: AudioContext | null = null;

export function unlockAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

function blip(freq: number, dur: number, gain: number, type: OscillatorType = 'triangle', at = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

export function tick() {
  blip(1800, 0.035, 0.12, 'square');
}

export function fanfare() {
  [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.35, 0.18, 'triangle', i * 0.11));
  blip(1568, 0.6, 0.08, 'sine', 0.45);
}

/** Confetti burst on a full-screen canvas, in brand colours. */
export function confetti(canvas: HTMLCanvasElement, durationMs = 3500) {
  const c = canvas.getContext('2d');
  if (!c) return () => {};
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = (canvas.width = canvas.clientWidth * dpr);
  const H = (canvas.height = canvas.clientHeight * dpr);
  const colors = ['#FE2B65', '#FFF0D7', '#000000', '#FFC2D3', '#FFFFFF'];
  const parts = Array.from({ length: 160 }, () => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.3,
    y: H * 0.42,
    vx: (Math.random() - 0.5) * 22 * dpr,
    vy: (-Math.random() * 22 - 8) * dpr,
    w: (6 + Math.random() * 8) * dpr,
    h: (10 + Math.random() * 12) * dpr,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.4,
    color: colors[Math.floor(Math.random() * colors.length)],
    star: Math.random() < 0.18,
  }));
  const start = performance.now();
  let raf = 0;
  const frame = (now: number) => {
    const el = now - start;
    c.clearRect(0, 0, W, H);
    const fade = Math.max(0, 1 - Math.max(0, el - durationMs + 900) / 900);
    c.globalAlpha = fade;
    for (const p of parts) {
      p.vy += 0.55 * dpr;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.r);
      c.fillStyle = p.color;
      if (p.star) {
        const s = p.h;
        c.beginPath();
        c.moveTo(0, -s);
        c.quadraticCurveTo(0, 0, s, 0);
        c.quadraticCurveTo(0, 0, 0, s);
        c.quadraticCurveTo(0, 0, -s, 0);
        c.quadraticCurveTo(0, 0, 0, -s);
        c.fill();
      } else {
        c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 2);
      }
      c.restore();
    }
    if (el < durationMs) raf = requestAnimationFrame(frame);
    else c.clearRect(0, 0, W, H);
  };
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    c.clearRect(0, 0, W, H);
  };
}
