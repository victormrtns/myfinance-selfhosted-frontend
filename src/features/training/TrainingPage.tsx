import { useState, type FormEvent } from 'react';
import { Check, Dumbbell, Flame, Pencil, Swords, Trash2 } from 'lucide-react';
import { Badge, Button, Card, DatePicker, EmptyState, ErrorState, Field, Input, Modal, SectionHeader, SegmentedControl, Skeleton, Textarea, useConfirm } from '../../components/ui';
import { useConfetti } from '../../context/ConfettiContext';
import { useToastContext } from '../../context/ToastContext';
import { addDays, todayLocal } from '../../lib/dates';
import { formatDay } from '../body/format';
import { monthLabel } from '../goals/format';
import { apiMessage } from '../transactions/api';
import { useAddTraining, useDeleteTraining, useTrainingSessions, useTrainingSummary, useUpdateTraining, type TrainingSession, type TrainingType } from './api';
import { ProgressSection } from './ProgressSection';
import { TYPE_LABEL, WEEKLY_TARGET, closesWeek, monthRange, todaySession, weekStart, weekStreakLabel } from './logic';

const ICON: Record<TrainingType, typeof Dumbbell> = { JIU: Swords, GYM: Dumbbell };
const TAP_LABEL: Record<TrainingType, string> = { JIU: 'Treinei jiu', GYM: 'Treinei academia' };
/** 'hoje', 'ontem' or 'em 28/11' for the tap buttons. */
const whenLabel = (day: string, today: string) => (day === today ? 'hoje' : day === addDays(today, -1) ? 'ontem' : `em ${formatDay(day).slice(0, 5)}`);

function EditModal({ session, onClose }: { session: TrainingSession; onClose(): void }) {
  const update = useUpdateTraining();
  const [duration, setDuration] = useState(session.durationMin?.toString() ?? '');
  const [note, setNote] = useState(session.note ?? '');
  const minutes = duration.trim() ? Number(duration) : null;
  const invalid = minutes !== null && !(Number.isInteger(minutes) && minutes >= 1 && minutes <= 600);
  const error = apiMessage(update.error, 'Não deu para salvar. Tente de novo.');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (invalid) return;
    update.mutate({ id: session.id, durationMin: minutes, note: note.trim() || null }, { onSuccess: onClose });
  };

  return (
    <Modal isOpen onClose={onClose} title={`${TYPE_LABEL[session.type]} · ${formatDay(session.date)}`} dismissible={!update.isPending}>
      <form className="space-y-4" onSubmit={submit} noValidate>
        <Field label="Duração (opcional)" error={invalid ? 'Entre 1 e 600 minutos' : undefined}>
          <Input inputMode="numeric" placeholder="90" suffix="min" value={duration} onChange={(e) => setDuration(e.target.value.replace(/\D/g, ''))} />
        </Field>
        <Field label="Nota (opcional)"><Textarea rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        {error && <p role="alert" className="text-sm text-negative">{error}</p>}
        <Button type="submit" fullWidth isLoading={update.isPending} disabled={invalid}>Salvar</Button>
      </form>
    </Modal>
  );
}

