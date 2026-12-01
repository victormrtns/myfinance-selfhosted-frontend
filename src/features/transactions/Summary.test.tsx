import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { SummaryDto } from '../../api/types';
import { formatBRL } from '../../lib/money';
import { Summary } from './Summary';

const s: SummaryDto = { income: '5000.00', expense: '3000.00', reserved: '1250.00', net: '750.00', savingsRate: 0.25, byCategory: [], positiveMonthsStreak: 3 };
const text = (sum: SummaryDto) => renderToStaticMarkup(<Summary s={sum} />).replace(/<[^>]+>/g, ' ');

describe('Summary', () => {
  it('renders the four cards, savings line and streak', () => {
    const t = text(s);
    for (const [label, v] of [['Receitas', '5000'], ['Despesas', '3000'], ['Guardado', '1250'], ['Sobra', '750']]) {
      expect(t).toContain(label);
      expect(t).toContain(formatBRL(v));
    }
    expect(t).toContain('Você guardou 25% da renda');
    expect(t).toContain('3 meses no azul');
  });
  it('hides the savings line and streak when there is nothing to celebrate', () => {
    const t = text({ ...s, savingsRate: null, positiveMonthsStreak: 0 });
    expect(t).not.toContain('guardou');
    expect(t).not.toContain('no azul');
  });
});
