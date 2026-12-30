'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';
import { WILKER_PROFILE } from '@/data/profile';
import { gsap, registerGSAP, useGSAP } from '@/lib/gsap';
import { MOTION } from '@/lib/motion';
import { useSmoothScroll } from '@/components/layout/SmoothScrollProvider';
import { FooterWordmarkCanvas } from '@/components/webgl/FooterWordmarkCanvas';
import { PillButton } from '@/components/ui/PillButton';

export interface FooterProps {
  wordmarkVideoSrc?: string;
}

const SOCIAL_LINKS = [
  { label: 'Behance', href: WILKER_PROFILE.links.behance },
  { label: 'LinkedIn', href: WILKER_PROFILE.links.linkedin },
  { label: 'WhatsApp', href: WILKER_PROFILE.links.whatsapp },
] as const;

export function Footer({ wordmarkVideoSrc }: FooterProps) {
  const { scrollTo } = useSmoothScroll();
  const [copied, setCopied] = useState(false);

  const footerRef = useRef<HTMLElement>(null);
  const wordmarkTriggerRef = useRef<HTMLDivElement>(null);
  const wordmarkRevealRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = useCallback(async () => {
    const email = WILKER_PROFILE.contact.email;
    let success = false;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
        success = true;
      }
    } catch {
      success = false;
    }

    if (!success) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = email;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        success = true;
      } catch {
        success = false;
      }
    }

    if (success) {
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2200);
    }
  }, []);

  // TL-05: Ascending clip-path reveal of the monumental masked wordmark on scroll
  useGSAP(
    () => {
      registerGSAP();
      const triggerEl = wordmarkTriggerRef.current;
      const revealEl = wordmarkRevealRef.current;
      if (!triggerEl || !revealEl) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          revealEl,
          {
            clipPath: 'inset(100% 0% 0% 0%)',
            y: 24,
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            ease: MOTION.ease.scrub,
            scrollTrigger: {
              trigger: triggerEl,
              start: 'top 96%',
              end: 'bottom bottom',
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      return () => {
        mm.revert();
      };
    },
    { scope: footerRef },
  );

  return (
    <footer
      id="contato"
      ref={footerRef}
      aria-labelledby="footer-heading"
      className="relative z-[var(--z-content)] border-t border-[var(--border-dark)] bg-cinema text-ink-on-dark"
    >
      {/* Top 2-Column Editorial Contact Block */}
      <div className="page-container pt-[clamp(4rem,8vw,7rem)] pb-[clamp(3rem,6vw,5.5rem)]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16">
          {/* Left Column: Monumental Headline */}
          <div className="space-y-4">
            <p className="type-mono-meta text-ink-on-dark-muted">
              CONTATO · ORÇAMENTO &amp; PROJETOS
            </p>
            <h2
              id="footer-heading"
              className="type-display-lg max-w-2xl text-ink-on-dark"
            >
              Tem um vídeo para tirar do papel?
            </h2>
            <p className="max-w-md text-[15px] leading-relaxed text-ink-on-dark-muted">
              {WILKER_PROFILE.availability}. Vamos conversar sobre o ritmo, o
              motion e o impacto do seu próximo projeto.
            </p>
          </div>

          {/* Right Column: Real Wilker Paiva Contact Details + CTA + Social Links */}
          <div className="flex flex-col gap-6 lg:items-end lg:text-right">
            <div className="space-y-2.5">
              {/* Clickable email + copy-to-clipboard with subtle feedback */}
              <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
                <a
                  href={`mailto:${WILKER_PROFILE.contact.email}`}
                  className="font-sans text-[clamp(1.125rem,2vw,1.5rem)] font-medium tracking-[-0.02em] text-ink-on-dark underline-offset-4 transition-opacity duration-[var(--dur-fast)] hover:underline hover:opacity-75"
                >
                  {WILKER_PROFILE.contact.email}
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copiar endereço de e-mail"
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--border-dark-pill)] bg-cinema-elevated px-3 font-mono text-[10px] font-medium tracking-[0.12em] text-ink-on-dark uppercase transition-colors duration-[var(--dur-fast)] hover:border-[var(--ink-on-dark)] hover:bg-cinema-subtle"
                >
                  {copied ? (
                    <>
                      <Check size={12} aria-hidden="true" className="text-status-online" />
                      <span>Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} aria-hidden="true" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>

              {/* WhatsApp Phone */}
              <div>
                <a
                  href={WILKER_PROFILE.contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-sans text-[clamp(1.0625rem,1.7vw,1.35rem)] font-medium tracking-[-0.015em] text-ink-on-dark-muted transition-colors duration-[var(--dur-fast)] hover:text-ink-on-dark"
                >
                  {WILKER_PROFILE.contact.phoneDisplay}
                </a>
              </div>

              {/* Location */}
              <p className="type-mono-meta pt-0.5 text-ink-on-dark-muted">
                {WILKER_PROFILE.locationFull}
              </p>
            </div>

            {/* Primary CTA Pill */}
            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
              <PillButton
                variant="primary"
                tone="dark"
                trailingArrow
                href={WILKER_PROFILE.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Pedir orçamento
              </PillButton>
            </div>

            {/* Inline Social Links */}
            <nav
              aria-label="Redes e portfólios externos"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 lg:justify-end"
            >
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-[13px] font-medium text-ink-on-dark-muted transition-colors duration-[var(--dur-fast)] hover:text-ink-on-dark"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight
                    size={14}
                    aria-hidden="true"
                    className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-snap)] group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
                  />
                </a>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Monumental Edge-to-Edge WebGL Masked Wordmark (TL-05) */}
      <div
        ref={wordmarkTriggerRef}
        className="w-full overflow-hidden px-[var(--page-px)] pb-[clamp(2rem,4vw,3.5rem)]"
      >
        <div
          ref={wordmarkRevealRef}
          className="mx-auto w-full max-w-[var(--container-max)] will-change-transform"
        >
          <FooterWordmarkCanvas videoSrc={wordmarkVideoSrc} />
        </div>
      </div>

      {/* Sub-Footer Legal, Dev Credit & Scroll-to-Top */}
      <div className="border-t border-[var(--border-dark)]">
        <div className="page-container flex flex-col items-center gap-3 py-5 text-center md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:text-left">
          <p className="type-mono-micro text-ink-on-dark-muted md:justify-self-start">
            © 2026 WILKER PAIVA · {WILKER_PROFILE.roleUpper}
          </p>

          <p className="type-mono-micro text-ink-on-dark-muted md:justify-self-center">
            Desenvolvido por{' '}
            <a
              href="https://gabson-roger.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-on-dark underline-offset-4 transition-opacity duration-[var(--dur-fast)] hover:underline hover:opacity-75"
            >
              Gabson Roger
            </a>
          </p>

          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="group inline-flex cursor-pointer items-center gap-1.5 font-mono text-[length:var(--text-mono-micro)] font-medium tracking-[0.14em] text-ink-on-dark uppercase transition-opacity duration-[var(--dur-fast)] hover:opacity-65 md:justify-self-end"
          >
            <span>Voltar ao topo</span>
            <ArrowUp
              size={13}
              aria-hidden="true"
              className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-snap)] group-hover:-translate-y-[2px]"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}
