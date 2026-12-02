import { expect, test, type Page } from '@playwright/test';
import { API, AUTH, VISIBLE_MONEY, watchErrors } from './helpers';

// The API's DB is wiped when `npm run e2e` boots it; these run once, before the route screenshots.
test.describe.configure({ mode: 'serial' });

test.beforeAll(async ({ request }) => {
  for (const name of ['Conta A e2e', 'Conta B e2e']) {
    expect((await request.post(`${API}/accounts`, { headers: AUTH, data: { name, initialBalance: '1000.00' } })).status()).toBe(201);
  }
  expect((await request.post(`${API}/cards`, { headers: AUTH, data: { name: 'Cartão e2e', closingDay: 3, dueDay: 10, limit: null, initialDebt: '0.00' } })).status()).toBe(201);
});

let errors: ReturnType<typeof watchErrors>;
test.beforeEach(({ page }) => { errors = watchErrors(page); });
test.afterEach(() => errors.expectClean());

async function newTx(page: Page) {
  await page.goto('/movimentacoes');
  await page.getByRole('button', { name: 'Novo lançamento' }).click();
  const dialog = page.getByRole('dialog', { name: 'Novo lançamento' });
  await expect(dialog).toBeVisible();
  return dialog;
}

test('expense', async ({ page }) => {
  const dialog = await newTx(page);
  await dialog.getByLabel('Valor (R$)').fill('45,90');
  await dialog.getByLabel('Descrição').fill('Mercado e2e');
  await dialog.getByRole('button', { name: 'Salvar' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: /Mercado e2e/ })).toBeVisible();
});

test('card purchase in 3 installments', async ({ page, request }) => {
  const dialog = await newTx(page);
  await dialog.getByRole('radio', { name: 'Cartão' }).click();
  await dialog.getByLabel('Valor (R$)').fill('300,00');
  await dialog.getByLabel('Parcelas').click();
  await page.getByRole('option', { name: '3x', exact: true }).click();
  await dialog.getByLabel('Descrição').fill('Fone e2e');
  await expect(dialog.getByText(/^3x de /)).toBeVisible();
  await dialog.getByRole('button', { name: 'Salvar' }).click();
  await expect(dialog).toBeHidden();

  // One row per invoice: the three installments spread over the next months.
  const months = Array.from({ length: 4 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + i); return d.toISOString().slice(0, 7); });
  const rows = (await Promise.all(months.map(async (m) => (await request.get(`${API}/transactions?month=${m}`, { headers: AUTH })).json())))
    .flat().filter((t: { description: string }) => t.description === 'Fone e2e');
  expect(new Set(rows.map((t: { installmentNumber: number }) => t.installmentNumber))).toEqual(new Set([1, 2, 3]));
  expect(rows.every((t: { amount: string }) => t.amount === '100.00')).toBe(true);
});

test('transfer between two accounts', async ({ page }) => {
  const dialog = await newTx(page);
  await dialog.getByRole('radio', { name: 'Transferir' }).click();
  await dialog.getByLabel('Valor (R$)').fill('100,00');
  await expect(dialog.getByRole('combobox', { name: 'De' })).toContainText('Conta A e2e');
  await expect(dialog.getByRole('combobox', { name: 'Para' })).toContainText('Conta B e2e');
  await dialog.getByRole('button', { name: 'Salvar' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: /Conta A e2e → Conta B e2e/ })).toBeVisible();
});

test('mark a training today', async ({ page }) => {
  await page.goto('/treinos');
  const tap = page.getByRole('button', { name: /hoje/ }).first();
  await expect(tap).toBeEnabled();
  await expect(tap).toHaveAttribute('aria-pressed', 'false');
  await tap.click();
  await expect(tap).toHaveAttribute('aria-pressed', 'true');
});

test('privacy mode hides every money value', async ({ page }) => {
  const main = page.locator('main');
  await page.goto('/movimentacoes');
  await expect(page.getByRole('button', { name: /Mercado e2e/ })).toBeVisible();
  await expect(main).not.toContainText(VISIBLE_MONEY); // hideOnOpen defaults to on
  await page.getByRole('button', { name: 'Mostrar valores' }).click(); // no PIN or passkey: shows straight away
  await expect(main).toContainText(VISIBLE_MONEY); // proves the check below can fail
  await page.getByRole('button', { name: 'Ocultar valores' }).click();
  await expect(main).not.toContainText(VISIBLE_MONEY);
  await expect(main).toContainText('••••');

  await page.getByRole('link', { name: 'Metas' }).click(); // client-side: the mode lives in memory
  await expect(page).toHaveURL(/\/painel$/);
  await page.waitForLoadState('networkidle');
  await expect(main).not.toContainText(VISIBLE_MONEY);
});
