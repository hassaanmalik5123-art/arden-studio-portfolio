import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '../config/site';
import { useHead } from '../lib/hooks';
import { useSmooth } from '../lib/smooth';
import About from '../sections/About';
import BeforeAfter from '../sections/BeforeAfter';
import Contact from '../sections/Contact';
import FAQ from '../sections/FAQ';
import Gallery from '../sections/Gallery';
import Hero from '../sections/Hero';
import Process from '../sections/Process';
import Services from '../sections/Services';
import Work from '../sections/Work';

export default function Home() {
  const { hash } = useLocation();
  const { scrollTo } = useSmooth();

  useHead({
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    path: '/',
  });

  useEffect(() => {
    if (!hash) return;
    // Wait for the page transition and layout before jumping to the section.
    const t = window.setTimeout(() => scrollTo(hash, { immediate: true }), 650);
    return () => window.clearTimeout(t);
  }, [hash, scrollTo]);

  return (
    <>
      <Hero />
      <About />
      <Services />
      <Work />
      <Gallery />
      <BeforeAfter />
      <Process />
      <FAQ />
      <Contact />
    </>
  );
}
