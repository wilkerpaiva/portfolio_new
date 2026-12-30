import { useId, type SVGProps } from 'react';

/**
 * Shared geometric vector paths for the monumental "WILKER" wordmark.
 * Exported so WebGL/SVG masks in the Footer (Etapa 06) and Glass Hero reuse the exact same geometry.
 * Signature detail: the "K" incorporates an intentional vertical splice/playhead aperture.
 */
export const WILKER_WORDMARK_VIEWBOX = '0 0 832 160';

export const WILKER_WORDMARK_PATHS = {
  W: 'M0 0 H32 L54 114 L78 22 H106 L130 114 L152 0 H184 L150 160 H116 L92 70 L68 160 H34 Z',
  I: 'M208 0 H242 V160 H208 Z',
  L: 'M268 0 H302 V128 H378 V160 H268 Z',
  KStem: 'M400 0 H434 V160 H400 Z',
  KChevron: 'M444 80 L498 0 H536 L480 80 L536 160 H498 Z',
  E: 'M560 0 H674 V30 H594 V65 H662 V93 H594 V130 H674 V160 H560 Z',
  R: 'M700 0 H778 C808 0 828 19 828 48 C828 70 816 86 796 93 L832 160 H794 L762 96 H734 V160 H700 Z M734 28 V68 H776 C789 68 796 60 796 48 C796 36 789 28 776 28 Z',
} as const;

const WILKER_WORDMARK_MASK_SVG = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${WILKER_WORDMARK_VIEWBOX}" preserveAspectRatio="none">`,
  `<path fill="#ffffff" d="${WILKER_WORDMARK_PATHS.W}"/>`,
  `<path fill="#ffffff" d="${WILKER_WORDMARK_PATHS.I}"/>`,
  `<path fill="#ffffff" d="${WILKER_WORDMARK_PATHS.L}"/>`,
  `<path fill="#ffffff" d="${WILKER_WORDMARK_PATHS.KStem}"/>`,
  `<path fill="#ffffff" d="${WILKER_WORDMARK_PATHS.KChevron}"/>`,
  `<path fill="#ffffff" d="${WILKER_WORDMARK_PATHS.E}"/>`,
  `<path fill="#ffffff" fill-rule="evenodd" d="${WILKER_WORDMARK_PATHS.R}"/>`,
  '</svg>',
].join('');

export const WILKER_WORDMARK_MASK_DATA_URI = `url("data:image/svg+xml,${encodeURIComponent(WILKER_WORDMARK_MASK_SVG)}")`;

export type WilkerWordmarkVariant = 'display' | 'compact' | 'monogram';
export type WilkerWordmarkSurface = 'solid' | 'glass';

export interface WilkerWordmarkProps
  extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  variant?: WilkerWordmarkVariant;
  surface?: WilkerWordmarkSurface;
  label?: string;
  decorative?: boolean;
}

