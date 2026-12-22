import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { navLinks, profile } from '@/data/portfolio';

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="wrap">
        <a href="#top" className="brand">{profile.name}</a>
        <button type="button" className="menu-button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
        <nav id="site-nav" className={open ? 'is-open' : undefined} aria-label="Sections">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}
