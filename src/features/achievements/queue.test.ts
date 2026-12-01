import { describe, it, expect } from 'vitest';
import type { Achievement } from './api';
import { enqueue } from './queue';

const a = (code: string): Achievement => ({
  code, group: 'G', tier: 'BRONZE', glyph: 'x', name: code, rule: '', unlockedAt: '2026-12-01T00:00:00Z', seenAt: null, progress: null, available: true,
});

describe('enqueue', () => {
  it('queues every unseen medal in order on app open', () => {
    expect(enqueue([], [a('a'), a('b')], new Set()).map((m) => m.code)).toEqual(['a', 'b']);
  });
  it('appends only medals not already queued (refetch after a mutation)', () => {
    const q = [a('a')];
    expect(enqueue(q, [a('a'), a('c')], new Set()).map((m) => m.code)).toEqual(['a', 'c']);
  });
  it('skips medals already closed in this session while the seen call is in flight', () => {
    expect(enqueue([], [a('a'), a('b')], new Set(['a'])).map((m) => m.code)).toEqual(['b']);
  });
  it('returns the same array when nothing is new', () => {
    const q = [a('a')];
    expect(enqueue(q, [a('a')], new Set())).toBe(q);
    expect(enqueue(q, [], new Set())).toBe(q);
  });
});
