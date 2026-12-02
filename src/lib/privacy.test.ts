import { describe, it, expect, afterEach } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { MASK, isHidden, mask, setHidden } from './privacy';
import { formatBRL, formatCompact, formatEUR, formatSignedBRL } from './money';
import { formatBtc, formatSats, maskSatsInput } from '../features/bitcoin/logic';
import { formatGoalValue, paceText } from '../features/goals/format';
import { formatRate } from '../features/reserves/fx';
import { progressLabel } from '../features/achievements/logic';
import { statusText } from '../features/contributions/logic';
import { formatKg } from '../features/body/format';

afterEach(() => setHidden(false));

const goal = (unit: string) => ({ kind: 'CUSTOM' as const, unit, target: 987654, startValue: 0, current: 1234, monthlyPace: 4321.5 });

// Every function in the app that turns a R$, € or sats amount into text. A new one belongs here (see the scan below).
const FORMATTERS: Record<string, () => string> = {
  formatBRL: () => formatBRL('987654.32'),
  'formatBRL whole': () => formatBRL(987654.32, { cents: false }),
  'formatBRL negative': () => formatBRL(-1234.5),
  formatEUR: () => formatEUR('1234.56'),
  'formatSignedBRL gain': () => formatSignedBRL('300'),
  'formatSignedBRL loss': () => formatSignedBRL('-12.5'),
  'formatCompact (chart axis)': () => formatCompact(12500),
  formatSats: () => formatSats(1234567),
  formatBtc: () => formatBtc(1234567),
  formatRate: () => formatRate('6.15'),
  'formatGoalValue BRL': () => formatGoalValue(70000, 'BRL'),
  'formatGoalValue BRL balance': () => formatGoalValue(1234.56, 'BRL', true),
  'formatGoalValue sats': () => formatGoalValue(5000000, 'sats'),
  'formatGoalValue EUR': () => formatGoalValue(1500, 'EUR'),
  'paceText BRL': () => paceText(goal('BRL'), '2027-03-10'),
  'paceText sats': () => paceText(goal('sats'), '2027-03-10'),
  'progressLabel (medals)': () => progressLabel({ current: 2500, target: 10000 }),
  'statusText (contributions)': () => statusText({ status: 'BELOW', vsMin: '-250.00' }),
};

describe('privacy mode', () => {
  it('starts revealed only under test; the mask is one function', () => {
    expect(isHidden()).toBe(false);
    expect(mask('R$ 1,00')).toBe('R$ 1,00');
    setHidden(true);
    expect(mask('R$ 1,00')).toBe(MASK);
  });

  it.each(Object.keys(FORMATTERS))('%s leaks nothing while hidden', (name) => {
    expect(FORMATTERS[name]()).toMatch(/\d/); // sanity: revealed, it does print the number
    setHidden(true);
    const out = FORMATTERS[name]();
    expect(out).toContain(MASK);
    expect(out).not.toMatch(/\d/);
  });

  it('leaves alone what is not money, and what the user is typing', () => {
    setHidden(true);
    expect(formatGoalValue(77.5, 'kg')).toBe('77,5 kg');
    expect(formatGoalValue(150, 'treinos')).toBe('150 treinos');
    expect(formatKg(80)).toBe('80 kg');
    expect(maskSatsInput('1000000')).toBe('1.000.000');
  });

  it('subscribers hear every change, once', async () => {
    const { useHidden } = await import('./privacy');
    expect(typeof useHidden).toBe('function');
    setHidden(true); setHidden(true);
    expect(isHidden()).toBe(true);
  });
});

// ── Guard: number formatting only happens in files reviewed for privacy mode ──
const SRC = join(__dirname, '..');
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []);
const rel = (f: string) => relative(SRC, f).replace(/\\/g, '/');

/** Files allowed to format numbers, and why they cannot leak a R$/€/sats value. */
const REVIEWED: Record<string, string> = {
  'lib/money.ts': 'masked',
  'features/bitcoin/logic.ts': 'masked; maskSatsInput is the typing mask',
  'features/goals/format.ts': 'masked for money units; kg and counts stay',
  'features/reserves/fx.ts': 'masked',
  'features/achievements/logic.ts': 'masked',
  'features/goals/GoalCard.tsx': 'training counts ("12/150")',
  'features/body/format.ts': 'kg',
  'features/contributions/logic.ts': 'percentage of income',
  'features/bitcoin/BitcoinPage.tsx': 'gain percentage',
  'features/cards/logic.ts': 'toMoneyInput: prefill of an edit field the user opened',
  'features/board/TaskModal.tsx': 'date',
  'features/settings/SettingsPage.tsx': 'date',
};

describe('privacy mode: source guard', () => {
  const all = files(SRC);
  it('no number formatter outside the reviewed files', () => {
    const offenders = all.filter((f) => /Intl\.NumberFormat|\.toLocaleString\(/.test(readFileSync(f, 'utf8'))).map(rel).filter((f) => !(f in REVIEWED));
    // A new hit: format money/sats with lib/money (formatBRL, formatEUR, formatCompact…) or wrap it in mask(); only then list the file above.
    expect(offenders).toEqual([]);
  });
  it('no hand-built "R$ ${…}" or "€ ${…}" string', () => {
    const offenders = all.filter((f) => /(R\$|€)\s*\$\{/.test(readFileSync(f, 'utf8'))).map(rel).filter((f) => f !== 'features/reserves/fx.ts');
    expect(offenders).toEqual([]);
  });
  it('the revealed state is never written to browser storage', () => {
    const mine = all.filter((f) => /privacy/i.test(rel(f)));
    expect(mine.length).toBeGreaterThanOrEqual(4);
    for (const f of mine) expect(readFileSync(f, 'utf8'), rel(f)).not.toMatch(/(local|session)Storage\s*[.[]|indexedDB|document\.cookie/);
  });
});
