export type Meal = 'CAFE' | 'ALMOCO' | 'LANCHE' | 'JANTAR' | 'CEIA';
export const MEALS: { id: Meal; label: string }[] = [
  { id: 'CAFE', label: 'Café da manhã' }, { id: 'ALMOCO', label: 'Almoço' }, { id: 'LANCHE', label: 'Lanche' },
  { id: 'JANTAR', label: 'Jantar' }, { id: 'CEIA', label: 'Ceia' },
];
export type DayStatus = 'IN' | 'OUT' | 'IN_PROGRESS' | 'NO_TARGET' | 'FUTURE';

export type CheckIn = { id: string; date: string; weightKg: number; bodyFatPct: number | null; basalKcal: number | null; kcalTarget: number; notes: string | null };
export type BodySummary = {
  latest: CheckIn | null; kcalTargetToday: number | null; goal: { targetKg: number; deadline: string };
  remainingKg: number | null; monthsLeft: number; monthlyPaceKg: number | null;
  expected: { date: string; weightKg: number }[]; history: { date: string; weightKg: number; bodyFatPct: number | null }[];
};

export type FoodDto = { id: string; name: string; source: 'TACO' | 'CUSTOM'; category: string | null; kcal100g: number; protein100g: number; carbs100g: number; fat100g: number; unitName: string | null; unitGrams: number | null };
export type LogEntry = { id: string; meal: Meal; foodId: string | null; foodName: string; grams: number; quantity: number | null; unitName: string | null; kcal: number; protein: number; carbs: number; fat: number };
export type Totals = { kcal: number; protein: number; carbs: number; fat: number };
export type DietDay = { date: string; kcalTarget: number | null; marginPct: number; limitKcal: number | null; status: DayStatus; meals: Record<Meal, LogEntry[]>; totals: Totals; mealsLogged: number };
export type DietStreak = { current: number; record: number; monthPct: number | null; month: string; days: { date: string; status: DayStatus }[] };

export type Difficulty = 'FACIL' | 'MEDIO' | 'DIFICIL';
export type Priority = 'BAIXA' | 'MEDIA' | 'ALTA' | 'CRITICA';
export type TaskStatus = 'BACKLOG' | 'TODO' | 'DOING' | 'REVIEW' | 'DONE';
export type TaskDto = { id: string; code: string | null; title: string; description: string; epic: string; difficulty: Difficulty; priority: Priority; status: TaskStatus; order: number; sprintId: string | null; acceptance: { text: string; done: boolean }[]; commentCount: number; updatedAt: string };
export type CommentDto = { id: string; author: 'USER' | 'CLAUDE'; body: string; createdAt: string };
export type SprintDto = { id: string; number: number; name: string; goal: string | null; startDate: string; endDate: string; status: 'PLANNED' | 'ACTIVE' | 'DONE' };
export type TokenDto = { id: string; label: string; createdAt: string; lastUsedAt: string | null; revokedAt: string | null };

export type GoalKind = 'SPAIN_RESERVE' | 'BTC_SATS' | 'TRAINING_JIU' | 'TRAINING_GYM' | 'WEIGHT' | 'CUSTOM';
export type GoalStatus = 'AHEAD' | 'ON_TRACK' | 'BEHIND' | 'NO_DATA';
export type GoalAggregation = 'SUM' | 'LAST';
export type GoalDto = {
  id: string; kind: GoalKind; title: string; unit: string; aggregation: GoalAggregation;
  target: number; startValue: number; startDate: string; deadline: string; deadlineMax: string | null;
  current: number | null; expected: number; status: GoalStatus; progressPct: number;
  monthlyPace: number; monthsLeft: number; activeDeadline: string;
  /** Only on SPAIN_RESERVE: BRL reserves + EUR × today's quote (stale = euros left out or valued at an old quote). */
  reserve?: { brl: string; eur: string; eurRate: string | null; eurInBrl: string | null; stale: boolean };
};
export type GoalsResponse = { month: string; onPace: number; total: number; goals: GoalDto[] };
export type GoalEntryDto = { id: string; date: string; value: number; note: string | null };
export type SettingsDto = { spainDate: string };

