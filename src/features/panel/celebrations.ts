import type { GoalsResponse } from '../../api/types';

const PREFIX = 'recta:celebrated:';
const MONTH_KEY = 'recta:goals-month';

type Store = Pick<Storage, 'getItem' | 'setItem'>;
const safeStorage = (): Store | null => {
  try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; }
};

/**
 * Runs `fire` only the first time `event` is seen on this device. With storage blocked (private
 * window) it fires and forgets rather than throwing. Returns whether it fired.
 */
export function fireOnce(event: string, fire: () => void, store: Store | null = safeStorage()): boolean {
  try {
    if (store?.getItem(PREFIX + event)) return false;
    store?.setItem(PREFIX + event, '1');
  } catch { /* storage full or blocked: still celebrate */ }
  fire();
  return true;
}

/** Streak record events: training `weeklyStreak` equal to the best and > 1, diet `current` equal to `record` and > 1. */
export function streakRecordEvents(
  training: { weeklyStreak: number; bestWeeklyStreak: number } | undefined,
  diet: { current: number; record: number } | undefined,
): string[] {
  const out: string[] = [];
  if (training && training.weeklyStreak > 1 && training.weeklyStreak === training.bestWeeklyStreak) out.push(`training-streak:${training.weeklyStreak}`);
  if (diet && diet.current > 1 && diet.current === diet.record) out.push(`diet-streak:${diet.current}`);
  return out;
}

type MonthSnap = { month: string; allOnPace: boolean };

/**
 * /goals only reports the current month, so a month "closes" from this device's point of view: the
 * last snapshot seen in a month is kept, and once /goals reports a later month, a snapshot with every
 * goal on pace becomes the event `month-on-pace:YYYY-MM`.
 * ponytail: the last state seen on this device, not a server-side month close; add a closed-month field to /goals if it must be exact.
 */
export function closedMonthEvent(prev: MonthSnap | null, goals: Pick<GoalsResponse, 'month' | 'onPace' | 'total'>): { event: string | null; snap: MonthSnap } {
  const snap = { month: goals.month, allOnPace: goals.total > 0 && goals.onPace === goals.total };
  const event = prev && prev.month < goals.month && prev.allOnPace ? `month-on-pace:${prev.month}` : null;
  return { event, snap };
}

/** Reads the stored snapshot, computes the event and saves the new snapshot. */
export function trackMonth(goals: Pick<GoalsResponse, 'month' | 'onPace' | 'total'>, store: Store | null = safeStorage()): string | null {
  let prev: MonthSnap | null = null;
  try { prev = JSON.parse(store?.getItem(MONTH_KEY) ?? 'null'); } catch { prev = null; }
  const { event, snap } = closedMonthEvent(prev, goals);
  try { store?.setItem(MONTH_KEY, JSON.stringify(snap)); } catch { /* ignore */ }
  return event;
}
