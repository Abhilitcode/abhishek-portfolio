import Background from '@/components/Background';
import Contact from '@/components/Contact';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Projects from '@/components/Projects';

export default function App() {
  return (
    <>
      <a href="#projects" className="skip">Skip to projects</a>
      <Header />
      <main>
        <Hero />
        <Projects />
        <Background />
      </main>
      <Contact />
    </>
  );
}
