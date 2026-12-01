import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { Badge, Button, Card, DatePicker, EmptyState, ErrorState, Field, IconButton, Input, Modal, Select, Skeleton } from '../../components/ui';
import type { InvoiceDto, TransactionDto } from '../../api/types';
import { useToastContext } from '../../context/ToastContext';
import { todayLocal } from '../../lib/dates';
import { formatBRL, parseMoneyInput } from '../../lib/money';
import { formatDay } from '../body/format';
import { useReserves } from '../reserves/api';
import { apiMessage, useAccounts, useCategories } from '../transactions/api';
import { monthTitle } from '../transactions/logic';
import { TxModal } from '../transactions/TxModal';
import { TxRow } from '../transactions/TxRow';
import { useCards, useInvoice, useInvoices, usePayInvoice, useUndoPayment } from './api';
import { STATUS_CHIP, invoiceMonthFor, paidOnTime, paymentDefault } from './logic';

function PayModal({ cardId, invoice, onClose }: { cardId: string; invoice: InvoiceDto; onClose(): void }) {
  const pay = usePayInvoice();
  const toast = useToastContext();
  const accounts = (useAccounts().data ?? []).filter((a) => !a.archived);
  const [accountId, setAccountId] = useState('');
  const [amount, setAmount] = useState(() => paymentDefault(invoice));
  const [date, setDate] = useState(todayLocal);
  const from = accountId || accounts[0]?.id || '';
  const parsed = parseMoneyInput(amount);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!parsed || !from) return;
    pay.mutate({ cardId, month: invoice.month, fromAccountId: from, amount: parsed, date }, {
      onSuccess: () => {
        toast.success(paidOnTime(date, parsed, invoice) ? 'Fatura paga em dia!' : 'Pagamento registrado');
        onClose();
      },
    });
  };
  return (
    <Modal isOpen onClose={onClose} title={`Pagar fatura de ${monthTitle(invoice.month)}`} dismissible={!pay.isPending}>
      <form className="space-y-4" onSubmit={submit}>
        <Field label="Conta de origem">
          <Select value={from} onChange={setAccountId} placeholder="Escolha a conta" options={accounts.map((a) => ({ value: a.id, label: `${a.name} · ${formatBRL(a.balance)}` }))} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Valor (R$)" hint={`A pagar: ${formatBRL(invoice.amountDue)}`} error={amount && !parsed ? 'Valor inválido' : undefined}>
            <Input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
          <Field label="Data"><DatePicker value={date} onChange={setDate} /></Field>
        </div>
        {pay.error && <p role="alert" className="text-sm text-negative">{apiMessage(pay.error, 'Não deu para pagar. Tente de novo.')}</p>}
        <Button type="submit" fullWidth isLoading={pay.isPending} disabled={!parsed || !from}>Pagar</Button>
      </form>
    </Modal>
  );
}

const Line = ({ label, value, strong }: { label: string; value: string; strong?: boolean }) => (
  <div className="flex justify-between gap-3 text-sm">
    <span className="text-content-secondary">{label}</span>
    <span className={`tabular-nums ${strong ? 'text-base font-bold' : 'font-medium'}`}>{value}</span>
  </div>
);

export default function InvoicePage() {
  const { id = '' } = useParams();
  const card = useCards().data?.find((c) => c.id === id);
  const invoices = useInvoices(id);
  const accounts = useAccounts();
  const categories = useCategories();
  const spain = useReserves().data?.find((r) => r.currency === 'BRL');
  const undoPayment = useUndoPayment();
  const [picked, setPicked] = useState<string>();
  const [paying, setPaying] = useState(false);
  const [editing, setEditing] = useState<TransactionDto | null>(null);

  const list = invoices.data ?? [];
  const current = card && invoiceMonthFor(todayLocal(), card.closingDay);
  const month = picked ?? (list.some((i) => i.month === current) ? current : list[list.length - 1]?.month);
  const idx = list.findIndex((i) => i.month === month);
  const detail = useInvoice(id, month);
  const inv = detail.data ?? list[idx];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Link to="/movimentacoes" aria-label="Voltar" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface-sunken">
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </Link>
        <h1 className="truncate text-2xl font-bold">{card?.name ?? detail.data?.cardName ?? 'Fatura'}</h1>
      </div>

      {invoices.isError && <ErrorState title="Não deu para carregar as faturas" onRetry={() => invoices.refetch()} retryLabel="Tentar de novo" />}
      {invoices.isLoading && <Skeleton className="h-48" />}
      {invoices.data && list.length === 0 && <EmptyState title="Nenhuma fatura ainda" description="Lance uma compra neste cartão para abrir a primeira." />}

      {inv && (
        <>
          <div className="flex items-center justify-between rounded-2xl bg-surface-sunken p-1">
            <IconButton icon={ChevronLeft} label="Fatura anterior" disabled={idx <= 0} onClick={() => setPicked(list[idx - 1].month)} />
            <span className="font-semibold" aria-live="polite">{monthTitle(inv.month)}</span>
            <IconButton icon={ChevronRight} label="Próxima fatura" disabled={idx < 0 || idx >= list.length - 1} onClick={() => setPicked(list[idx + 1].month)} />
          </div>

          <Card className="space-y-2">
            <div className="flex items-center justify-between">
              <Badge tone={STATUS_CHIP[inv.status].tone}>{STATUS_CHIP[inv.status].label}</Badge>
              <span className="text-xs text-content-secondary">{formatDay(inv.periodStart)} – {formatDay(inv.periodEnd)}</span>
            </div>
            <Line label="Fechamento" value={formatDay(inv.closingDate)} />
            <Line label="Vencimento" value={formatDay(inv.dueDate)} />
            <Line label="Saldo anterior" value={formatBRL(inv.previousBalance)} />
            <Line label="Compras" value={formatBRL(inv.purchases)} />
            <Line label="Pagamentos" value={formatBRL(inv.payments)} />
            <Line label="Valor a pagar" value={formatBRL(inv.amountDue)} strong />
            {Number(inv.amountDue) > 0 && <Button fullWidth onClick={() => setPaying(true)}>Pagar fatura</Button>}
          </Card>

          <Card className="space-y-1">
            {!detail.data && <Skeleton className="h-24" />}
            {detail.data?.items.length === 0 && <EmptyState title="Nada nesta fatura" />}
            <ul>
              {detail.data?.items.map((t) => (
                <TxRow key={t.id} t={t} reserveName={spain?.name ?? 'Reserva Espanha'} onOpen={() => (t.kind === 'CARD_PAYMENT' ? undoPayment(t) : setEditing(t))} />
              ))}
            </ul>
          </Card>
        </>
      )}

      {paying && inv && <PayModal cardId={id} invoice={inv} onClose={() => setPaying(false)} />}
      {editing && <TxModal tx={editing} accounts={accounts.data ?? []} categories={categories.data ?? []} reserveId={spain?.id} onClose={() => setEditing(null)} />}
    </div>
  );
}
