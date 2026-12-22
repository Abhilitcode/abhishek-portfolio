import { baseline, limit, questions, rupees, sample, useAffordability } from '@/lib/useAffordability';
import { HORIZON } from '@/lib/simulate';

const lakhs = (n: number) => (n === 0 ? '₹0' : `${n < 0 ? '−' : ''}₹${Math.abs(n) / 100000}L`);

const W = 640;
const H = 270;
const pad = { left: 58, right: 12, top: 14, bottom: 28 };

export default function AffordabilityDemo() {
  const { question, oneTime, amount, setAmount, time, setTime, plan, safe, verdict, call, pick } = useAffordability();

  const values = [sample.savings, ...plan.map((m) => m.savings), ...baseline.map((m) => m.savings)];
  const tick = Math.min(...values) < -200000 ? 400000 : 200000;
  const yMin = Math.min(0, Math.floor(Math.min(...values) / tick) * tick);
  const yMax = Math.ceil(Math.max(...values) / tick) * tick;
  const x = (month: number) => pad.left + (month / HORIZON) * (W - pad.left - pad.right);
  const y = (v: number) => pad.top + ((yMax - v) / (yMax - yMin)) * (H - pad.top - pad.bottom);
  const path = (rows: typeof plan) => `M${x(0)},${y(sample.savings)}` + rows.map((m) => `L${x(m.month)},${y(m.savings)}`).join('');
  const ticks: number[] = [];
  for (let v = yMin; v <= yMax; v += tick) ticks.push(v);

  return (
    <div className="demo" role="group" aria-labelledby="demo-title">
      <div className="demo-ask">
        <div className="demo-presets" role="group" aria-label="Choose an expense">
          {questions.map((q) => (
            <button key={q.id} type="button" aria-pressed={q.id === question.id} onClick={() => pick(q)}>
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
