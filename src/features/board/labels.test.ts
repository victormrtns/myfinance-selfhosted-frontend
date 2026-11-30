import { describe, it, expect } from 'vitest';
import { COLUMNS, DIFFICULTY_LABEL, PRIORITY_LABEL, sprintRange } from './labels';

describe('board labels', () => {
  it('has the five columns in order', () => {
    expect(COLUMNS.map((c) => c.label)).toEqual(['Backlog', 'A fazer', 'Fazendo', 'Revisão', 'Feito']);
  });
  it('labels', () => {
    expect(DIFFICULTY_LABEL.DIFICIL).toBe('Difícil');
    expect(PRIORITY_LABEL.CRITICA).toBe('Crítica');
  });
  it('sprint range', () => {
    expect(sprintRange('2026-12-01', '2026-12-07')).toBe('1 a 7 de dezembro');
    expect(sprintRange('2026-12-29', '2027-01-04')).toBe('29 de dezembro a 4 de janeiro');
  });
});
