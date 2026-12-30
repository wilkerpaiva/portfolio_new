'use client';

import { useRef } from 'react';
import { WILKER_PROFILE } from '@/data/profile';
import { gsap, registerGSAP, useGSAP } from '@/lib/gsap';
import { MOTION, REDUCED_MOTION_QUERY } from '@/lib/motion';
import { HeroShowreelCanvas } from '@/components/webgl/HeroShowreelCanvas';
import { WilkerWordmark } from '@/components/ui/WilkerWordmark';

export interface HeroShowreelProps {
  introComplete: boolean;
  replayKey?: number;
  videoSrc?: string;
  posterUrl?: string;
  onOpenReel?: () => void;
}

export function HeroShowreel({
  introComplete,
  replayKey = 0,
  videoSrc,
  posterUrl = '/media/hero/poster.webp',
  onOpenReel,
}: HeroShowreelProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const wordmarkWrapRef = useRef<HTMLDivElement>(null);
  const hudWrapRef = useRef<HTMLDivElement>(null);

  // Entrance stagger once Preloader finishes
  useGSAP(
    () => {
      registerGSAP();
      const section = sectionRef.current;
      if (!introComplete || !section) {
        return;
      }

      const targets = section.querySelectorAll<HTMLElement>('[data-hero-reveal]');
      const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;

      if (prefersReduced) {
        gsap.set(targets, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        targets,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION.duration.reveal,
          stagger: 0.08,
          ease: MOTION.ease.editorial,
        },
      );
    },
    { scope: sectionRef, dependencies: [introComplete, replayKey] },
  );

  // TL-02: Vertical parallax of central wordmark (-18%) & subtle HUD lift on scroll
  useGSAP(
    () => {
      registerGSAP();
      const section = sectionRef.current;
      const wordmarkWrap = wordmarkWrapRef.current;
      const hudWrap = hudWrapRef.current;

      if (!section || !wordmarkWrap || !hudWrap) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to(wordmarkWrap, {
          yPercent: -18,
          ease: MOTION.ease.scrub,
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });

        gsap.to(hudWrap, {
          y: -22,
          opacity: 0.35,
          ease: MOTION.ease.scrub,
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="Showreel Wilker Paiva"
      data-cursor="VER REEL"
      className="relative flex h-[100svh] min-h-[620px] w-full flex-col justify-between overflow-hidden bg-cinema text-ink-on-dark"
    >
      {/* Layer 0: WebGL Three.js Showreel Canvas + VideoTexture + HTML5 fallback */}
      <HeroShowreelCanvas videoSrc={videoSrc} posterUrl={posterUrl} />

      {/* Layer 1: Darkroom Veil, Optical Center Halo & Top/Bottom Legibility Scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[var(--scrim-hero-veil)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{ background: 'var(--scrim-hero-wordmark-halo)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-[30%] bg-gradient-to-b from-[var(--scrim-hero-top)] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[34%] bg-gradient-to-t from-[var(--scrim-hero-bottom)] to-transparent"
      />

      {/* Layer 2 & 3: Centered Monumental Wordmark + Bottom Technical HUD */}
      <div className="relative z-[var(--z-content)] flex h-full w-full flex-col justify-between px-[var(--page-px)] pt-[var(--header-height)] pb-[clamp(20px,3vh,36px)]">
        {/* Layer 2: Centered Wordmark with TL-02 Parallax */}
        <div
          ref={wordmarkWrapRef}
          className="my-auto flex w-full items-center justify-center py-6 will-change-transform"
        >
          <div
            data-hero-reveal
            className="w-full max-w-[clamp(280px,78vw,1180px)]"
          >
            <h1 className="sr-only">
              {WILKER_PROFILE.name} — {WILKER_PROFILE.role}
            </h1>
            {onOpenReel ? (
              <button
                type="button"
                onClick={onOpenReel}
                aria-label="Assistir ao Showreel de Wilker Paiva"
                className="group block w-full cursor-pointer text-left focus-visible:rounded-[var(--radius-sm)]"
              >
                <WilkerWordmark
                  variant="display"
                  decorative
                  style={{ filter: 'var(--shadow-hero-wordmark)' }}
                  className="text-[var(--ink-pure-white)] transition-opacity duration-[var(--dur-base)] ease-[var(--ease-editorial)] group-hover:opacity-90"
                />
              </button>
            ) : (
              <WilkerWordmark
                variant="display"
                decorative
                style={{ filter: 'var(--shadow-hero-wordmark)' }}
                className="text-[var(--ink-pure-white)]"
              />
            )}
          </div>
        </div>

        {/* Layer 3: Minimalist Bottom HUD Corners */}
        <div
          ref={hudWrapRef}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end will-change-transform"
        >
          <div data-hero-reveal className="space-y-1">
            <p className="type-mono-meta text-ink-on-dark-muted">
              {WILKER_PROFILE.roleUpper}
            </p>
            <p className="text-[14px] font-normal leading-snug text-ink-on-dark sm:text-[15px]">
              {WILKER_PROFILE.tagline}
            </p>
          </div>

          <div data-hero-reveal className="space-y-1 sm:text-right">
            <p className="type-mono-meta text-ink-on-dark-muted">
              {WILKER_PROFILE.locationShort}
            </p>
            <p className="text-[14px] font-normal leading-snug text-ink-on-dark sm:text-[15px]">
              {WILKER_PROFILE.experienceSummary}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
