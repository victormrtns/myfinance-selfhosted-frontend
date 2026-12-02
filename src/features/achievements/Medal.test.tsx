import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Achievement } from './api';
import { Medal } from './AchievementsPage';

const medal = (over: Partial<Achievement>): Achievement => ({
  code: 'espanha-vamonos', group: 'Rumo à Espanha', tier: 'LENDARIA', glyph: '70k', name: '¡Vámonos!', rule: 'Meta de R$ 70.000 batida',
  unlockedAt: null, seenAt: null, progress: null, available: true, count: 0, repeatable: false, secret: false, ...over,
});
const html = (m: Achievement) => renderToStaticMarkup(<Medal medal={m} />);

describe('Medal', () => {
  it('unlocked: tier face, ring and glyph colours (legendary = brand red, gold ring, white glyph)', () => {
    const out = html(medal({ unlockedAt: '2027-06-30T12:00:00.000Z' }));
    expect(out).toContain('background-color:#A50F25');
    expect(out).toContain('border-color:#F2B705');
    expect(out).toContain('color:#FFFFFF');
    expect(out).toContain('70k');
    expect(html(medal({ tier: 'BRONZE', unlockedAt: '2027-06-30T12:00:00.000Z' }))).toContain('background-color:#C98A55;border-color:#8A5224');
  });
  it('earned again: "x3" on the medal, never on a locked one or on the first time', () => {
    const at = '2027-06-30T12:00:00.000Z';
    expect(html(medal({ unlockedAt: at, count: 3, repeatable: true }))).toContain('x3');
    expect(html(medal({ unlockedAt: at, count: 1, repeatable: true }))).not.toContain('x1');
    expect(html(medal({ count: 3, repeatable: true }))).not.toContain('x3');
  });
  it('locked: grey, no tier colour; unavailable: dashed', () => {
    const locked = html(medal({}));
    expect(locked).not.toContain('style=');
    expect(locked).toContain('bg-surface-sunken');
    expect(locked).not.toContain('border-dashed');
    expect(html(medal({ available: false }))).toContain('border-dashed');
  });
});
