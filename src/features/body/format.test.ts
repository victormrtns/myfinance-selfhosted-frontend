import { describe, it, expect } from 'vitest';
import { formatKg, formatPace } from './format';

describe('body format', () => {
  it('formatKg', () => {
    expect(formatKg(82.4)).toBe('82,4 kg');
    expect(formatKg(null)).toBe('—');
  });
  it('formatPace', () => {
    expect(formatPace(1.1667)).toBe('perca ~1,2 kg por mês');
    expect(formatPace(0)).toBe('meta atingida');
    expect(formatPace(null)).toBe('registre a primeira consulta');
  });
});
