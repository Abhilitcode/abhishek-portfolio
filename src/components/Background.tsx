import { FileText } from 'lucide-react';
import { certificates, experience, skillGroups } from '@/data/portfolio';

export default function Background() {
  return (
    <>
      <section id="experience" className="band">
        <div className="wrap">
          <h2>Experience</h2>
          <ol className="jobs">
            {experience.map((job) => (
              <li key={job.company}>
                <div>
                  <h3>{job.company}</h3>
                  <p>{job.role}</p>
                  <p className="muted">{job.period}</p>
                </div>
                <div>
                  <p className="job-summary">{job.summary}</p>
                  {job.points.length > 0 && <ul>{job.points.map((point) => <li key={point}>{point}</li>)}</ul>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="skills">
        <div className="wrap">
          <h2>Skills</h2>
          <dl className="skills">
            {skillGroups.map((g) => (
              <div key={g.title}>
                <dt>{g.title}</dt>
                <dd><ul>{g.skills.map((s) => <li key={s}>{s}</li>)}</ul></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="education" className="band">
        <div className="wrap education">
          <div>
            <h2>Education</h2>
            <h3>B.Tech in Computer Engineering</h3>
            <p>Ramrao Adik Institute of Technology, DY Patil University</p>
            <p className="muted">June 2020 to July 2024</p>
            <p className="cgpa"><b>9.84</b> CGPA</p>
            <p>Ranked 1st in semester 5 and 3rd in semester 7, among more than 100 students.</p>
          </div>
          <div>
            <h2>Certificates</h2>
            <ul className="certs">
              {certificates.map((c) => (
                <li key={c.file}>
                  <h3>{c.title}</h3>
                  <p className="muted">{c.issuer}</p>
                  <a className="icon-link" href={`${import.meta.env.BASE_URL}${c.file}`} target="_blank" rel="noopener noreferrer">
                    <FileText aria-hidden />View PDF<span className="sr-only">: {c.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
