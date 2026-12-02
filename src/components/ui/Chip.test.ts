import { describe, it, expect } from 'vitest';
import { onFill } from './Chip';

describe('onFill', () => {
  it('picks dark text on light fills and white on dark ones', () => {
    expect(onFill('#F2B705')).toBe('text-gray-950'); // gold
    expect(onFill('#FFFFFF')).toBe('text-gray-950');
    expect(onFill('#A50F25')).toBe('text-white'); // brand
    expect(onFill('#6B6B78')).toBe('text-white'); // default category gray
    expect(onFill('#000000')).toBe('text-white');
  });
});
