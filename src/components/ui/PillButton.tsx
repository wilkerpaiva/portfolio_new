import type { ComponentPropsWithRef, ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';

export type PillButtonVariant = 'primary' | 'ghost' | 'filter';
export type PillButtonTone = 'light' | 'dark';

interface PillButtonBaseProps {
  variant?: PillButtonVariant;
  tone?: PillButtonTone;
  active?: boolean;
  leadingDot?: boolean;
  trailingArrow?: boolean;
  className?: string;
  children: ReactNode;
}

type ButtonProps = PillButtonBaseProps &
  Omit<ComponentPropsWithRef<'button'>, 'className' | 'children'> & {
    href?: undefined;
  };

type AnchorProps = PillButtonBaseProps &
  Omit<ComponentPropsWithRef<'a'>, 'className' | 'children'> & {
    href: string;
  };

export type PillButtonProps = ButtonProps | AnchorProps;

function getPillClasses({
  variant = 'primary',
  tone = 'light',
  active = false,
  className = '',
}: Pick<PillButtonBaseProps, 'variant' | 'tone' | 'active' | 'className'>): string {
  const base = [
    'group inline-flex items-center justify-center gap-2 whitespace-nowrap select-none cursor-pointer',
    'rounded-[var(--radius-pill)] font-medium',
    'transition-[background-color,color,border-color,transform,opacity]',
    'duration-[var(--dur-fast)] ease-[var(--ease-snap)]',
    'active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45',
  ];

  if (variant === 'filter') {
    base.push('h-[34px] px-4 text-[12px] tracking-[-0.005em]');
    if (tone === 'dark') {
      if (active) {
        base.push(
          'bg-ink-on-dark text-ink-primary border border-[var(--ink-on-dark)]',
        );
      } else {
        base.push(
          'bg-cinema-elevated text-ink-on-dark border border-[var(--border-dark)]',
          'hover:border-[var(--border-dark-pill)] hover:bg-cinema-subtle',
        );
      }
    } else if (active) {
      base.push(
        'bg-ink-primary text-ink-on-dark border border-[var(--ink-primary)]',
      );
    } else {
      base.push(
        'bg-editorial-elevated text-ink-primary border border-[var(--border-editorial)]',
        'hover:border-[var(--border-editorial-strong)] hover:bg-editorial-muted',
      );
    }
    return [...base, className].filter(Boolean).join(' ');
  }

  base.push('h-[38px] text-[length:var(--text-nav)] tracking-[-0.005em]');

  if (variant === 'primary') {
    base.push('px-[18px]');
    if (tone === 'dark') {
      base.push(
        'bg-ink-on-dark text-ink-primary border border-[var(--ink-on-dark)]',
        'hover:opacity-90',
      );
    } else {
      base.push(
        'bg-ink-primary text-ink-on-dark border border-[var(--ink-primary)]',
        'hover:opacity-88',
      );
    }
  } else {
    base.push('px-4');
    if (tone === 'dark') {
      base.push(
        'bg-[var(--glass-dark-subtle)] text-ink-on-dark border border-[var(--border-dark-pill)] backdrop-blur-md',
        'hover:bg-[var(--glass-dark)] hover:border-[var(--ink-on-dark)]',
      );
    } else {
      base.push(
        'bg-transparent text-ink-primary border border-[var(--border-editorial-strong)]',
        'hover:bg-editorial-elevated hover:border-[var(--ink-primary)]',
      );
    }
  }

  return [...base, className].filter(Boolean).join(' ');
}

function PillInnerContent({
  children,
  leadingDot,
  trailingArrow,
  tone,
}: {
  children: ReactNode;
  leadingDot?: boolean;
  trailingArrow?: boolean;
  tone: PillButtonTone;
}) {
  return (
    <>
      {leadingDot && (
        <span
          aria-hidden="true"
          className={[
            'inline-block h-[5px] w-[5px] shrink-0 rounded-full transition-colors duration-[var(--dur-fast)]',
            tone === 'dark'
              ? 'bg-[var(--ink-on-dark)] group-hover:bg-[var(--accent-signal)]'
              : 'bg-[var(--ink-primary)] group-hover:bg-[var(--accent-signal)]',
          ].join(' ')}
        />
      )}
      <span>{children}</span>
      {trailingArrow && (
        <ArrowRight
          aria-hidden="true"
          size={14}
          strokeWidth={1.9}
          className="shrink-0 transition-transform duration-[var(--dur-fast)] ease-[var(--ease-snap)] group-hover:translate-x-[3px]"
        />
      )}
    </>
  );
}

export function PillButton(props: PillButtonProps) {
  const {
    variant = 'primary',
    tone = 'light',
    active = false,
    leadingDot = false,
    trailingArrow = false,
    className,
    children,
  } = props;

  const classes = getPillClasses({ variant, tone, active, className });

  if (typeof props.href === 'string') {
    const {
      href,
      variant: _v,
      tone: _t,
      active: _a,
      leadingDot: _d,
      trailingArrow: _ar,
      className: _c,
      children: _ch,
      ...anchorRest
    } = props;
    void _v;
    void _t;
    void _a;
    void _d;
    void _ar;
    void _c;
    void _ch;

    return (
      <a href={href} className={classes} {...anchorRest}>
        <PillInnerContent leadingDot={leadingDot} trailingArrow={trailingArrow} tone={tone}>
          {children}
        </PillInnerContent>
      </a>
    );
  }

  const {
    type = 'button',
    variant: _v,
    tone: _t,
    active: _a,
    leadingDot: _d,
    trailingArrow: _ar,
    className: _c,
    children: _ch,
    href: _h,
    ...buttonRest
  } = props;
  void _v;
  void _t;
  void _a;
  void _d;
  void _ar;
  void _c;
  void _ch;
  void _h;

  return (
    <button
      type={type}
      aria-pressed={variant === 'filter' ? active : undefined}
      className={classes}
      {...buttonRest}
    >
      <PillInnerContent leadingDot={leadingDot} trailingArrow={trailingArrow} tone={tone}>
        {children}
      </PillInnerContent>
    </button>
  );
}
