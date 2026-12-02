import { expect, type Page } from '@playwright/test';

export const API = 'http://localhost:3210';
export const AUTH = { Authorization: 'Bearer e2e' };

/** Collects console errors and uncaught exceptions; call `expectClean()` at the end of a test. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  // New medals pop a modal over whatever is on screen: close it whenever it shows up.
  void page.addLocatorHandler(page.getByText('Medalha nova!'), () => page.getByRole('button', { name: 'Continuar' }).click());
  return { errors, expectClean: () => expect(errors, errors.join('\n')).toEqual([]) };
}

/** A currency/sats value written out with digits (masked values read "••••"). */
export const VISIBLE_MONEY = /(R\$|€)\s*[−+-]?\d|\d\s*sats/i;
