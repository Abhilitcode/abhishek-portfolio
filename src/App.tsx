import { useState } from 'react';
import Background from '@/components/Background';
import Contact from '@/components/Contact';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Projects from '@/components/Projects';
import Ride from '@/ride/Ride';

const KEY = 'portfolio-view';

function supports3D() {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

function saved() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export default function App() {
  const [canUse3D, setCanUse3D] = useState(supports3D);
  const [wants3D, setWants3D] = useState(() => {
    const choice = saved();
    return choice ? choice === '3d' : !matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const is3D = canUse3D && wants3D;

  const toggle = () => {
    setWants3D(!wants3D);
    scrollTo({ top: 0, behavior: 'instant' });
    try {
      localStorage.setItem(KEY, wants3D ? 'read' : '3d');
    } catch {
      // The choice just isn't remembered.
    }
  };

  return (
    <>
      <a href="#projects" className="skip">Skip to projects</a>
      <Header is3D={is3D} canUse3D={canUse3D} onSwitch={toggle} />
      {is3D ? (
        <Ride onFail={() => setCanUse3D(false)} />
      ) : (
        <>
          <main>
            <Hero />
            <Projects />
            <Background />
          </main>
          <Contact />
        </>
      )}
    </>
  );
}
