import React, { useCallback, useEffect, useState } from 'react'
import Navbar from './sections/Navbar'
import Hero from './sections/hero'
import AboutSummery from './sections/AboutSummery';
import About from './sections/About';
import ReactLenis from 'lenis/react';
import Works from './sections/Works';
import ContactSummary from './sections/ContactSummary';
import Contact from './sections/Contact';
import { useProgress } from '@react-three/drei';
import Experience from './sections/Experience';
import Achievements from './sections/Achievements';

import CustomCursor from './componnts/CustomCursor';
import LoadingScreen from './componnts/LoadingScreen';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ limitCallbacks: true });

const App = () => {

  const { progress } = useProgress();
  const [loadingPhase, setLoadingPhase] = useState('loading');
  const [IsReady, setIsReady] = useState(false);
  const [lenis, setLenis] = useState(null);

  const handleLoadingComplete = useCallback(() => {
    setLoadingPhase('hidden');
    setIsReady(true);
  }, []);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const forceTop = () => {
      window.scrollTo(0, 0);
    };

    window.addEventListener('load', forceTop);
    window.addEventListener('beforeunload', forceTop);

    return () => {
      window.removeEventListener('load', forceTop);
      window.removeEventListener('beforeunload', forceTop);
    };
  }, []);

  // Lock scrolling at top (Home) during loading, then unlock and refresh triggers when ready
  useEffect(() => {
    if (!IsReady) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      window.scrollTo(0, 0);
      if (lenis) {
        lenis.scrollTo(0, { immediate: true });
        lenis.stop();
      }
      return;
    }

    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    window.scrollTo(0, 0);
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
      lenis.start();
    }
    ScrollTrigger.refresh();
  }, [IsReady, lenis]);

  useEffect(() => {
    if (!lenis) return;

    // Sync GSAP and Lenis to fix Chrome stuttering
    lenis.on('scroll', ScrollTrigger.update);

    function update(time) {
      lenis.raf(time * 1000);
    }

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0); // Crucial for preventing jumps

    return () => {
      gsap.ticker.remove(update);
      lenis.off('scroll', ScrollTrigger.update);
    };
  }, [lenis]);

  return (
    <>
      <CustomCursor />
      <ReactLenis root
        ref={(node) => {
          if (node && node.lenis) {
            setLenis(node.lenis);
          }
        }}
        autoRaf={false}
        options={{
          smoothWheel: true,
          smoothTouch: false,
          wheelMultiplier: 1,
          touchMultiplier: 1.2,
          prevent: (node) => node.closest('.scroll-container')
        }} className='relative w-full overflow-x-clip min-h-screen'>
        {loadingPhase !== 'hidden' && (
          <LoadingScreen progress={progress} onComplete={handleLoadingComplete} />
        )}
        <div className="z-50 relative pointer-events-none">
          <div className="pointer-events-auto">
            <Navbar IsReady={IsReady} />
          </div>
        </div>
        <Hero IsReady={IsReady} />
        <div className={`${IsReady ? 'opacity-100' : 'opacity-0'} transition-opacity duration-500`}>
          <AboutSummery />
          <About />
          <Works />
          <Experience />
          <Achievements />
          <ContactSummary />
          <Contact />
        </div>
      </ReactLenis>
    </>
  )
}

export default App