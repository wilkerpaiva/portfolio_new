'use client';

import { useCallback, useEffect, useRef } from 'react';
import { ArrowUpRight, Mail, X } from 'lucide-react';
import { WILKER_PROFILE } from '@/data/profile';
import { gsap, registerGSAP, useGSAP } from '@/lib/gsap';
import { MOTION, REDUCED_MOTION_QUERY } from '@/lib/motion';
import { useSmoothScroll } from '@/components/layout/SmoothScrollProvider';
import { PillButton } from '@/components/ui/PillButton';
import { TimecodeBadge } from '@/components/ui/TimecodeBadge';

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(',');

  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => el.offsetParent !== null,
  );
}

export interface AboutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AboutDrawer({ isOpen, onClose }: AboutDrawerProps) {
  const { stop, start } = useSmoothScroll();

  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const isClosingRef = useRef(false);

  const handleCloseAnimated = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia(REDUCED_MOTION_QUERY).matches;

    const finish = () => {
      isClosingRef.current = false;
      onClose();
    };

    if (!backdrop || !panel || prefersReduced) {
      finish();
      return;
    }

    const tl = gsap.timeline({ onComplete: finish });
    tl.to(panel, {
      xPercent: 100,
      duration: 0.34,
      ease: MOTION.ease.cinema,
    }).to(
      backdrop,
      {
        opacity: 0,
        duration: 0.24,
        ease: 'power2.out',
      },
      0.08,
    );
  }, [onClose]);

  // Lock Lenis, focus trap & Escape handler
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    isClosingRef.current = false;
    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
    stop();

    const frameId = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleCloseAnimated();
        return;
      }

      if (event.key === 'Tab') {
        const panel = panelRef.current;
        if (!panel) return;

        const focusables = getFocusableElements(panel);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', handleKeyDown);
      start();
      previouslyFocusedRef.current?.focus?.();
    };
  }, [isOpen, stop, start, handleCloseAnimated]);

  // GSAP slide-over entrance
  useGSAP(
    () => {
      registerGSAP();
      const backdrop = backdropRef.current;
      const panel = panelRef.current;
      if (!isOpen || !backdrop || !panel) {
        return;
      }

      const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
      if (prefersReduced) {
        gsap.set(backdrop, { opacity: 1 });
        gsap.set(panel, { xPercent: 0 });
        return;
      }

      const tl = gsap.timeline();
      tl.fromTo(
        backdrop,
        { opacity: 0 },
        { opacity: 1, duration: 0.28, ease: 'power2.out' },
      ).fromTo(
        panel,
        { xPercent: 100 },
        { xPercent: 0, duration: MOTION.duration.ui, ease: MOTION.ease.editorial },
        0,
      );

      return () => {
        tl.kill();
      };
    },
    { dependencies: [isOpen] },
  );

  if (!isOpen) {
    return null;
  }

  return (
    <div
      ref={backdropRef}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleCloseAnimated();
        }
      }}
      className="fixed inset-0 z-[var(--z-drawer)] flex justify-end bg-[var(--bg-drawer-backdrop)] backdrop-blur-[6px]"
    >
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-drawer-title"
        data-lenis-prevent
        className="flex h-full w-[min(560px,100vw)] flex-col overflow-y-auto border-l border-[var(--border-dark)] bg-cinema-elevated text-ink-on-dark shadow-[var(--shadow-lightbox)] will-change-transform"
      >
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[var(--border-dark)] bg-[var(--glass-cinema-header)] px-6 py-4 backdrop-blur-[12px] sm:px-8">
          <span className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--border-dark)] bg-cinema px-3 py-1">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-status-online"
            />
            <span className="type-mono-micro text-ink-on-dark">
              DISPONÍVEL PARA PROJETOS
            </span>
          </span>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleCloseAnimated}
            aria-label="Fechar painel Sobre"
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--border-dark-pill)] bg-[var(--glass-dark-subtle)] px-3.5 text-[length:var(--text-nav)] font-medium text-ink-on-dark transition-colors duration-[var(--dur-fast)] hover:border-[var(--ink-on-dark)] hover:bg-[var(--glass-dark)]"
          >
            <span>Fechar</span>
            <X size={14} aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex flex-1 flex-col gap-8 px-6 py-7 sm:px-8">
          {/* Identity Block */}
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-dark)] bg-cinema">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={WILKER_PROFILE.avatarUrl}
                alt={`Retrato de ${WILKER_PROFILE.name}`}
                decoding="async"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="space-y-1">
              <h2 id="about-drawer-title" className="type-heading-sm text-ink-on-dark">
                {WILKER_PROFILE.name}
              </h2>
              <p className="text-[14px] text-ink-on-dark-muted">{WILKER_PROFILE.role}</p>
              <p className="type-mono-micro text-ink-on-dark-muted">
                {WILKER_PROFILE.locationFull} · {WILKER_PROFILE.experienceSummary}
              </p>
            </div>
          </div>

          {/* Availability note & Bio */}
          <div className="space-y-3 border-t border-[var(--border-dark)] pt-6">
            <p className="type-mono-meta text-ink-on-dark-muted">PERFIL</p>
            {WILKER_PROFILE.bio.map((paragraph) => (
              <p
                key={paragraph}
                className="text-[15px] leading-relaxed text-ink-on-dark-muted"
              >
                {paragraph}
              </p>
            ))}
            <p className="pt-1 text-[13px] font-medium text-ink-on-dark">
              {WILKER_PROFILE.availability}.
            </p>
          </div>

          {/* Experience Timeline */}
          <div className="space-y-4 border-t border-[var(--border-dark)] pt-6">
            <p className="type-mono-meta text-ink-on-dark-muted">EXPERIÊNCIA</p>
            <ul className="space-y-4">
              {WILKER_PROFILE.experience.map((item) => (
                <li
                  key={item.company}
                  className="space-y-1 rounded-[var(--radius-card)] border border-[var(--border-dark)] bg-cinema p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="type-card-title text-ink-on-dark">
                      {item.company}
                    </span>
                    <span className="type-mono-micro text-ink-on-dark-muted">
                      {item.period}
                    </span>
                  </div>
                  <p className="text-[13px] font-medium text-ink-on-dark">
                    {item.role}
                  </p>
                  <p className="text-[13px] leading-relaxed text-ink-on-dark-muted">
                    {item.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Specialties & Tools */}
          <div className="space-y-4 border-t border-[var(--border-dark)] pt-6">
            <p className="type-mono-meta text-ink-on-dark-muted">
              ESPECIALIDADES &amp; SOFTWARES
            </p>
            <ul className="grid grid-cols-1 gap-1.5 text-[14px] text-ink-on-dark-muted sm:grid-cols-2">
              {WILKER_PROFILE.specialties.map((specialty) => (
                <li key={specialty} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-signal"
                  />
                  <span>{specialty}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-2 pt-2">
              {WILKER_PROFILE.tools.map((tool) => (
                <TimecodeBadge key={tool} tone="cinema">
                  {tool}
                </TimecodeBadge>
              ))}
            </div>
          </div>

          {/* Direct Contact CTAs */}
          <div className="mt-auto space-y-4 border-t border-[var(--border-dark)] pt-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <PillButton
                variant="primary"
                tone="dark"
                trailingArrow
                href={WILKER_PROFILE.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Falar no WhatsApp
              </PillButton>

              <PillButton
                variant="ghost"
                tone="dark"
                href={`mailto:${WILKER_PROFILE.contact.email}`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Mail size={13} aria-hidden="true" />
                  Enviar e-mail
                </span>
              </PillButton>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-ink-on-dark-muted">
              <a
                href={`mailto:${WILKER_PROFILE.contact.email}`}
                className="font-mono text-[11px] tracking-[0.06em] hover:text-ink-on-dark"
              >
                {WILKER_PROFILE.contact.email}
              </a>
              <a
                href={WILKER_PROFILE.links.behance}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-ink-on-dark"
              >
                Behance <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a
                href={WILKER_PROFILE.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-ink-on-dark"
              >
                LinkedIn <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
