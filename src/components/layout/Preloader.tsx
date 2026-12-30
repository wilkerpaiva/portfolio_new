'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap, registerGSAP, useGSAP } from '@/lib/gsap';
import { MOTION, REDUCED_MOTION_QUERY } from '@/lib/motion';
import { useSmoothScroll } from '@/components/layout/SmoothScrollProvider';

export const PRELOADER_SESSION_KEY = 'wilker-intro-seen';

const PRELOADER_FRAMES = [
  {
    src: '/media/hero/preloader-frame-1.webp',
    alt: 'Frame de edição de vídeo — cena 01 do showreel Wilker Paiva',
  },
  {
    src: '/media/hero/preloader-frame-2.webp',
    alt: 'Frame principal do showreel Wilker Paiva',
  },
  {
    src: '/media/hero/preloader-frame-3.webp',
    alt: 'Frame de color grading e motion — cena 03 do showreel',
  },
] as const;

export interface PreloaderProps {
  /** Incrementing this key replays the full first-visit intro (useful for QA/preview). */
  replayKey?: number;
  forceFullIntro?: boolean;
  onComplete?: () => void;
}

export function Preloader({
  replayKey = 0,
  forceFullIntro = false,
  onComplete,
}: PreloaderProps) {
  const { stop, start } = useSmoothScroll();
  const [isDone, setIsDone] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const topFrameRef = useRef<HTMLDivElement>(null);
  const centerFrameRef = useRef<HTMLDivElement>(null);
  const bottomFrameRef = useRef<HTMLDivElement>(null);
  const leftHudRef = useRef<HTMLSpanElement>(null);
  const rightHudRef = useRef<HTMLSpanElement>(null);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useGSAP(
    () => {
      registerGSAP();

      const container = containerRef.current;
      const strip = stripRef.current;
      const topFrame = topFrameRef.current;
      const centerFrame = centerFrameRef.current;
      const bottomFrame = bottomFrameRef.current;
      const leftHud = leftHudRef.current;
      const rightHud = rightHudRef.current;

      if (
        !container ||
        !strip ||
        !topFrame ||
        !centerFrame ||
        !bottomFrame ||
        !leftHud ||
        !rightHud
      ) {
        return;
      }

      const finish = () => {
        try {
          window.sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
        } catch {
          // Ignore storage errors in restricted browsing contexts
        }
        start();
        setIsDone(true);
        onCompleteRef.current?.();
      };

      const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
      if (prefersReduced) {
        finish();
        return;
      }

      let hasSeenInSession = false;
      if (!forceFullIntro) {
        try {
          hasSeenInSession = window.sessionStorage.getItem(PRELOADER_SESSION_KEY) === '1';
        } catch {
          hasSeenInSession = false;
        }
      }

      stop();

      // Shortened 0.4s cut for reloads within the same session
      if (hasSeenInSession) {
        rightHud.textContent = '[ 100 POR CENTO ]';
        const quickTl = gsap.timeline({ onComplete: finish });
        quickTl.to(container, {
          opacity: 0,
          duration: 0.4,
          ease: MOTION.ease.editorial,
        });
        return () => {
          quickTl.kill();
          start();
        };
      }

      // Full TL-01: Lusco Intro choreography (1st visit)
      const counter = { value: 0 };

      const computeExpandScale = (): number => {
        const rect = centerFrame.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) {
          return 4;
        }
        const scaleX = window.innerWidth / rect.width;
        const scaleY = window.innerHeight / rect.height;
        return Math.max(scaleX, scaleY) * 1.05;
      };

      gsap.set(container, { opacity: 1 });
      gsap.set(strip, { y: 36, opacity: 0.85 });
      gsap.set([leftHud, rightHud], { opacity: 0, y: 6 });

      const tl = gsap.timeline({
        onComplete: finish,
      });

      // Phase 1: Micro HUD fade-in + filmstrip glide + 0 -> 100 counter
      tl.to([leftHud, rightHud], {
        opacity: 1,
        y: 0,
        duration: 0.35,
        ease: MOTION.ease.editorial,
      })
        .to(
          strip,
          {
            y: 0,
            opacity: 1,
            duration: 1.2,
            ease: 'power2.inOut',
          },
          0,
        )
        .to(
          counter,
          {
            value: 100,
            duration: 1.2,
            ease: 'power2.inOut',
            onUpdate: () => {
              const formatted = String(Math.round(counter.value)).padStart(2, '0');
              rightHud.textContent = `[ ${formatted} POR CENTO ]`;
            },
          },
          0,
        )
        // Subtle editorial shutter ticks on top/bottom stills during load
        .fromTo(
          [topFrame, bottomFrame],
          { opacity: 0.55 },
          {
            opacity: 0.92,
            duration: 0.45,
            stagger: 0.12,
            ease: MOTION.ease.snap,
          },
          0.15,
        )
        // Phase 2: Brackets exit cleanly
        .to(
          [leftHud, rightHud],
          {
            opacity: 0,
            y: -6,
            duration: 0.28,
            ease: MOTION.ease.snap,
          },
          1.22,
        )
        // Phase 3: Top & bottom frames clear vertically out of viewport
        .to(
          topFrame,
          {
            yPercent: -145,
            opacity: 0,
            duration: 0.58,
            ease: MOTION.ease.cinema,
          },
          1.25,
        )
        .to(
          bottomFrame,
          {
            yPercent: 145,
            opacity: 0,
            duration: 0.58,
            ease: MOTION.ease.cinema,
          },
          1.25,
        )
        // Phase 4: Center frame expands smoothly via GPU transform to 100vw x 100svh
        .to(
          centerFrame,
          {
            scale: () => computeExpandScale(),
            borderColor: 'rgba(255, 255, 255, 0)',
            duration: MOTION.duration.heroExpand,
            ease: MOTION.ease.cinema,
          },
          1.32,
        )
        // Phase 5: Seamless dissolve into the Hero underneath
        .to(
          container,
          {
            opacity: 0,
            duration: 0.34,
            ease: 'power2.out',
          },
          2.22,
        );

      return () => {
        tl.kill();
        start();
      };
    },
    { scope: containerRef, dependencies: [replayKey, forceFullIntro] },
  );

  if (isDone) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      aria-label="Carregando portfólio de Wilker Paiva"
      className="fixed inset-0 z-[var(--z-preloader)] flex flex-col items-center justify-center overflow-hidden bg-cinema text-ink-on-dark select-none"
    >
      {/* Left Micro HUD — centered vertically on >= sm, above strip on xs */}
      <span
        ref={leftHudRef}
        className="type-mono-micro text-ink-on-dark-muted mb-6 sm:mb-0 sm:fixed sm:top-1/2 sm:left-[var(--page-px)] sm:-translate-y-1/2"
      >
        [ WILKER PAIVA ]
      </span>

      {/* Center Vertical Filmstrip (3 horizontal 16:9 stills) */}
      <div
        ref={stripRef}
        className="relative flex w-[clamp(220px,28vw,380px)] flex-col gap-3 will-change-transform"
      >
        {/* Top still */}
        <div
          ref={topFrameRef}
          className="relative aspect-[16/9] w-full overflow-hidden border border-[var(--border-dark)] bg-cinema-elevated will-change-transform"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PRELOADER_FRAMES[0].src}
            alt={PRELOADER_FRAMES[0].alt}
            className="h-full w-full object-cover"
            decoding="async"
          />
        </div>

        {/* Center hero-expanding still */}
        <div
          ref={centerFrameRef}
          className="relative z-10 aspect-[16/9] w-full origin-center overflow-hidden border border-[var(--border-dark)] bg-cinema-elevated will-change-transform"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PRELOADER_FRAMES[1].src}
            alt={PRELOADER_FRAMES[1].alt}
            className="h-full w-full object-cover"
            decoding="async"
          />
        </div>

        {/* Bottom still */}
        <div
          ref={bottomFrameRef}
          className="relative aspect-[16/9] w-full overflow-hidden border border-[var(--border-dark)] bg-cinema-elevated will-change-transform"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PRELOADER_FRAMES[2].src}
            alt={PRELOADER_FRAMES[2].alt}
            className="h-full w-full object-cover"
            decoding="async"
          />
        </div>
      </div>

      {/* Right Micro HUD — centered vertically on >= sm, below strip on xs */}
      <span
        ref={rightHudRef}
        className="type-mono-micro text-ink-on-dark-muted tabular-nums mt-6 sm:mt-0 sm:fixed sm:top-1/2 sm:right-[var(--page-px)] sm:-translate-y-1/2"
      >
        [ 00 POR CENTO ]
      </span>
    </div>
  );
}
