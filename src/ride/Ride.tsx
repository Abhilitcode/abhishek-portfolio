import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, FileText, Github, Linkedin } from 'lucide-react';
import portrait from '@/assets/images/1789426064185.jpg';
import { certificates, experience, financialAgent, kyc, llmProjects, mlProjects, profile, skillGroups } from '@/data/portfolio';
import { baseline, limit, questions, rupees, sample, useAffordability } from '@/lib/useAffordability';
import { HORIZON } from '@/lib/simulate';
import { kycStep } from '@/world/layout';
import type { World } from '@/world/World';
import './ride.css';

const allProjects = [...llmProjects, ...mlProjects];
const clamp = (n: number) => Math.min(1, Math.max(0, n));

const Out = ({ href, children, className = 'icon-link' }: { href: string; children: ReactNode; className?: string }) => (
  <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

/** One stop on the ride. `hold` is how long it stays put while scrolling, in screen heights. */
function Stop({ id, hold, className = '', children }: { id?: string; hold: number; className?: string; children: ReactNode }) {
  return (
    <section id={id} data-stop className={`stop ${className}`} style={{ '--hold': hold } as React.CSSProperties}>
      <div className="pin"><div className="panel">{children}</div></div>
    </section>
  );
}

export default function Ride({ onFail }: { onFail: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const projectStop = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [project, setProject] = useState(0);
  const [group, setGroup] = useState(-1);
  const [copied, setCopied] = useState(false);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const budget = useAffordability();
  const { plan } = budget;

  const sync = useCallback(() => {
    const stops = root.current?.querySelectorAll<HTMLElement>('[data-stop]');
    if (!stops?.length) return;
    let index = 0;
    stops.forEach((el, i) => {
      if (el.offsetTop <= scrollY + 1) index = i;
    });
    const el = stops[index];
    const screen = (el.firstElementChild as HTMLElement).offsetHeight;
    const hold = el.offsetHeight - screen;
    const y = scrollY - el.offsetTop;
    const local = hold > 1 ? clamp(y / hold) : 0;
    world.current?.setScroll(index, local, clamp((y - hold) / screen));
    const at = (i: number) => (index === i ? local : index > i ? 1 : 0);
    setStep(kycStep(at(2), kyc.steps.length));
    setProject(Math.min(allProjects.length - 1, Math.floor(at(3) * allProjects.length)));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const node = canvas.current!;
    const lost = (e: Event) => {
      e.preventDefault();
      onFail();
    };
    node.addEventListener('webglcontextlost', lost);
    (async () => {
      try {
        const [module] = await Promise.all([import('@/world/World'), document.fonts.load('600 64px "Archivo Variable"').catch(() => null)]);
        if (cancelled) return;
        world.current = new module.World(node, {
          kycSteps: kyc.steps.map((s) => s.name),
          kycModelStep: kyc.steps.findIndex((s) => s.by === 'model'),
          projectTitles: allProjects.map((p) => p.title),
          skillGroups,
        });
        sync();
        world.current.start();
        setReady(true);
      } catch (error) {
        console.error('The 3D view could not start.', error);
        if (!cancelled) onFail();
      }
    })();
    addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    return () => {
      cancelled = true;
      node.removeEventListener('webglcontextlost', lost);
      removeEventListener('scroll', sync);
      removeEventListener('resize', sync);
      world.current?.dispose();
      world.current = null;
    };
  }, [onFail, sync]);

  useEffect(() => {
    world.current?.setPlan({
      savings: plan.map((m) => m.savings),
      baseline: baseline.map((m) => m.savings),
      missed: plan.map((m) => !m.goalMet || !m.bufferSafe),
      buffer: sample.buffer,
    });
  }, [plan, ready]);
  useEffect(() => { world.current?.setProject(project); }, [project, ready]);
  useEffect(() => { world.current?.setSkillGroup(group); }, [group, ready]);

  const goToProject = (i: number) => {
    const el = projectStop.current!.firstElementChild as HTMLElement;
    const hold = el.offsetHeight - (el.firstElementChild as HTMLElement).offsetHeight;
    scrollTo({ top: el.offsetTop + (hold * (i + 0.5)) / allProjects.length, behavior: 'instant' });
  };

  const spin = {
    onPointerDown: (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button, a')) return;
      drag.current = { x: e.clientX, y: e.clientY };
    },
    onPointerMove: (e: PointerEvent) => {
      if (!drag.current) return;
      world.current?.spinSkills(e.clientX - drag.current.x, e.clientY - drag.current.y);
      drag.current = { x: e.clientX, y: e.clientY };
    },
    onPointerUp: () => (drag.current = null),
    onPointerLeave: () => (drag.current = null),
    onPointerCancel: () => (drag.current = null),
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const shown = allProjects[project];
  const current = kyc.steps[step];

  return (
    <div className="ride" ref={root}>
      <canvas ref={canvas} className={ready ? 'is-ready' : undefined} aria-hidden="true" />
      {!ready && <p className="loading" role="status">Building the 3D world</p>}

      <main>
        <Stop id="top" hold={0.7} className="opening">
          <h1>I build AI systems that check the model’s work.</h1>
          <div>
            <p>
              I’m Abhishek Khale, an AI engineer working on LLM agents, RAG and evaluation. Scroll to follow one prompt through
              everything I’ve built.
            </p>
            <div className="actions">
              <a className="button" href={`mailto:${profile.email}`}>Email me</a>
              <Out href={profile.github}><Github aria-hidden />GitHub</Out>
              <Out href={profile.linkedin}><Linkedin aria-hidden />LinkedIn</Out>
            </div>
          </div>
        </Stop>

        <Stop id="projects" hold={0.9}>
          <h2>Agentic Financial Planning &amp; Simulation Platform</h2>
          <p>
            Ask “Can I afford this?” by text or voice. An AI agent picks the tool and tested Python does the maths.
            <span className="wide-only"> Change the question and watch 24 months of savings react.</span>
          </p>
          <div className="budget">
            <div className="chips" role="group" aria-label="Choose an expense">
              {questions.map((q) => (
                <button key={q.id} type="button" aria-pressed={q.id === budget.question.id} onClick={() => budget.pick(q)}>{q.label}</button>
              ))}
            </div>
            <label>
              <span>{budget.oneTime ? 'One payment of' : 'Every month'} <b>{rupees(budget.amount)}</b></span>
              <input
                type="range" min={budget.question.step} max={budget.question.max} step={budget.question.step} value={budget.amount}
                aria-valuetext={rupees(budget.amount)} onChange={(e) => budget.setAmount(Number(e.target.value))}
              />
            </label>
            <label>
              <span>{budget.oneTime ? <>In month <b>{budget.time}</b></> : <>For <b>{budget.time}</b> {budget.time === 1 ? 'month' : 'months'}</>}</span>
              <input type="range" min={1} max={HORIZON} value={budget.time} onChange={(e) => budget.setTime(Number(e.target.value))} />
            </label>
            <p className="verdict" role="status">
              <strong className={budget.safe ? 'is-safe' : 'is-unsafe'}>{budget.safe ? 'Yes, safely.' : 'Not safely.'}</strong> {budget.verdict}
            </p>
          </div>
          <p className="fine">
            Sample budget: {rupees(sample.income)} income, {rupees(sample.expenses)} expenses, {rupees(sample.savings)} saved.
            {limit !== null && <> It can safely take on {rupees(limit)} a month.</>}
          </p>
          <ul className="proof">
            {financialAgent.facts.map((f) => <li key={f.label}><b>{f.value}</b> {f.label}</li>)}
          </ul>
          <div className="actions">
            <Out className="button" href={financialAgent.demoUrl}>Open the live app<ExternalLink aria-hidden /></Out>
            <Out href={financialAgent.repoUrl}><Github aria-hidden />Code<span className="sr-only"> for Agentic Financial Planning &amp; Simulation Platform</span></Out>
          </div>
          <p className="fine wide-only">{financialAgent.stack.join(', ')}</p>
        </Stop>

        <Stop hold={3.4}>
          <h2>AI-Assisted KYC Verification System</h2>
          <p>Follow one sample ID through the checks. The model makes one judgement, and code surrounds it on both sides.</p>
          <div className="now">
            {current ? (
              <>
                <h3 className={current.by === 'model' ? 'by-model' : 'by-code'}>{current.name}</h3>
                <p>{current.detail}</p>
              </>
            ) : (
              <ul>{kyc.outcomes.map((o) => <li key={o.name}><b>{o.name}.</b> {o.detail}.</li>)}</ul>
            )}
          </div>
          <div className="actions"><Out href={kyc.repoUrl}><Github aria-hidden />Code<span className="sr-only"> for AI-Assisted KYC Verification System</span></Out></div>
          <p className="fine">{kyc.stack.join(', ')}</p>
        </Stop>

        <div ref={projectStop} className="contents">
          <Stop hold={4.6}>
            <div className="project" aria-live="polite">
              <h2>{shown.title}</h2>
              {shown.result && <p className="result">{shown.result}</p>}
              <p>{shown.summary}</p>
              <p className="fine">{shown.stack.join(', ')}</p>
              {shown.repoUrl ? (
                <Out href={shown.repoUrl}><Github aria-hidden />Code<span className="sr-only"> for {shown.title}</span></Out>
              ) : (
                <span className="icon-link fine">Private repo</span>
              )}
            </div>
            <div className="pager">
              <button type="button" onClick={() => goToProject(project - 1)} disabled={project === 0}><ArrowLeft aria-hidden /><span className="sr-only">Previous project</span></button>
              <button type="button" onClick={() => goToProject(project + 1)} disabled={project === allProjects.length - 1}><ArrowRight aria-hidden /><span className="sr-only">Next project</span></button>
              <span>{project + 1} of {allProjects.length}</span>
            </div>
          </Stop>
        </div>

        {experience.map((job, i) => (
          <Stop key={job.company} id={i === 0 ? 'experience' : undefined} hold={0.5}>
            <h2>{job.role}</h2>
            <p className="where">{job.company}<br /><span>{job.period}</span></p>
            <p>{job.summary}</p>
            {job.points.length > 0 && <ul className="points">{job.points.map((p) => <li key={p}>{p}</li>)}</ul>}
          </Stop>
        ))}

        <div className="contents spin" {...spin}>
          <Stop id="skills" hold={0.9}>
            <h2>Skills</h2>
            <p>Drag the globe to spin it, or pick an area.</p>
            <div className="chips" role="group" aria-label="Highlight an area">
              {skillGroups.map((g, i) => (
                <button key={g.title} type="button" aria-pressed={group === i} onClick={() => setGroup(group === i ? -1 : i)}>{g.title}</button>
              ))}
            </div>
            <p className="skill-names" role="status">
              {group >= 0 ? skillGroups[group].skills.join(', ') : skillGroups.map((g) => g.skills.slice(0, 3).join(', ')).join(', ')}
            </p>
          </Stop>
        </div>

        <Stop id="education" hold={0.6}>
          <h2>B.Tech in Computer Engineering</h2>
          <p className="where">Ramrao Adik Institute of Technology, DY Patil University<br /><span>June 2020 to July 2024</span></p>
          <p>9.84 CGPA. Ranked 1st in semester 5 and 3rd in semester 7, among more than 100 students.</p>
          <h3>Certificates</h3>
          <ul className="papers">
            {certificates.map((c) => (
              <li key={c.file}>
                <Out href={`${import.meta.env.BASE_URL}${c.file}`} className="paper"><FileText aria-hidden /><span>{c.title}<small>{c.issuer}</small></span></Out>
              </li>
            ))}
          </ul>
        </Stop>
      </main>

      <footer>
        <Stop id="contact" hold={0.3}>
          <img src={portrait} alt="Abhishek Khale" width="400" height="400" className="face" />
          <h2>Hiring for AI? I’m available.</h2>
          <p>Open to AI engineer, ML engineer and generative AI roles.</p>
          <a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a>
          <div className="actions">
            <button type="button" className="button" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy email'}</button>
            <a className="icon-link" href={profile.phoneHref}>{profile.phone}</a>
          </div>
          <div className="actions">
            <Out href={profile.linkedin}>LinkedIn</Out>
            <Out href={profile.github}>GitHub</Out>
            <Out href={profile.leetcode}>LeetCode</Out>
          </div>
        </Stop>
      </footer>
    </div>
  );
}
