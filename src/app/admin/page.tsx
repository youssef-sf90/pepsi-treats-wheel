'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Wheel from '@/components/Wheel';
import { ICON_OPTIONS } from '@/components/Icon';
import { clearLog, loadConfig, loadLog, resetConfig, saveConfig, saveLog } from '@/lib/store';
import { dayKey, prizeStatuses } from '@/lib/engine';
import type { Config, IconName, Prize, Win } from '@/lib/types';

const uid = () => Math.random().toString(36).slice(2, 9);

export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState<Config | null>(null);
  const [draft, setDraft] = useState<Config | null>(null);
  const [log, setLog] = useState<Win[]>([]);
  const [now, setNow] = useState(() => new Date());
  const [flash, setFlash] = useState('');

  useEffect(() => {
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    const c = loadConfig();
    setSaved(c);
    setDraft(JSON.parse(JSON.stringify(c)));
    setLog(loadLog());
    try {
      if (sessionStorage.getItem('pepsi-wheel:admin') === '1') setAuthed(true);
    } catch {}
    const iv = window.setInterval(() => {
      setNow(new Date());
      setLog(loadLog());
    }, 15_000);
    return () => window.clearInterval(iv);
  }, []);

  const dirty = useMemo(() => JSON.stringify(saved) !== JSON.stringify(draft), [saved, draft]);

  if (!saved || !draft) return null;

  if (!authed) {
    const submit = () => {
      if (pin === saved.settings.pin) {
        setAuthed(true);
        try {
          sessionStorage.setItem('pepsi-wheel:admin', '1');
        } catch {}
      } else {
        setErr('Wrong PIN');
        setPin('');
      }
    };
    return (
      <div className="pin-wrap">
        <div className="pin-box">
          <img src="/brand/pepsi-logo-pink.svg" alt="" width={72} />
          <h2 style={{ margin: '12px 0 0' }}>Admin</h2>
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              setErr('');
            }}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
          />
          <div className="err">{err}</div>
          <div className="row" style={{ justifyContent: 'center', marginTop: 8 }}>
            <Link href="/" className="btn" style={{ textDecoration: 'none', padding: '12px 18px', borderRadius: 12, background: '#f3e7d4', color: '#3b2d1b', fontWeight: 700 }}>
              Back
            </Link>
            <button onClick={submit} style={{ padding: '12px 22px', borderRadius: 12, border: 0, background: '#FE2B65', color: '#fff', fontWeight: 700, fontSize: 16 }}>
              Enter
            </button>
          </div>
        </div>
      </div>
    );
  }

  const set = (fn: (c: Config) => void) => {
    const next = JSON.parse(JSON.stringify(draft)) as Config;
    fn(next);
    setDraft(next);
  };
  const setPrize = (id: string, patch: Partial<Prize>) =>
    set((c) => {
      const p = c.prizes.find((x) => x.id === id);
      if (p) Object.assign(p, patch);
    });

  const notify = (m: string) => {
    setFlash(m);
    window.setTimeout(() => setFlash(''), 2500);
  };

  const save = () => {
    saveConfig(draft);
    setSaved(JSON.parse(JSON.stringify(draft)));
    notify('Saved');
  };

  const statuses = prizeStatuses(saved, log, now);
  const totalOdds = draft.prizes.reduce((a, p) => a + (p.odds > 0 ? p.odds : 0), 0);
  const onWheel = new Set(draft.slices.map((s) => s.prizeId));
  const hasUnlimitedOnWheel = draft.prizes.some((p) => onWheel.has(p.id) && p.dailyCap == null && p.totalCap == null && p.odds > 0);
  const today = dayKey(now);
  const spinsToday = log.filter((w) => w.day === today).length;

  const exportCsv = () => {
    const rows = [['date', 'time', 'prize'], ...log.map((w) => {
      const d = new Date(w.ts);
      return [w.day, d.toLocaleTimeString('en-GB'), w.nameEn];
    })];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `pepsi-wheel-wins-${today}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const capInput = (value: number | null, onChange: (v: number | null) => void) => (
    <input
      className="num"
      type="number"
      min={0}
      inputMode="numeric"
      placeholder="∞"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value === '' ? null : Math.max(0, Math.floor(Number(e.target.value))))}
    />
  );

  const reasonTag = (r: string) => {
    if (r === '') return <span className="tag ok">Available</span>;
    if (r === 'paced') return <span className="tag warn">Next one unlocks later</span>;
    if (r === 'daily') return <span className="tag bad">Done for today</span>;
    if (r === 'total') return <span className="tag bad">All given out</span>;
    return <span className="tag warn">Odds 0 (off)</span>;
  };

  return (
    <div className="admin">
      <div className="row">
        <img src="/brand/pepsi-logo-pink.svg" alt="" width={52} />
        <h1>Wheel admin</h1>
        <div className="spacer" />
        <Link href="/" className="btn primary" style={{ textDecoration: 'none' }}>
          Back to wheel
        </Link>
      </div>

      {/* ---------- live status ---------- */}
      <section className="card">
        <h2>Today ({today})</h2>
        <p className="sub">
          {spinsToday} spin{spinsToday === 1 ? '' : 's'} today · {log.length} in total. Counts use this iPad&apos;s clock and reset at midnight.
        </p>
        <table>
          <thead>
            <tr>
              <th>Prize</th>
              <th>Today</th>
              <th>Allowed now</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {statuses.map((s) => (
              <tr key={s.prize.id}>
                <td>{s.prize.nameEn}</td>
                <td>
                  {s.today}
                  {s.prize.dailyCap != null ? ` / ${s.prize.dailyCap}` : ''}
                </td>
                <td>{s.allowedNow ?? '∞'}</td>
                <td>
                  {s.total}
                  {s.prize.totalCap != null ? ` / ${s.prize.totalCap}` : ''}
                </td>
                <td>{reasonTag(s.reason)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* ---------- prizes ---------- */}
      <section className="card">
        <h2>Prizes &amp; odds</h2>
        <p className="sub">
          Odds are relative and shown as a %. Leave a cap empty for unlimited. When a prize hits its cap, its chance moves to the prizes still available, so
          every spin still wins.
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>English name</th>
                <th>Arabic name</th>
                <th>Icon</th>
                <th>Odds</th>
                <th>Daily cap</th>
                <th>Total cap</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {draft.prizes.map((p) => (
                <tr key={p.id}>
                  <td style={{ minWidth: 170 }}>
                    <input value={p.nameEn} onChange={(e) => setPrize(p.id, { nameEn: e.target.value })} />
                  </td>
                  <td style={{ minWidth: 170 }}>
                    <input className="rtl" dir="rtl" value={p.nameAr} onChange={(e) => setPrize(p.id, { nameAr: e.target.value })} />
                  </td>
                  <td>
                    <select style={{ minWidth: 130 }} value={p.icon} onChange={(e) => setPrize(p.id, { icon: e.target.value as IconName })}>
                      {ICON_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      className="num"
                      type="number"
                      min={0}
                      step="any"
                      inputMode="decimal"
                      value={p.odds}
                      onChange={(e) => setPrize(p.id, { odds: Math.max(0, Number(e.target.value) || 0) })}
                    />
                    <div className="pct">{totalOdds > 0 ? ((Math.max(0, p.odds) / totalOdds) * 100).toFixed(1) : '0'}%</div>
                  </td>
                  <td>{capInput(p.dailyCap, (v) => setPrize(p.id, { dailyCap: v }))}</td>
                  <td>{capInput(p.totalCap, (v) => setPrize(p.id, { totalCap: v }))}</td>
                  <td>
                    <button
                      className="btn danger icon"
                      title="Delete prize"
                      onClick={() => {
                        const used = draft.slices.filter((s) => s.prizeId === p.id).length;
                        if (!confirm(`Delete "${p.nameEn}"?${used ? ` It will also be removed from ${used} wheel slice(s).` : ''}`)) return;
                        set((c) => {
                          c.prizes = c.prizes.filter((x) => x.id !== p.id);
                          c.slices = c.slices.filter((s) => s.prizeId !== p.id);
                        });
                      }}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <button
            className="btn"
            onClick={() =>
              set((c) => {
                c.prizes.push({ id: uid(), nameEn: 'New prize', nameAr: 'جائزة جديدة', icon: 'gift', odds: 10, dailyCap: null, totalCap: null });
              })
            }
          >
            + Add prize
          </button>
          <button
            className="btn"
            onClick={() =>
              set((c) => {
                const id = uid();
                c.prizes.push({ id, nameEn: 'Try again', nameAr: 'جرّب مرة ثانية', icon: 'retry', odds: 10, dailyCap: null, totalCap: null });
                c.slices.push({ id: uid(), prizeId: id });
              })
            }
          >
            + Add &ldquo;Try again&rdquo;
          </button>
        </div>
        {!hasUnlimitedOnWheel && (
          <div className="warnbox">
            No unlimited prize is on the wheel. Once the capped prizes run out, the wheel will still give one of them away so that every spin wins. Keep at
            least one unlimited prize (like merch) on the wheel.
          </div>
        )}
      </section>

      {/* ---------- wheel layout ---------- */}
      <section className="card">
        <h2>Wheel slices</h2>
        <p className="sub">Choose what sits on each slice, clockwise from the pointer. A prize can sit on more than one slice; its odds stay the same.</p>
        <div className="row" style={{ alignItems: 'flex-start', gap: 24 }}>
          <div style={{ flex: 1, minWidth: 280 }}>
            <table>
              <tbody>
                {draft.slices.map((s, i) => (
                  <tr key={s.id}>
                    <td style={{ width: 40, color: '#7a6a55', fontWeight: 700 }}>{i + 1}</td>
                    <td>
                      <select
                        value={s.prizeId}
                        onChange={(e) =>
                          set((c) => {
                            c.slices[i].prizeId = e.target.value;
                          })
                        }
                      >
                        {draft.prizes.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nameEn}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ whiteSpace: 'nowrap', width: 1 }}>
                      <button
                        className="btn icon"
                        disabled={i === 0}
                        onClick={() =>
                          set((c) => {
                            [c.slices[i - 1], c.slices[i]] = [c.slices[i], c.slices[i - 1]];
                          })
                        }
                      >
                        ↑
                      </button>{' '}
                      <button
                        className="btn icon"
                        disabled={i === draft.slices.length - 1}
                        onClick={() =>
                          set((c) => {
                            [c.slices[i + 1], c.slices[i]] = [c.slices[i], c.slices[i + 1]];
                          })
                        }
                      >
                        ↓
                      </button>{' '}
                      <button
                        className="btn danger icon"
                        disabled={draft.slices.length <= 2}
                        onClick={() =>
                          set((c) => {
                            c.slices.splice(i, 1);
                          })
                        }
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button
              className="btn"
              style={{ marginTop: 12 }}
              disabled={draft.prizes.length === 0 || draft.slices.length >= 16}
              onClick={() =>
                set((c) => {
                  c.slices.push({ id: uid(), prizeId: c.prizes[0].id });
                })
              }
            >
              + Add slice
            </button>
            {draft.prizes.some((p) => !onWheel.has(p.id)) && (
              <div className="warnbox">
                Not on the wheel (can&apos;t be won): {draft.prizes.filter((p) => !onWheel.has(p.id)).map((p) => p.nameEn).join(', ')}
              </div>
            )}
          </div>
          <div className="preview">
            <Wheel config={draft} lang="en" />
          </div>
        </div>
      </section>

      {/* ---------- settings ---------- */}
      <section className="card">
        <h2>Settings</h2>
        <div className="grid" style={{ marginTop: 12 }}>
          <label className="field">
            <span>
              <input
                type="checkbox"
                checked={draft.settings.pacing}
                onChange={(e) => set((c) => void (c.settings.pacing = e.target.checked))}
                style={{ verticalAlign: 'middle', marginInlineEnd: 8 }}
              />
              Pace capped prizes through the day
            </span>
            <span className="pct">Spreads each daily cap evenly between opening and closing time.</span>
          </label>
          <label className="field">
            Opening time
            <input type="time" value={draft.settings.openTime} onChange={(e) => set((c) => void (c.settings.openTime = e.target.value))} />
          </label>
          <label className="field">
            Closing time
            <input type="time" value={draft.settings.closeTime} onChange={(e) => set((c) => void (c.settings.closeTime = e.target.value))} />
          </label>
          <label className="field">
            Start screen language
            <select value={draft.settings.defaultLang} onChange={(e) => set((c) => void (c.settings.defaultLang = e.target.value as 'ar' | 'en'))}>
              <option value="ar">Arabic</option>
              <option value="en">English</option>
            </select>
          </label>
          <label className="field">
            Result screen time (seconds)
            <input
              type="number"
              min={5}
              value={draft.settings.resultSeconds}
              onChange={(e) => set((c) => void (c.settings.resultSeconds = Math.max(5, Number(e.target.value) || 20)))}
            />
          </label>
          <label className="field">
            Admin PIN
            <input
              inputMode="numeric"
              value={draft.settings.pin}
              onChange={(e) => set((c) => void (c.settings.pin = e.target.value.replace(/\s/g, '')))}
            />
          </label>
          <label className="field">
            <span>
              <input
                type="checkbox"
                checked={draft.settings.sound}
                onChange={(e) => set((c) => void (c.settings.sound = e.target.checked))}
                style={{ verticalAlign: 'middle', marginInlineEnd: 8 }}
              />
              Sound effects
            </span>
          </label>
          <label className="field">
            <span>
              <input
                type="checkbox"
                checked={draft.settings.showLabels}
                onChange={(e) => set((c) => void (c.settings.showLabels = e.target.checked))}
                style={{ verticalAlign: 'middle', marginInlineEnd: 8 }}
              />
              Show prize names on slices
            </span>
          </label>
        </div>
      </section>

      {/* ---------- data ---------- */}
      <section className="card">
        <h2>Data</h2>
        <p className="sub">Wins are stored on this iPad only. Export before clearing Safari data or changing devices.</p>
        <div className="row">
          <button className="btn" onClick={exportCsv} disabled={log.length === 0}>
            Export wins (CSV)
          </button>
          <button
            className="btn danger"
            onClick={() => {
              if (!confirm("Reset today's counts? Today's wins are removed from the log (export first if you need them).")) return;
              const next = loadLog().filter((w) => w.day !== today);
              saveLog(next);
              setLog(next);
              notify("Today's counts reset");
            }}
          >
            Reset today&apos;s counts
          </button>
          <button
            className="btn danger"
            onClick={() => {
              if (!confirm('Reset ALL counts for the whole event? This cannot be undone. Export the CSV first if you need it.')) return;
              clearLog();
              setLog([]);
              notify('All counts reset');
            }}
          >
            Reset all counts
          </button>
          <button
            className="btn danger"
            onClick={() => {
              if (!confirm('Restore the original prizes, wheel and settings? Win counts are kept.')) return;
              const c = resetConfig();
              setSaved(c);
              setDraft(JSON.parse(JSON.stringify(c)));
              notify('Defaults restored');
            }}
          >
            Restore default setup
          </button>
        </div>
      </section>

      {(dirty || flash) && (
        <div className="savebar">
          {flash ? (
            <strong>{flash} ✓</strong>
          ) : (
            <>
              <span>Unsaved changes</span>
              <button className="btn" onClick={() => setDraft(JSON.parse(JSON.stringify(saved)))}>
                Discard
              </button>
              <button className="btn primary" onClick={save} disabled={draft.slices.length < 2 || !draft.settings.pin}>
                Save changes
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
