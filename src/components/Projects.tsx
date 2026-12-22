import { ExternalLink, Github } from 'lucide-react';
import { financialAgent, kyc, llmProjects, mlProjects } from '@/data/portfolio';

const RepoLink = ({ href, name }: { href: string; name: string }) => (
  <a className="icon-link" href={href} target="_blank" rel="noopener noreferrer">
    <Github aria-hidden />Code<span className="sr-only"> for {name}</span>
  </a>
);

const Stack = ({ items }: { items: string[] }) => <p className="stack">{items.join(', ')}</p>;

export default function Projects() {
  return (
    <section id="projects">
      <div className="wrap">
        <article className="flagship">
          <div>
            <h2>Agentic Financial Planning &amp; Simulation Platform</h2>
            <p>
              A new EMI, a big purchase or a rent increase changes your savings for months, and it’s hard to see how. Ask in plain
              English or by voice, and the assistant answers with a month-by-month projection.
            </p>
            <p>
              An OpenAI agent works out what you mean and picks a tool. A Python engine does every calculation, so the same question
              always gets the same numbers.
            </p>
            <div className="actions">
              <a className="button" href={financialAgent.demoUrl} target="_blank" rel="noopener noreferrer">
                Open the live app<ExternalLink aria-hidden />
              </a>
              <RepoLink href={financialAgent.repoUrl} name="Agentic Financial Planning & Simulation Platform" />
            </div>
            <Stack items={financialAgent.stack} />
          </div>
          <dl className="facts">
            {financialAgent.facts.map((f) => (
              <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
            ))}
          </dl>
        </article>

        <article className="kyc">
          <div className="kyc-head">
            <h2>AI-Assisted KYC Verification System</h2>
            <div>
              <p>
                Checking identities by hand is slow and inconsistent. This runs the same checks on every ID and video, then explains its
                decision with evidence. The model makes one judgement, and code surrounds it on both sides.
              </p>
              <RepoLink href={kyc.repoUrl} name="AI-Assisted KYC Verification System" />
            </div>
          </div>
          <ol className="pipeline">
            {kyc.steps.map((s) => (
              <li key={s.name} className={s.by === 'model' ? 'step-model' : undefined}>
                <h3>{s.name}</h3>
                <p>{s.detail}</p>
              </li>
            ))}
          </ol>
          <ul className="outcomes">
            {kyc.outcomes.map((o) => (
              <li key={o.name} className={`o-${o.name.toLowerCase()}`}><b>{o.name}</b>{o.detail}</li>
            ))}
          </ul>
          <Stack items={kyc.stack} />
        </article>

        <div className="pair">
          {llmProjects.map((p) => (
            <article key={p.title}>
              <h2>{p.title}</h2>
              <p>{p.summary}</p>
              <Stack items={p.stack} />
              {p.repoUrl && <RepoLink href={p.repoUrl} name={p.title} />}
            </article>
          ))}
        </div>

        <h2 id="ml">Machine learning and vision</h2>
        <ul className="ml-list">
          {mlProjects.map((p) => (
            <li key={p.title}>
              <h3>{p.title}</h3>
              <div><p>{p.summary}</p><Stack items={p.stack} /></div>
              <p className="result">{p.result}</p>
              {p.repoUrl ? <RepoLink href={p.repoUrl} name={p.title} /> : <span className="private">Private repo</span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
