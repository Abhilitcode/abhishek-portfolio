import { Github, Linkedin } from 'lucide-react';
import AffordabilityDemo from '@/components/AffordabilityDemo';
import { profile } from '@/data/portfolio';
import portrait from '@/assets/images/1789426064185.jpg';

export default function Hero() {
  return (
    <section id="top" className="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <div className="portrait"><img src={portrait} alt="Abhishek Khale" width="400" height="400" /></div>
          <h1>I build AI systems that check the model’s work.</h1>
          <p className="lead">
            I’m Abhishek Khale, an AI engineer working on LLM agents, RAG and evaluation. I let the model handle language, and tested
            code handle everything that has to be right.
          </p>
          <div className="actions">
            <a className="button" href={`mailto:${profile.email}`}>Email me</a>
            <a className="icon-link" href={profile.github} target="_blank" rel="noopener noreferrer"><Github aria-hidden />GitHub</a>
            <a className="icon-link" href={profile.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin aria-hidden />LinkedIn</a>
          </div>
          <p className="open-to">Available for AI engineer, ML engineer and generative AI roles.</p>
        </div>
        <div>
          <AffordabilityDemo />
          <p className="demo-caption">
            Try it. This is the calculation engine from my <a href="#projects">Agentic Financial Planning &amp; Simulation Platform</a>, running in your browser.{' '}
            <span className="by-model">Violet</span> is the model’s job, <span className="by-code">cyan</span> is checked code.
          </p>
        </div>
      </div>
    </section>
  );
}
