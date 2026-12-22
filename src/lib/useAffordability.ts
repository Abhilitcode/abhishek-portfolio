import { useMemo, useState } from 'react';
import { findLimit, simulate, type FinancialEvent, type FinancialProfile } from '@/lib/simulate';

export const sample: FinancialProfile = { income: 65000, expenses: 38000, savings: 120000, savingsGoal: 10000, buffer: 90000 };

export const rupees = (n: number) => `${n < 0 ? '−' : ''}₹${Math.abs(Math.round(n)).toLocaleString('en-IN')}`;

export const questions = [
  { id: 'emi', label: 'Car EMI', type: 'recurring_expense', amount: 10000, time: 12, max: 40000, step: 500 },
  { id: 'laptop', label: 'New laptop', type: 'one_time_expense', amount: 90000, time: 3, max: 200000, step: 5000 },
  { id: 'rent', label: 'Higher rent', type: 'recurring_expense', amount: 20000, time: 24, max: 40000, step: 500 },
] as const;

export const baseline = simulate(sample, []);
export const limit = findLimit(sample);

/** State and results for the “Can I afford this?” demo. */
export function useAffordability() {
  const [id, setId] = useState<(typeof questions)[number]['id']>('emi');
  const [amount, setAmount] = useState<number>(questions[0].amount);
  const [time, setTime] = useState<number>(questions[0].time);
  const question = questions.find((q) => q.id === id)!;
  const oneTime = question.type === 'one_time_expense';

  const { plan, missed, breached } = useMemo(() => {
    const event: FinancialEvent = oneTime
      ? { type: 'one_time_expense', amount, startMonth: time }
      : { type: 'recurring_expense', amount, startMonth: 1, duration: time };
    const plan = simulate(sample, [event]);
    return { plan, missed: plan.filter((m) => !m.goalMet), breached: plan.filter((m) => !m.bufferSafe) };
  }, [amount, time, oneTime]);

  const safe = missed.length === 0 && breached.length === 0;
  const lowest = plan.reduce((a, b) => (b.savings < a.savings ? b : a));

  const verdict = safe
    ? `Every month still saves at least ${rupees(sample.savingsGoal)} and stays above the ${rupees(sample.buffer)} buffer.`
    : [
        missed.length > 0 &&
          (missed.length === 1
            ? `Month ${missed[0].month} misses the ${rupees(sample.savingsGoal)} savings goal.`
            : `${missed.length} months miss the ${rupees(sample.savingsGoal)} savings goal.`),
        breached.length > 0 && `Savings fall to ${rupees(lowest.savings)}, below the ${rupees(sample.buffer)} buffer.`,
      ]
        .filter(Boolean)
        .join(' ');

  const call = oneTime
    ? `simulate(event_type="one_time_expense", amount=${amount}, start_month=${time})`
    : `simulate(event_type="recurring_expense", amount=${amount}, duration_months=${time})`;

  const pick = (next: (typeof questions)[number]) => {
    setId(next.id);
    setAmount(next.amount);
    setTime(next.time);
  };

  return { question, oneTime, amount, setAmount, time, setTime, plan, missed, breached, safe, verdict, call, pick };
}
