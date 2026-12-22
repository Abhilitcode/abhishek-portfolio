// Port of simulation.py and find_limit.py from github.com/Abhilitcode/amazon-financial-agent

export interface FinancialProfile {
  income: number;
  expenses: number;
  savings: number;
  savingsGoal: number;
  buffer: number;
}

export interface FinancialEvent {
  type: 'recurring_expense' | 'one_time_expense';
  amount: number;
  startMonth: number;
  duration?: number;
}

export interface MonthResult {
  month: number;
  savings: number;
  goalMet: boolean;
  bufferSafe: boolean;
}

export const HORIZON = 24;

function impact(event: FinancialEvent, month: number) {
  if (event.type === 'one_time_expense') return month === event.startMonth ? event.amount : 0;
  const end = event.duration ? event.startMonth + event.duration - 1 : Infinity;
  return month >= event.startMonth && month <= end ? event.amount : 0;
}

export function simulate(profile: FinancialProfile, events: FinancialEvent[], months = HORIZON): MonthResult[] {
  let savings = profile.savings;
  return Array.from({ length: months }, (_, i) => {
    const month = i + 1;
    const extra = events.reduce((sum, event) => sum + impact(event, month), 0);
    const freeCash = profile.income - profile.expenses - extra;
    savings += freeCash;
    return { month, savings, goalMet: freeCash >= profile.savingsGoal, bufferSafe: savings >= profile.buffer };
  });
}

/** Largest extra monthly commitment that keeps the goal and the buffer in every month, or null if none does. */
export function findLimit(profile: FinancialProfile, events: FinancialEvent[] = [], months = HORIZON): number | null {
  const safe = (amount: number) =>
    simulate(
      profile,
      [...events, { type: 'recurring_expense', amount, startMonth: 1, duration: months }],
      months,
    ).every((m) => m.goalMet && m.bufferSafe);

  if (!safe(0)) return null;
  let low = 0;
  let high = 1;
  while (safe(high)) {
    low = high;
    high *= 2;
  }
  while (low + 1 < high) {
    const middle = Math.floor((low + high) / 2);
    if (safe(middle)) low = middle;
    else high = middle;
  }
  return low;
}
