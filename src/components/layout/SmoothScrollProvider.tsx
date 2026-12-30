'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import Lenis from 'lenis';
import { gsap, registerGSAP, ScrollTrigger } from '@/lib/gsap';
import { REDUCED_MOTION_QUERY } from '@/lib/motion';

interface ScrollToOptions {
  offset?: number;
  duration?: number;
  immediate?: boolean;
}

interface SmoothScrollContextValue {
  lenis: Lenis | null;
  isReducedMotion: boolean;
  velocityRef: MutableRefObject<number>;
  scrollTo: (target: string | number | HTMLElement, options?: ScrollToOptions) => void;
  stop: () => void;
  start: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null);

interface SmoothScrollProviderProps {
  children: ReactNode;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const velocityRef = useRef(0);

  useEffect(() => {
    registerGSAP();

    const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    let tickerCallback: ((time: number) => void) | null = null;

    const teardownLenis = () => {
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
        tickerCallback = null;
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      velocityRef.current = 0;
      setLenisInstance(null);
    };

    const setupLenis = (reduced: boolean) => {
      setIsReducedMotion(reduced);
      teardownLenis();

      if (reduced) {
        ScrollTrigger.refresh();
        return;
      }

      const lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.5,
      });

      lenisRef.current = lenis;
      setLenisInstance(lenis);

      lenis.on('scroll', (instance: Lenis) => {
        velocityRef.current = instance.velocity;
        ScrollTrigger.update();
      });

      tickerCallback = (time: number) => {
        lenis.raf(time * 1000);
      };

      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
      ScrollTrigger.refresh();
    };

    setupLenis(mediaQuery.matches);

    const handlePreferenceChange = (event: MediaQueryListEvent) => {
      setupLenis(event.matches);
    };

    mediaQuery.addEventListener('change', handlePreferenceChange);

    return () => {
      mediaQuery.removeEventListener('change', handlePreferenceChange);
      teardownLenis();
    };
  }, []);

  const scrollTo = useCallback(
    (target: string | number | HTMLElement, options?: ScrollToOptions) => {
      const lenis = lenisRef.current;

      if (lenis && !isReducedMotion) {
        lenis.scrollTo(target, {
          offset: options?.offset ?? 0,
          duration: options?.duration,
          immediate: options?.immediate ?? false,
        });
        return;
      }

      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'auto' });
        return;
      }

      const element =
        typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;

      if (element) {
        const top = element.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0);
        window.scrollTo({ top, behavior: 'auto' });
      }
    },
    [isReducedMotion],
  );

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const value = useMemo<SmoothScrollContextValue>(
    () => ({
      lenis: lenisInstance,
      isReducedMotion,
      velocityRef,
      scrollTo,
      stop,
      start,
    }),
    [lenisInstance, isReducedMotion, scrollTo, stop, start],
  );

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>;
}

export function useSmoothScroll(): SmoothScrollContextValue {
  const context = useContext(SmoothScrollContext);

  if (!context) {
    throw new Error('useSmoothScroll deve ser usado dentro de SmoothScrollProvider.');
  }

  return context;
}
