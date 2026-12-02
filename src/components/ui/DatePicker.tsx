import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { todayLocal, addDays } from '../../lib/dates';
import { Modal } from './Modal';
import { Button } from './Button';
import { buildMonthGrid, formatBR } from './calendar';
import { cn } from './cn';

export interface DatePickerProps {
  /** 'YYYY-MM-DD' or '' when empty. */
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  /** Shows a "Limpar" action (optional fields). */
  clearable?: boolean;
  placeholder?: string;
  label?: string;
  id?: string;
  disabled?: boolean;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
}

const WEEK = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const monthFmt = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayFmt = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const utc = (d: string) => new Date(`${d}T00:00:00Z`);
const KEY_STEP: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

/** Button showing the date that opens a pt-BR month calendar (bottom sheet on phones). */
export function DatePicker({ value, onChange, min, max, clearable, placeholder = 'Selecionar data', label = 'Escolher data', id, disabled, ...aria }: DatePickerProps) {
  const today = todayLocal();
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(value || today);
  const gridRef = useRef<HTMLDivElement>(null);
  const [y, m] = focused.split('-').map(Number);
  const cells = buildMonthGrid(y, m);
  const out = (d: string) => (!!min && d < min) || (!!max && d > max);

  useEffect(() => {
    if (open) gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)?.focus();
  }, [open, focused]);

  const show = () => { setFocused(value || (max && today > max ? max : today)); setOpen(true); };
  const pick = (d: string) => { onChange(d); setOpen(false); };
  const shiftMonth = (n: number) => {
    const d = utc(focused);
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + n);
    setFocused(d.toISOString().slice(0, 10));
  };
  const onKey = (e: KeyboardEvent) => {
    const step = KEY_STEP[e.key];
    if (!step) return;
    e.preventDefault();
    setFocused(addDays(focused, step));
  };

  return (
    <>
      <button
        type="button" id={id} disabled={disabled} onClick={show} {...aria}
        aria-haspopup="dialog" aria-label={value ? `${label}: ${formatBR(value)}` : label}
        className={cn(
          'flex h-11 w-full items-center gap-2 rounded-lg border border-line-control bg-surface-elevated px-3.5 text-left text-control text-content',
          'hover:border-content-tertiary focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/15',
          'disabled:bg-surface-sunken disabled:text-content-tertiary aria-[invalid=true]:border-negative',
        )}
      >
        <CalendarDays className="h-[18px] w-[18px] shrink-0 text-content-tertiary" aria-hidden="true" />
        <span className={cn('truncate tabular-nums', !value && 'text-content-tertiary')}>
          {value ? (value === today ? 'Hoje' : formatBR(value)) : placeholder}
        </span>
      </button>
      <Modal
        isOpen={open} onClose={() => setOpen(false)} title={label} size="sm"
        footer={
          <>
            {clearable && value && <Button variant="ghost" onClick={() => pick('')} fullWidth>Limpar</Button>}
            {!out(today) && <Button variant="secondary" onClick={() => pick(today)} fullWidth>Hoje</Button>}
          </>
        }
      >
        <div className="flex items-center justify-between pb-2">
          <button type="button" onClick={() => shiftMonth(-1)} aria-label="Mês anterior" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface-sunken">
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <p className="font-semibold capitalize" aria-live="polite">{monthFmt.format(utc(focused))}</p>
          <button type="button" onClick={() => shiftMonth(1)} aria-label="Próximo mês" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface-sunken">
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div role="grid" ref={gridRef} onKeyDown={onKey} className="grid grid-cols-7 gap-y-1 text-center">
          {WEEK.map((w) => <span key={w} role="columnheader" className="pb-1 text-xs font-medium text-content-tertiary">{w}</span>)}
          {cells.map(({ date, inMonth }) => {
            const selected = date === value;
            return (
              <button
                key={date} type="button" data-date={date} disabled={out(date)} onClick={() => pick(date)}
                tabIndex={date === focused ? 0 : -1} aria-selected={selected} aria-current={date === today ? 'date' : undefined}
                aria-label={dayFmt.format(utc(date))} role="gridcell"
                className={cn(
                  'mx-auto flex h-11 w-11 items-center justify-center rounded-full text-control tabular-nums transition-colors',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-30 disabled:cursor-not-allowed',
                  selected ? 'bg-brand-fill font-semibold text-white'
                    : date === today ? 'font-semibold text-brand ring-1 ring-brand/40'
                      : inMonth ? 'text-content hover:bg-surface-sunken' : 'text-content-tertiary hover:bg-surface-sunken',
                )}
              >
                {Number(date.slice(8))}
              </button>
            );
          })}
        </div>
      </Modal>
    </>
  );
}
