import { describe, it, expect } from 'vitest';
import { orderBetween } from './reorder';

describe('orderBetween', () => {
  it('between two cards', () => expect(orderBetween(1, 2)).toBe(1.5));
  it('at the top', () => expect(orderBetween(undefined, 4)).toBe(3));
  it('at the bottom', () => expect(orderBetween(4, undefined)).toBe(5));
  it('empty column', () => expect(orderBetween()).toBe(1));
});
