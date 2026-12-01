import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../../api/client';
import { Card } from '../../components/ui';
import { formatBRL, formatSignedBRL } from '../../lib/money';
import { gainTone, isEmpty, pctText, type PortfolioDto, type PortfolioSide } from './logic';

// ['portfolio'] is refetched after every successful mutation (see lib/queryClient): BTC and reserve writes both move it.
export const usePortfolio = () => useQuery({ queryKey: ['portfolio'], queryFn: () => apiFetch<PortfolioDto>('/portfolio/summary') });

function Side({ label, side }: { label: string; side: PortfolioSide }) {
  return (
    <div className="min-w-0 rounded-xl bg-surface-sunken px-3 py-2">
      <p className="text-xs font-semibold text-content-secondary">{label}</p>
      <p className="truncate font-semibold tabular-nums">{side.valueBrl === null ? '—' : formatBRL(side.valueBrl)}</p>
      <p className={`text-xs font-semibold tabular-nums ${gainTone(side.gainBrl)}`}>{pctText(side.gainPct) || ' '}</p>
    </div>
  );
}

/** BTC + euro together: paid, worth today and the change. With `to`, the whole card is a link (Painel). */
export function PortfolioCard({ to }: { to?: string }) {
  const { data: p } = usePortfolio();
  if (!p || isEmpty(p)) return null;
  const pct = pctText(p.gainPct);
  const card = (
    <Card interactive={!!to} className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold text-content-secondary">Portfólio · Bitcoin + euro</p>
        {p.stale && <p className="text-xs text-content-tertiary">cotação desatualizada</p>}
      </div>
      <div>
        <p className="font-rounded text-3xl font-bold tabular-nums">{p.valueBrl === null ? '—' : formatBRL(p.valueBrl)}</p>
        <p className="text-sm text-content-secondary">
          Pago {formatBRL(p.paidBrl)}
          {p.gainBrl !== null && <span className={`font-semibold ${gainTone(p.gainBrl)}`}> · {formatSignedBRL(p.gainBrl)}{pct && ` (${pct})`}</span>}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {p.btc.sats > 0 && <Side label="Bitcoin" side={p.btc} />}
        {Number(p.eur.eur) > 0 && <Side label="Euro" side={p.eur} />}
      </div>
      {p.neutralBrl !== null && Number(p.neutralBrl) > 0 && (
        <p className="text-xs text-content-secondary">{formatBRL(p.neutralBrl)} em BTC sem preço de compra entram na cotação de hoje, sem ganho nem perda.</p>
      )}
    </Card>
  );
  return to ? <Link to={to} className="block">{card}</Link> : card;
}
