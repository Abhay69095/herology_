import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollToOptions {
  offset?: number;
  duration?: number;
  immediate?: boolean;
}

interface LuxuryScrollContextValue {
  scrollTo: (target: number | string | HTMLElement, options?: ScrollToOptions) => void;
  getLenis: () => Lenis | null;
}

const LuxuryScrollContext = createContext<LuxuryScrollContextValue>({
  scrollTo: () => {},
  getLenis: () => null,
});

export function useLuxuryScroll() {
  return useContext(LuxuryScrollContext);
}

export function LuxurySmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
      prevent: (node) =>
        Boolean(
          node.closest(
            '[data-lenis-prevent], [role="dialog"], textarea, select, [contenteditable="true"]'
          )
        ),
    });

    lenisRef.current = lenis;
    document.documentElement.classList.add('lenis', 'lenis-smooth');

    const onLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', onLenisScroll);

    const onGsapTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onGsapTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      document.documentElement.classList.remove('lenis', 'lenis-smooth');
      gsap.ticker.remove(onGsapTick);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Reset Lenis & refresh ScrollTrigger cleanly on route changes
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(rafId);
  }, [pathname]);

  const scrollTo = useCallback(
    (target: number | string | HTMLElement, options?: ScrollToOptions) => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, {
          offset: options?.offset ?? 0,
          duration: options?.duration ?? 1.3,
          immediate: options?.immediate ?? false,
        });
        return;
      }

      let dest = 0;
      if (typeof target === 'number') {
        dest = target;
      } else if (typeof target === 'string') {
        const el = document.querySelector(target);
        if (el) dest = el.getBoundingClientRect().top + window.scrollY;
      } else if (target instanceof HTMLElement) {
        dest = target.getBoundingClientRect().top + window.scrollY;
      }
      window.scrollTo({
        top: Math.max(0, dest + (options?.offset ?? 0)),
        behavior: options?.immediate ? ('instant' as ScrollBehavior) : 'smooth',
      });
    },
    []
  );

  const getLenis = useCallback(() => lenisRef.current, []);

  return (
    <LuxuryScrollContext.Provider value={{ scrollTo, getLenis }}>
      {children}
    </LuxuryScrollContext.Provider>
  );
}
