import { useMemo, useState } from 'react';
import { findLimit, HORIZON, simulate, type FinancialEvent, type FinancialProfile } from '@/lib/simulate';

const sample: FinancialProfile = { income: 65000, expenses: 38000, savings: 120000, savingsGoal: 10000, buffer: 90000 };

const rupees = (n: number) => `${n < 0 ? '−' : ''}₹${Math.abs(Math.round(n)).toLocaleString('en-IN')}`;
const lakhs = (n: number) => (n === 0 ? '₹0' : `${n < 0 ? '−' : ''}₹${Math.abs(n) / 100000}L`);

const questions = [
  { id: 'emi', label: 'Car EMI', type: 'recurring_expense', amount: 10000, time: 12, max: 40000, step: 500 },
  { id: 'laptop', label: 'New laptop', type: 'one_time_expense', amount: 90000, time: 3, max: 200000, step: 5000 },
  { id: 'rent', label: 'Higher rent', type: 'recurring_expense', amount: 20000, time: 24, max: 40000, step: 500 },
] as const;

const baseline = simulate(sample, []);
const limit = findLimit(sample);

const W = 640;
const H = 270;
const pad = { left: 58, right: 12, top: 14, bottom: 28 };

export default function AffordabilityDemo() {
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

  const values = [sample.savings, ...plan.map((m) => m.savings), ...baseline.map((m) => m.savings)];
  const tick = Math.min(...values) < -200000 ? 400000 : 200000;
  const yMin = Math.min(0, Math.floor(Math.min(...values) / tick) * tick);
  const yMax = Math.ceil(Math.max(...values) / tick) * tick;
  const x = (month: number) => pad.left + (month / HORIZON) * (W - pad.left - pad.right);
  const y = (v: number) => pad.top + ((yMax - v) / (yMax - yMin)) * (H - pad.top - pad.bottom);
  const path = (rows: typeof plan) => `M${x(0)},${y(sample.savings)}` + rows.map((m) => `L${x(m.month)},${y(m.savings)}`).join('');
  const ticks: number[] = [];
  for (let v = yMin; v <= yMax; v += tick) ticks.push(v);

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

  return (
    <div className="demo" role="group" aria-labelledby="demo-title">
      <div className="demo-ask">
        <div className="demo-presets" role="group" aria-label="Choose an expense">
          {questions.map((q) => (
            <button key={q.id} type="button" aria-pressed={q.id === id} onClick={() => pick(q)}>
              {q.label}
            </button>
          ))}
        </div>
        <h2 id="demo-title">
          {oneTime
            ? `Can I afford ${rupees(amount)} in month ${time}?`
            : `Can I afford ${rupees(amount)} a month for ${time} ${time === 1 ? 'month' : 'months'}?`}
        </h2>
        <div className="demo-sliders">
          <label>
            <span>Amount</span>
            <input
              type="range" min={question.step} max={question.max} step={question.step} value={amount}
              aria-valuetext={rupees(amount)} onChange={(e) => setAmount(Number(e.target.value))}
            />
          </label>
          <label>
            <span>{oneTime ? 'Month of purchase' : 'Number of months'}</span>
            <input type="range" min={1} max={HORIZON} value={time} onChange={(e) => setTime(Number(e.target.value))} />
          </label>
        </div>
      </div>

      <p className="demo-call">
        <span>The agent would call</span> <code>{call}</code>
      </p>

      <div className="demo-answer">
        <p className="demo-verdict" role="status">
          <strong className={safe ? 'is-safe' : 'is-unsafe'}>{safe ? 'Yes, safely.' : 'Not safely.'}</strong> {verdict}
        </p>
        <svg
          viewBox={`0 0 ${W} ${H}`} role="img"
          aria-label={`Savings over 24 months. With this expense they end at ${rupees(plan[HORIZON - 1].savings)}, compared with ${rupees(baseline[HORIZON - 1].savings)} without it.`}
        >
          {ticks.map((v) => (
            <g key={v}>
              <line x1={pad.left} x2={W - pad.right} y1={y(v)} y2={y(v)} className={v === 0 ? 'axis' : 'grid'} />
              <text x={pad.left - 8} y={y(v) + 4} textAnchor="end">{lakhs(v)}</text>
            </g>
          ))}
          {[6, 12, 18, 24].map((m) => (
            <text key={m} x={x(m)} y={H - 6} textAnchor={m === 24 ? 'end' : 'middle'}>Month {m}</text>
          ))}
          <line x1={pad.left} x2={W - pad.right} y1={y(sample.buffer)} y2={y(sample.buffer)} className="buffer" />
          <path d={path(baseline)} className="line-base" />
          <path d={path(plan)} className="line-plan" />
          {plan.filter((m) => !m.goalMet || !m.bufferSafe).map((m) => (
            <circle key={m.month} cx={x(m.month)} cy={y(m.savings)} r="4.5" className="miss" />
          ))}
        </svg>
        <ul className="demo-key">
          <li className="k-plan">With this expense</li>
          <li className="k-base">Without it</li>
          <li className="k-buffer">Minimum buffer</li>
          {!safe && <li className="k-miss">Goal or buffer missed</li>}
        </ul>
      </div>
      <p className="demo-note">
        Sample budget: {rupees(sample.income)} income, {rupees(sample.expenses)} expenses, {rupees(sample.savings)} saved. The most it can
        safely take on for 24 months is <b>{limit === null ? 'nothing' : `${rupees(limit)} a month`}</b>.
      </p>
    </div>
  );
}
