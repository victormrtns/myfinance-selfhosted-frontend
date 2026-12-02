import { describe, it, expect } from 'vitest';
import { parseMargin, previewKcal, statusLabel } from './nutrition';

const egg = { kcal100g: 146, unitGrams: 50 } as const;

describe('nutrition', () => {
  it('previews by grams and by unit', () => {
    expect(previewKcal(egg, 'grams', 100)).toBe(146);
    expect(previewKcal(egg, 'units', 2)).toBe(146);
    expect(previewKcal({ kcal100g: 128, unitGrams: null }, 'units', 2)).toBeNull();
  });
  it('status labels', () => {
    expect(statusLabel('IN')).toBe('Dentro da dieta');
    expect(statusLabel('IN_PROGRESS')).toBe('Em andamento');
    expect(statusLabel('NO_TARGET')).toBe('Sem meta de kcal');
  });
  it('parses the diet margin', () => {
    expect(parseMargin('7,5')).toBe(7.5);
    expect(parseMargin('0')).toBe(0);
    expect(parseMargin('')).toBeNull();
    expect(parseMargin('31')).toBeNull();
    expect(parseMargin('-1')).toBeNull();
  });
});
