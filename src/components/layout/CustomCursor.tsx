'use client';

import { useEffect, useRef } from 'react';
import { gsap, registerGSAP } from '@/lib/gsap';
import { MOTION, REDUCED_MOTION_QUERY } from '@/lib/motion';

export interface CustomCursorProps {
  disabled?: boolean;
}

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

export function CustomCursor({ disabled = false }: CustomCursorProps) {
  const pillRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const visibleRef = useRef(false);

  useEffect(() => {
    registerGSAP();

    const pill = pillRef.current;
    const labelEl = labelRef.current;
    if (!pill || !labelEl) {
      return;
    }

    const finePointerMq = window.matchMedia(FINE_POINTER_QUERY);
    const reducedMotionMq = window.matchMedia(REDUCED_MOTION_QUERY);

    const hideCursor = () => {
      if (!visibleRef.current) return;
      visibleRef.current = false;
      gsap.to(pill, {
        opacity: 0,
        scale: 0.72,
        duration: MOTION.duration.micro,
        ease: MOTION.ease.snap,
        overwrite: 'auto',
      });
    };

    if (disabled || !finePointerMq.matches || reducedMotionMq.matches) {
      gsap.set(pill, { opacity: 0, scale: 0.72 });
      visibleRef.current = false;
      return;
    }

    gsap.set(pill, { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.72 });

    const quickX = gsap.quickTo(pill, 'x', { duration: 0.24, ease: 'power3.out' });
    const quickY = gsap.quickTo(pill, 'y', { duration: 0.24, ease: 'power3.out' });

    const resolveCursorLabel = (target: EventTarget | null): string | null => {
      if (!(target instanceof Element)) return null;
      // Do not display over Header controls even when overlapping Hero
      if (target.closest('header')) return null;
      const host = target.closest<HTMLElement>('[data-cursor]');
      return host?.getAttribute('data-cursor') ?? null;
    };

    const handlePointerMove = (event: PointerEvent) => {
      quickX(event.clientX);
      quickY(event.clientY);

      const nextLabel = resolveCursorLabel(event.target);
      if (nextLabel) {
        if (labelEl.textContent !== nextLabel) {
          labelEl.textContent = nextLabel;
        }
        if (!visibleRef.current) {
          visibleRef.current = true;
          gsap.to(pill, {
            opacity: 1,
            scale: 1,
            duration: MOTION.duration.micro,
            ease: MOTION.ease.editorial,
            overwrite: 'auto',
          });
        }
      } else {
        hideCursor();
      }
    };

    const handlePointerLeave = () => {
      hideCursor();
    };

    const handlePointerDown = () => {
      if (!visibleRef.current) return;
      gsap.to(pill, { scale: 0.92, duration: 0.14, ease: MOTION.ease.snap });
    };

    const handlePointerUp = () => {
      if (!visibleRef.current) return;
      gsap.to(pill, { scale: 1, duration: 0.18, ease: MOTION.ease.editorial });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handlePointerLeave);
      gsap.killTweensOf(pill);
    };
  }, [disabled]);

  return (
    <div
      ref={pillRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[var(--z-cursor)] hidden items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--border-dark-pill)] bg-cinema px-3.5 py-2 text-ink-on-dark opacity-0 shadow-[var(--shadow-card-hover)] will-change-transform md:inline-flex"
    >
      <span className="h-[5px] w-[5px] shrink-0 rounded-full bg-signal" />
      <span
        ref={labelRef}
        className="font-mono text-[10px] font-medium leading-none tracking-[0.16em] uppercase"
      >
        ASSISTIR
      </span>
    </div>
  );
}
