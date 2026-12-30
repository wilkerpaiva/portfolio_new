import type { HTMLAttributes, ReactNode } from 'react';

export interface TimecodeBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  tone?: 'cinema' | 'editorial';
  signalDot?: boolean;
}

export function TimecodeBadge({
  children,
  tone = 'cinema',
  signalDot = false,
  className = '',
  ...rest
}: TimecodeBadgeProps) {
  const toneClasses =
    tone === 'cinema'
      ? 'bg-[var(--glass-dark-strong)] text-ink-on-dark border-[var(--border-dark)] backdrop-blur-[6px]'
      : 'bg-editorial-muted text-ink-primary border-[var(--border-editorial)]';

  return (
    <span
      {...rest}
      className={[
        'inline-flex min-h-[22px] items-center gap-1.5 px-2 py-1 rounded-[var(--radius-badge)] border',
        'font-mono text-[length:var(--text-mono-micro)] font-medium leading-[1.2]',
        'tracking-[0.14em] uppercase tabular-nums select-none',
        toneClasses,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {signalDot && (
        <span
          aria-hidden="true"
          className="inline-block h-[5px] w-[5px] shrink-0 rounded-full bg-[var(--accent-signal)]"
        />
      )}
      <span>{children}</span>
    </span>
  );
}