function Counts({ label, jiu, gym, target }: { label: string; jiu: number; gym: number; target?: number }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-content-tertiary">{label}</p>
      {(['JIU', 'GYM'] as const).map((t) => {
        const n = t === 'JIU' ? jiu : gym;
        return (
          <div key={t} className="space-y-1">
            <div className="flex justify-between text-sm"><span>{TYPE_LABEL[t]}</span><span className="font-semibold">{n}{target ? ` de ${target}` : ''}</span></div>
            {target && (
              <div className="h-2 rounded-full bg-surface-sunken" role="progressbar" aria-valuenow={n} aria-valuemin={0} aria-valuemax={target} aria-label={`${TYPE_LABEL[t]} no ano`}>
                <div className={`h-2 rounded-full ${t === 'JIU' ? 'bg-brand' : 'bg-gold'}`} style={{ width: `${Math.min(100, (n / target) * 100)}%` }} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function TrainingPage() {
  const today = todayLocal();
  // The tap buttons register on `day` (today by default; pick another day for a forgotten session). The list follows its month.
  const [day, setDay] = useState(today);
  const { from, to } = monthRange(day);
  const summary = useTrainingSummary();
  const sessions = useTrainingSessions(from, to);
  const add = useAddTraining();
  const del = useDeleteTraining();
  const confirm = useConfirm();
  const { showConfetti } = useConfetti();
  const toast = useToastContext();
  const [editing, setEditing] = useState<TrainingSession | null>(null);
  const [tab, setTab] = useState<'log' | 'progress'>('log');
  const tabs = (
    <SegmentedControl label="Seção" fullWidth value={tab} onChange={setTab}
      options={[{ value: 'log', label: 'Registro' }, { value: 'progress', label: 'Progresso' }]} />
  );

  if (tab === 'progress') {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Treinos</h1>
        {tabs}
        <ProgressSection />
      </div>
    );
  }

  if (summary.isError && !summary.data) {
    return <ErrorState title="Não deu para carregar os treinos" onRetry={() => summary.refetch()} retryLabel="Tentar de novo" />;
  }
  const s = summary.data;
  const streak = s ? weekStreakLabel(s.weeklyStreak) : null;
  const weekDone = s ? s.week.JIU + s.week.GYM : 0;
  const busy = add.isPending || del.isPending;

  const toggle = (type: TrainingType) => {
    const done = sessions.data && todaySession(sessions.data, day, type);
    if (done) {
      del.mutate(done.id, { onError: () => toast.error('Não deu para desfazer. Tente de novo.') });
      return;
    }
    const third = s && weekStart(day) === weekStart(today) && closesWeek(s.week);
    add.mutate({ date: day, type }, {
      onSuccess: () => {
        if (third) { showConfetti(); toast.success('3 treinos na semana! Semana fechada.'); }
      },
      onError: () => toast.error('Não deu para registrar. Tente de novo.'),
    });
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Treinos</h1>
      {tabs}

      <Field label="Dia do treino"><DatePicker value={day} max={today} label="Escolher o dia do treino" onChange={(v) => setDay(v || today)} /></Field>

      <div className="grid grid-cols-2 gap-3">
        {(['JIU', 'GYM'] as const).map((type) => {
          const done = !!sessions.data && !!todaySession(sessions.data, day, type);
          const Icon = done ? Check : ICON[type];
          return (
            <button key={type} type="button" onClick={() => toggle(type)} disabled={!sessions.data || busy} aria-pressed={done}
              className={`flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-2xl p-3 text-center font-semibold transition disabled:opacity-60 ${
                done ? 'bg-brand-fill text-white' : 'border-2 border-dashed border-brand text-brand hover:bg-brand-soft'}`}>
              <Icon className="h-8 w-8" aria-hidden />
              <span>{TAP_LABEL[type]} {whenLabel(day, today)}</span>
              {done && <span className="text-xs font-normal opacity-80">Toque para desfazer</span>}
            </button>
          );
        })}
      </div>

      {!s ? <Skeleton className="h-56" /> : (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-content-secondary">{Math.min(weekDone, WEEKLY_TARGET)} de {WEEKLY_TARGET} treinos esta semana</p>
            {streak && <Badge tone="warning" icon={Flame}>{streak}</Badge>}
          </div>
          <div className="flex gap-1.5" role="progressbar" aria-label="Treinos esta semana" aria-valuemin={0} aria-valuemax={WEEKLY_TARGET} aria-valuenow={Math.min(weekDone, WEEKLY_TARGET)}>
            {Array.from({ length: WEEKLY_TARGET }, (_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < weekDone ? 'bg-positive' : 'bg-surface-sunken'}`} />)}
          </div>
          <Counts label={`Ano ${today.slice(0, 4)}`} jiu={s.year.JIU} gym={s.year.GYM} target={s.target} />
          <div className="grid grid-cols-2 gap-4">
            <Counts label="Mês" jiu={s.month.JIU} gym={s.month.GYM} />
            <Counts label="Semana" jiu={s.week.JIU} gym={s.week.GYM} />
          </div>
          {s.bestWeeklyStreak > 0 && <p className="text-xs text-content-tertiary">Melhor sequência: {weekStreakLabel(s.bestWeeklyStreak)}</p>}
        </Card>
      )}

      <Card className="space-y-2">
        <SectionHeader title={monthLabel(day.slice(0, 7))} />
        {sessions.isError && !sessions.data && <ErrorState title="Não deu para carregar" onRetry={() => sessions.refetch()} retryLabel="Tentar de novo" />}
        {!sessions.data && !sessions.isError && <Skeleton className="h-24" />}
        {sessions.data?.length === 0 && <EmptyState title="Nenhum treino neste mês" description="Toque em um dos botões acima depois de treinar." />}
        <ul className="divide-y divide-line">
          {sessions.data?.map((t) => {
            const Icon = ICON[t.type];
            return (
              <li key={t.id} className="flex items-center gap-3 py-2 text-sm">
                <Icon className={`h-5 w-5 shrink-0 ${t.type === 'JIU' ? 'text-brand' : 'text-gold'}`} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{TYPE_LABEL[t.type]} · {formatDay(t.date)}{t.durationMin ? ` · ${t.durationMin} min` : ''}</p>
                  {t.note && <p className="truncate text-content-secondary">{t.note}</p>}
                </div>
                <Button size="sm" variant="ghost" aria-label="Editar treino" onClick={() => setEditing(t)}><Pencil className="h-4 w-4" aria-hidden /></Button>
                <Button size="sm" variant="ghost" aria-label="Apagar treino" isLoading={del.isPending && del.variables === t.id}
                  onClick={async () => { if (await confirm({ title: 'Apagar este treino?', confirmLabel: 'Apagar', tone: 'danger' })) del.mutate(t.id); }}>
                  <Trash2 className="h-4 w-4" aria-hidden />
                </Button>
              </li>
            );
          })}
        </ul>
      </Card>

      {editing && <EditModal session={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
