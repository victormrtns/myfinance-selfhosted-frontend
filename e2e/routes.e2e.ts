import { expect, test } from '@playwright/test';
import { watchErrors } from './helpers';

const ROUTES: [name: string, path: string][] = [
  ['painel', '/painel'],
  ['movimentacoes', '/movimentacoes'],
  ['orcamento', '/movimentacoes/orcamento'],
  ['reservas', '/reservas'],
  ['euro', '/reservas/euro'],
  ['aportes', '/reservas/aportes'],
  ['bitcoin', '/reservas/bitcoin'],
  ['treinos', '/treinos'],
  ['dieta', '/dieta'],
  ['corpo', '/corpo'],
  ['relatorios', '/relatorios'],
  ['relatorios-mes', '/relatorios?tab=mes'],
  ['relatorios-metas', '/relatorios?tab=metas'],
  ['medalhas', '/medalhas'],
  ['ajustes', '/config'],
  ['board', '/board'],
];

for (const [name, path] of ROUTES) {
  test(name, async ({ page }, info) => {
    const { expectClean } = watchErrors(page);
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('main h1, main h2').first()).toBeVisible();
    expect(page.url()).toContain(path); // no redirect to /login or /painel

    if (info.project.name === 'mobile') {
      const { scrollWidth, innerWidth } = await page.evaluate(() => ({ scrollWidth: document.scrollingElement!.scrollWidth, innerWidth: window.innerWidth }));
      expect(scrollWidth, `horizontal scroll on ${path}`).toBeLessThanOrEqual(innerWidth);
    }
    await page.screenshot({ path: `e2e/screenshots/${info.project.name}-${name}.png`, fullPage: true });
    expectClean();
  });
}
