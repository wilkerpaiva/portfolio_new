'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, registerGSAP, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { MOTION, REDUCED_MOTION_QUERY } from '@/lib/motion';
import { WILKER_PROFILE } from '@/data/profile';
import { useSmoothScroll } from '@/components/layout/SmoothScrollProvider';
import { PillButton } from '@/components/ui/PillButton';
import { WilkerWordmark } from '@/components/ui/WilkerWordmark';

export type HeaderTheme = 'hero-dark' | 'scrolled-dark';

export interface HeaderProps {
  heroSelector?: string;
  onOpenReel?: () => void;
  onOpenAbout?: () => void;
  onRequestQuote?: () => void;
}

const NAV_ITEMS = [
  { id: 'projetos', label: 'Projetos', index: '01', target: '#projetos' },
  { id: 'sobre', label: 'Sobre', index: '02', target: null },
  { id: 'contato', label: 'Contato', index: '03', target: '#contato' },
] as const;

export function Header({
  heroSelector = '#hero',
  onOpenReel,
  onOpenAbout,
  onRequestQuote,
}: HeaderProps) {
  const { scrollTo, stop, start } = useSmoothScroll();
  const [theme, setTheme] = useState<HeaderTheme>('hero-dark');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const mobileOverlayRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  const isScrolled = theme === 'scrolled-dark';
  const pillTone = 'dark' as const;

  // TL-02: Switch Header glass state & reveal centered wordmark at 85% of Hero height
  useGSAP(
    () => {
      registerGSAP();

      const heroEl = document.querySelector<HTMLElement>(heroSelector);
      if (!heroEl) {
        setTheme('scrolled-dark');
        return;
      }

      const trigger = ScrollTrigger.create({
        trigger: heroEl,
        start: 'bottom-=15% top',
        onEnter: () => setTheme('scrolled-dark'),
        onLeaveBack: () => setTheme('hero-dark'),
      });

      // Sync initial state if page loads scrolled past Hero
      const rect = heroEl.getBoundingClientRect();
      if (rect.bottom <= rect.height * 0.15) {
        setTheme('scrolled-dark');
      } else {
        setTheme('hero-dark');
      }

      return () => {
        trigger.kill();
      };
    },
    { dependencies: [heroSelector] },
  );

  // GSAP Mobile Menu opening choreography
  useGSAP(
    () => {
      const overlay = mobileOverlayRef.current;
      if (!mobileMenuOpen || !overlay) {
        return;
      }

      const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
      const navLinks = overlay.querySelectorAll<HTMLElement>('[data-mobile-nav-item]');
      const footerBlock = overlay.querySelector<HTMLElement>('[data-mobile-nav-footer]');

      if (prefersReduced) {
        gsap.set(overlay, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });
        gsap.set(navLinks, { y: 0, opacity: 1 });
        if (footerBlock) gsap.set(footerBlock, { y: 0, opacity: 1 });
        return;
      }

      const tl = gsap.timeline();
      tl.fromTo(
        overlay,
        { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.96 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 0.55,
          ease: MOTION.ease.cinema,
        },
      ).fromTo(
        navLinks,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.48,
          stagger: MOTION.stagger.nav,
          ease: MOTION.ease.editorial,
        },
        0.18,
      );

      if (footerBlock) {
        tl.fromTo(
          footerBlock,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.42,
            ease: MOTION.ease.editorial,
          },
          0.32,
        );
      }

      return () => {
        tl.kill();
      };
    },
    { scope: mobileOverlayRef, dependencies: [mobileMenuOpen] },
  );

  const closeMobileMenu = useCallback(
    (restoreFocus = false) => {
      const overlay = mobileOverlayRef.current;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia(REDUCED_MOTION_QUERY).matches;

      const finalize = () => {
        setMobileMenuOpen(false);
        start();
        if (restoreFocus) {
          requestAnimationFrame(() => menuTriggerRef.current?.focus());
        }
      };

      if (!overlay || prefersReduced) {
        finalize();
        return;
      }

      gsap.to(overlay, {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 0.36,
        ease: MOTION.ease.cinema,
        onComplete: finalize,
      });
    },
    [start],
  );

  const openMobileMenu = useCallback(() => {
    stop();
    setMobileMenuOpen(true);
  }, [stop]);

  // Lock Lenis, close on Escape, and auto-close when resizing to tablet/desktop
  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMobileMenu(true);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
        start();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileMenuOpen, closeMobileMenu, start]);

  const handleNavAction = useCallback(
    (item: (typeof NAV_ITEMS)[number], fromMobile = false) => {
      const run = () => {
        if (item.id === 'sobre') {
          onOpenAbout?.();
          return;
        }
        if (item.target) {
          scrollTo(item.target, { offset: -20 });
        }
      };

      if (fromMobile) {
        closeMobileMenu(false);
        window.setTimeout(run, 380);
      } else {
        run();
      }
    },
    [closeMobileMenu, onOpenAbout, scrollTo],
  );

  const handleQuoteAction = useCallback(
    (fromMobile = false) => {
      const run = () => {
        if (onRequestQuote) {
          onRequestQuote();
          return;
        }
        const contactEl = document.querySelector<HTMLElement>('#contato');
        if (contactEl) {
          scrollTo(contactEl, { offset: -20 });
        } else {
          window.open(WILKER_PROFILE.contact.whatsappUrl, '_blank', 'noopener,noreferrer');
        }
      };

      if (fromMobile) {
        closeMobileMenu(false);
        window.setTimeout(run, 380);
      } else {
        run();
      }
    },
    [closeMobileMenu, onRequestQuote, scrollTo],
  );

  const handleReelAction = useCallback(
    (fromMobile = false) => {
      if (fromMobile) {
        closeMobileMenu(false);
        window.setTimeout(() => onOpenReel?.(), 380);
      } else {
        onOpenReel?.();
      }
    },
    [closeMobileMenu, onOpenReel],
  );

  return (
    <>
      <header
        ref={headerRef}
        data-theme={theme}
        className={[
          'fixed top-0 right-0 left-0 z-[var(--z-header)] h-[var(--header-height)]',
          'transition-[background-color,border-color,color,backdrop-filter] duration-[var(--dur-base)] ease-[var(--ease-editorial)]',
          isScrolled
            ? 'border-b border-[var(--border-dark)] bg-[var(--glass-cinema-header)] text-ink-on-dark backdrop-blur-[14px]'
            : 'border-b border-transparent bg-gradient-to-b from-[var(--scrim-header-dark)] to-transparent text-ink-on-dark',
        ].join(' ')}
      >
        <div className="mx-auto grid h-full w-full max-w-[var(--container-max)] grid-cols-[1fr_auto_1fr] items-center px-[var(--page-px)]">
          {/* Zone 1 (Left): Desktop Nav Links / Mobile Menu Pill */}
          <div className="flex items-center justify-start">
            <nav aria-label="Navegação principal" className="hidden items-center gap-6 md:flex">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavAction(item)}
                  className="type-nav cursor-pointer text-ink-on-dark transition-opacity duration-[var(--dur-fast)] hover:opacity-70"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="md:hidden">
              <PillButton
                ref={menuTriggerRef}
                variant="ghost"
                tone={pillTone}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                onClick={() => (mobileMenuOpen ? closeMobileMenu(true) : openMobileMenu())}
                className="!h-[34px] !px-3.5"
              >
                {mobileMenuOpen ? 'Fechar' : 'Menu'}
              </PillButton>
            </div>
          </div>

          {/* Zone 2 (Center): Compact Wordmark (hidden over Hero, revealed on scroll) */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => scrollTo(0)}
              tabIndex={isScrolled ? 0 : -1}
              aria-hidden={!isScrolled}
              aria-label="Wilker Paiva — voltar ao topo"
              className={[
                'cursor-pointer transition-[opacity,transform] duration-[var(--dur-base)] ease-[var(--ease-editorial)]',
                isScrolled
                  ? 'pointer-events-auto translate-y-0 opacity-100'
                  : 'pointer-events-none -translate-y-2 opacity-0',
              ].join(' ')}
            >
              <span className="hidden sm:inline-flex">
                <WilkerWordmark variant="compact" decorative />
              </span>
              <span className="inline-flex sm:hidden">
                <WilkerWordmark variant="monogram" decorative className="w-7" />
              </span>
            </button>
          </div>

          {/* Zone 3 (Right): Action Pills */}
          <div className="flex items-center justify-end">
            <div className="hidden items-center gap-2.5 md:flex">
              <PillButton
                variant="ghost"
                tone={pillTone}
                leadingDot
                onClick={() => handleReelAction(false)}
              >
                Ver o reel
              </PillButton>

              <PillButton
                variant="primary"
                tone={pillTone}
                trailingArrow
                onClick={() => handleQuoteAction(false)}
              >
                Pedir orçamento
              </PillButton>
            </div>

            {/* Compact CTA on mobile (< 768px) */}
            <div className="md:hidden">
              <PillButton
                variant="ghost"
                tone={pillTone}
                leadingDot
                onClick={() => handleReelAction(false)}
                className="!h-[34px] !px-3.5"
              >
                Ver reel
              </PillButton>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Fullscreen Navigation Overlay (GSAP animated) */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          ref={mobileOverlayRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
          className="fixed inset-0 z-[var(--z-drawer)] flex flex-col justify-between bg-cinema text-ink-on-dark md:hidden"
        >
          {/* Top Bar mirroring fixed Header height */}
          <div className="flex h-[var(--header-height)] items-center justify-between border-b border-[var(--border-dark)] px-[var(--page-px)]">
            <PillButton
              variant="ghost"
              tone="dark"
              onClick={() => closeMobileMenu(true)}
              className="!h-[34px] !px-3.5"
            >
              Fechar
            </PillButton>

            <WilkerWordmark variant="monogram" decorative className="w-7 text-ink-on-dark" />

            <PillButton
              variant="ghost"
              tone="dark"
              leadingDot
              onClick={() => handleReelAction(true)}
              className="!h-[34px] !px-3.5"
            >
              Ver reel
            </PillButton>
          </div>

          {/* Editorial Navigation List */}
          <nav
            aria-label="Navegação mobile"
            className="flex flex-1 flex-col justify-center gap-2 px-[var(--page-px)]"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                data-mobile-nav-item
                onClick={() => handleNavAction(item, true)}
                className="group flex items-baseline justify-between border-b border-[var(--border-dark)] py-5 text-left"
              >
                <span className="font-sans text-[clamp(2rem,9vw,2.75rem)] font-semibold leading-none tracking-[-0.03em] text-ink-on-dark transition-opacity duration-[var(--dur-fast)] group-active:opacity-65">
                  {item.label}
                </span>
                <span className="type-mono-micro text-ink-on-dark-muted">
                  [ {item.index} ]
                </span>
              </button>
            ))}

            <div data-mobile-nav-item className="mt-7 flex flex-wrap items-center gap-3">
              <PillButton
                variant="primary"
                tone="dark"
                trailingArrow
                onClick={() => handleQuoteAction(true)}
              >
                Pedir orçamento
              </PillButton>
              <PillButton
                variant="ghost"
                tone="dark"
                leadingDot
                onClick={() => handleReelAction(true)}
              >
                Ver o reel
              </PillButton>
            </div>
          </nav>

          {/* Footer metadata inside Mobile Drawer */}
          <div
            data-mobile-nav-footer
            className="space-y-3 border-t border-[var(--border-dark)] px-[var(--page-px)] py-6"
          >
            <p className="type-mono-micro text-ink-on-dark-muted">
              {WILKER_PROFILE.locationFull}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-ink-on-dark">
              <a
                href={`mailto:${WILKER_PROFILE.contact.email}`}
                className="underline-offset-4 hover:underline"
              >
                {WILKER_PROFILE.contact.email}
              </a>
              <a
                href={WILKER_PROFILE.links.behance}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-ink-on-dark-muted hover:text-ink-on-dark"
              >
                Behance <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a
                href={WILKER_PROFILE.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-ink-on-dark-muted hover:text-ink-on-dark"
              >
                LinkedIn <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
