import { describe, it, expect } from 'vitest';
import { formatBtc, formatSats, hodlStreak, maskSatsInput, parseSatsInput } from './logic';

describe('bitcoin logic', () => {
  it('formats sats and BTC', () => {
    expect(formatSats(5_000_000)).toBe('5.000.000');
    expect(formatBtc(5_000_000)).toBe('0,05000000');
    expect(formatBtc(123_456_789)).toBe('1,23456789');
    expect(formatBtc(0)).toBe('0,00000000');
  });
  it('parses and masks sats input', () => {
    expect(parseSatsInput('1.000.000')).toBe(1_000_000);
    expect(parseSatsInput(' 25 000 ')).toBe(25_000);
    expect(parseSatsInput('0')).toBeNull();
    expect(parseSatsInput('1,5')).toBeNull();
    expect(parseSatsInput('-10')).toBeNull();
    expect(parseSatsInput('')).toBeNull();
    expect(maskSatsInput('1234567')).toBe('1.234.567');
    expect(maskSatsInput('12a.3')).toBe('123');
    expect(maskSatsInput('')).toBe('');
  });
  it('hodl streak counts consecutive positive months', () => {
    const e = (date: string, sats: number) => ({ date, sats });
    const today = '2027-03-10';
    expect(hodlStreak([], today)).toBe(0);
    // March not yet bought: streak runs through February
    expect(hodlStreak([e('2027-01-05', 100), e('2027-02-05', 100)], today)).toBe(2);
    expect(hodlStreak([e('2027-01-05', 100), e('2027-02-05', 100), e('2027-03-01', 1)], today)).toBe(3);
    // a net-negative month breaks it
    expect(hodlStreak([e('2026-12-05', 100), e('2027-01-05', 100), e('2027-01-20', -200), e('2027-02-05', 100)], today)).toBe(1);
    // gap of a month: only the latest run counts; year wrap works
    expect(hodlStreak([e('2026-11-05', 100), e('2026-12-05', 100), e('2027-01-05', 100), e('2027-02-05', 100)], today)).toBe(4);
    expect(hodlStreak([e('2027-01-05', 100)], today)).toBe(0);
  });
});