export type ReserveDto = { id: string; name: string; currency: 'BRL' | 'EUR'; goalId: string | null; balance: string };
export type ReserveMoveKind = 'DEPOSIT' | 'WITHDRAW' | 'FX_BUY';
/** `pairedMoveId`: an euro buy paid from the BRL reserve ↔ its withdrawal there. */
export type ReserveMoveDto = {
  id: string; date: string; kind: ReserveMoveKind; amount: string; note: string | null; accountId?: string | null;
  brlAmount?: string | null; rate?: string | null; pairedMoveId?: string | null;
};
export type FxBuyDto = {
  id: string; reserveId: string; date: string; eurAmount: string; brlAmount: string | null; rate: string | null;
  source: 'BRL_RESERVE' | 'EXTERNAL'; fromReserveId: string | null; accountId: string | null; note: string | null;
};
export type FxSummaryDto = {
  reserveId: string | null; eurBalance: string; brlPaid: string; avgRate: string | null; todayRate: string | null;
  valueBrl: string | null; gainBrl: string | null; gainPct: number | null; stale: boolean; buys: FxBuyDto[];
};
export type Milestone = { pct: number } | null;

export type AccountType = 'CHECKING' | 'SAVINGS' | 'CASH' | 'INVESTMENT' | 'OTHER';
export type AccountDto = { id: string; name: string; type: AccountType; initialBalance: string; archived: boolean; balance: string };
export type CategoryKind = 'INCOME' | 'EXPENSE';
export type CategoryDto = { id: string; name: string; kind: CategoryKind; color: string; archived: boolean };
export type TxKind = CategoryKind | 'RESERVE' | 'TRANSFER';
/** accountId/accountName are null on card purchases/refunds; cardId/cardName/invoiceMonth only on card rows and CARD_PAYMENT. */
export type TransactionDto = {
  id: string; accountId: string | null; accountName: string | null; categoryId: string | null; categoryName: string | null; categoryColor: string | null;
  kind: TxKind | 'CARD_PAYMENT'; amount: string; date: string; description: string; note: string | null;
  reserveMoveId: string | null; reserveKind: ReserveMoveKind | null;
  cardId?: string | null; cardName?: string | null; invoiceMonth?: string | null;
  /** Month it counts in for stats and the month list: a card row's invoice due month, else the month of its date. */
  bookingMonth?: string;
  /** TRANSFER only: destination (accountId = origin). */
  toAccountId?: string | null; toAccountName?: string | null;
  /** Card purchase in installments: one row per invoice, "3/10". */
  installmentGroupId?: string | null; installmentNumber?: number | null; installmentCount?: number | null;
  /** Posted by a recurrence (null once the rule is deleted). */
  recurrenceId?: string | null;
};
export type RecurrenceFrequency = 'MONTHLY' | 'WEEKLY';
export type RecurrenceDto = {
  id: string; accountId: string | null; cardId: string | null; accountName: string; categoryId: string | null; categoryName: string | null; categoryColor: string | null;
  kind: 'INCOME' | 'EXPENSE'; amount: string; description: string; note: string | null; frequency: RecurrenceFrequency;
  startDate: string; endDate: string | null; nextDate: string | null; paused: boolean;
};
export type CardDto = {
  id: string; name: string; closingDay: number; dueDay: number; limit: string | null; initialDebt: string;
  archived: boolean; currentDebt: string; availableLimit: string | null;
};
export type InvoiceStatus = 'OPEN' | 'CLOSED' | 'PAID' | 'PARTIAL' | 'OVERDUE';
export type InvoiceDto = {
  month: string; periodStart: string; periodEnd: string; closingDate: string; dueDate: string;
  previousBalance: string; purchases: string; total: string; payments: string; amountDue: string; status: InvoiceStatus;
};
export type InvoiceDetailDto = InvoiceDto & { cardId: string; cardName: string; items: TransactionDto[] };
export type DebtDto = {
  cardId: string; name: string; archived: boolean; initialDebt: string; currentDebt: string;
  nextDue: { date: string; amount: string } | null;
};
export type DebtsDto = { total: string; cards: DebtDto[] };
export type SummaryDto = {
  income: string; expense: string; reserved: string; net: string; savingsRate: number | null;
  byCategory: { categoryId: string | null; name: string; color: string; total: string }[]; positiveMonthsStreak: number;
};

export type BudgetStatus = 'OK' | 'NEAR' | 'OVER';
/** GET /budget?month: `inheritedFrom` = month whose budget is copied into this one (null = its own or none). */
export type BudgetDto = {
  month: string; inheritedFrom: string | null; limit: string | null; spent: string; pct: number | null; status: BudgetStatus | null;
  uncategorized: string;
  lines: { categoryId: string; name: string; color: string; amount: string | null; spent: string; pct: number | null; status: BudgetStatus | null }[];
  budgetStreak: number; bestBudgetStreak: number; lastClosed: { month: string; within: boolean } | null;
};

export type SprintHistoryDto = {
  sprint: SprintDto;
  delivered: Record<Difficulty, number> & { total: number };
  tasks: { id: string; code: string | null; title: string; difficulty: Difficulty }[];
};
