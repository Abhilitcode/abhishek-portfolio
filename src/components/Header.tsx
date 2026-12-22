import { useState } from 'react';
import { Box, FileText, Menu, X } from 'lucide-react';
import { navLinks, profile } from '@/data/portfolio';

interface Props {
  is3D: boolean;
  canUse3D: boolean;
  onSwitch: () => void;
}

export default function Header({ is3D, canUse3D, onSwitch }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <header className={`site-header${is3D ? ' is-3d' : ''}`} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="wrap">
        <a href="#top" className="brand">{profile.name}</a>
        <nav id="site-nav" className={open ? 'is-open' : undefined} aria-label="Sections">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>
          ))}
        </nav>
        {canUse3D && (
          <button type="button" className="switch" onClick={onSwitch}>
            {is3D ? <FileText aria-hidden /> : <Box aria-hidden />}
            {is3D ? 'Quick read' : '3D view'}
          </button>
        )}
        <button type="button" className="menu-button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
      </div>
    </header>
  );
}
