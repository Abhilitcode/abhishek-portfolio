import { useState } from 'react';
import { profile } from '@/data/portfolio';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer id="contact" className="contact">
      <div className="wrap">
        <h2>Hiring for AI? Let’s talk.</h2>
        <div className="contact-mail">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <button type="button" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy email'}</button>
        </div>
        <ul>
          <li><a href={profile.phoneHref}>{profile.phone}</a></li>
          <li><a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
          <li><a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
          <li><a href={profile.leetcode} target="_blank" rel="noopener noreferrer">LeetCode</a></li>
        </ul>
      </div>
    </footer>
  );
}