export function WilkerWordmark({
  variant = 'display',
  surface = 'solid',
  label = 'Wilker Paiva',
  decorative = false,
  className = '',
  ...svgProps
}: WilkerWordmarkProps) {
  const uid = useId().replace(/:/g, '');
  const accessibilityProps = decorative
    ? { 'aria-hidden': true as const }
    : { role: 'img' as const, 'aria-label': label };

  if (variant === 'monogram') {
    return (
      <svg
        viewBox="0 0 116 64"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
        className={['block h-auto select-none', className].filter(Boolean).join(' ')}
        {...accessibilityProps}
        {...svgProps}
      >
        {/* W */}
        <path d="M0 0 H12.5 L21 44 L30.5 8 H41.5 L51 44 L59.5 0 H72 L58.5 64 H45.5 L36 28 L26.5 64 H13.5 Z" />
        {/* Vertical splice bar + P bowl */}
        <path
          fillRule="evenodd"
          d="M78 0 H100 C110.5 0 116 7 116 18.5 C116 30 110.5 37 100 37 H91 V64 H78 Z M91 11 V26 H99 C103 26 105.2 23.2 105.2 18.5 C105.2 13.8 103 11 99 11 Z"
        />
      </svg>
    );
  }

  if (variant === 'compact') {
    return (
      <span
        className={[
          'inline-flex items-center gap-2.5 select-none leading-none',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...(decorative ? { 'aria-hidden': true } : { 'aria-label': label })}
      >
        <svg
          viewBox="0 0 116 64"
          fill="currentColor"
          xmlns="http://www.w3.org/2000/svg"
          className="h-[13px] w-auto shrink-0"
          aria-hidden="true"
        >
          <path d="M0 0 H12.5 L21 44 L30.5 8 H41.5 L51 44 L59.5 0 H72 L58.5 64 H45.5 L36 28 L26.5 64 H13.5 Z" />
          <path
            fillRule="evenodd"
            d="M78 0 H100 C110.5 0 116 7 116 18.5 C116 30 110.5 37 100 37 H91 V64 H78 Z M91 11 V26 H99 C103 26 105.2 23.2 105.2 18.5 C105.2 13.8 103 11 99 11 Z"
          />
        </svg>
        <span className="font-display text-[13px] font-extrabold uppercase tracking-[0.22em]">
          WILKER PAIVA
        </span>
      </span>
    );
  }

  if (surface === 'glass') {
    const sheenId = `wilker-glass-sheen-${uid}`;
    const strokeId = `wilker-glass-stroke-${uid}`;
    const clipId = `wilker-glass-clip-${uid}`;

    return (
      <span
        className={['relative block aspect-[832/160] w-full select-none', className]
          .filter(Boolean)
          .join(' ')}
        {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}
      >
        {/* Layer 1: True optical frosted glass masked strictly to the WILKER vector letterforms */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block"
          style={{
            background: 'var(--glass-wordmark-surface)',
            backdropFilter: 'blur(12px) saturate(135%) brightness(1.08)',
            WebkitBackdropFilter: 'blur(12px) saturate(135%) brightness(1.08)',
            maskImage: WILKER_WORDMARK_MASK_DATA_URI,
            WebkitMaskImage: WILKER_WORDMARK_MASK_DATA_URI,
            maskSize: '100% 100%',
            WebkitMaskSize: '100% 100%',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
            maskPosition: 'center',
            WebkitMaskPosition: 'center',
          }}
        />

        {/* Layer 2: Specular glass sheen + crisp luminous bevel rim clipped inside exact letter silhouette */}
        <svg
          viewBox={WILKER_WORDMARK_VIEWBOX}
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
          style={{ filter: 'var(--shadow-hero-wordmark-glass)' }}
          className="pointer-events-none relative block h-full w-full overflow-visible"
          {...svgProps}
        >
          <defs>
            <linearGradient id={sheenId} x1="0%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.13" />
              <stop offset="36%" stopColor="#FFFFFF" stopOpacity="0.03" />
              <stop offset="68%" stopColor="#FFFFFF" stopOpacity="0.01" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.07" />
            </linearGradient>

            <linearGradient id={strokeId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.48" />
            </linearGradient>

            <clipPath id={clipId}>
              <path d={WILKER_WORDMARK_PATHS.W} />
              <path d={WILKER_WORDMARK_PATHS.I} />
              <path d={WILKER_WORDMARK_PATHS.L} />
              <path d={WILKER_WORDMARK_PATHS.KStem} />
              <path d={WILKER_WORDMARK_PATHS.KChevron} />
              <path d={WILKER_WORDMARK_PATHS.E} />
              <path clipRule="evenodd" d={WILKER_WORDMARK_PATHS.R} />
            </clipPath>
          </defs>

          {/* Subtle glossy interior sheen + inner beveled rim */}
          <g clipPath={`url(#${clipId})`}>
            <rect x="0" y="0" width="832" height="160" fill={`url(#${sheenId})`} />
            <g
              fill="none"
              stroke={`url(#${strokeId})`}
              strokeWidth="3.2"
              strokeLinejoin="miter"
            >
              <path d={WILKER_WORDMARK_PATHS.W} />
              <path d={WILKER_WORDMARK_PATHS.I} />
              <path d={WILKER_WORDMARK_PATHS.L} />
              <path d={WILKER_WORDMARK_PATHS.KStem} />
              <path d={WILKER_WORDMARK_PATHS.KChevron} />
              <path d={WILKER_WORDMARK_PATHS.E} />
              <path fillRule="evenodd" d={WILKER_WORDMARK_PATHS.R} />
            </g>
          </g>
        </svg>
      </span>
    );
  }

  return (
    <svg
      viewBox={WILKER_WORDMARK_VIEWBOX}
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
      className={['block h-auto w-full select-none', className].filter(Boolean).join(' ')}
      {...accessibilityProps}
      {...svgProps}
    >
      <path d={WILKER_WORDMARK_PATHS.W} />
      <path d={WILKER_WORDMARK_PATHS.I} />
      <path d={WILKER_WORDMARK_PATHS.L} />
      <path d={WILKER_WORDMARK_PATHS.KStem} />
      <path d={WILKER_WORDMARK_PATHS.KChevron} />
      <path d={WILKER_WORDMARK_PATHS.E} />
      <path fillRule="evenodd" d={WILKER_WORDMARK_PATHS.R} />
    </svg>
  );
}
