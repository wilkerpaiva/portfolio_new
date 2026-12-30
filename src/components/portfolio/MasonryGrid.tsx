'use client';

import {
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type MutableRefObject,
  type RefObject,
} from 'react';
import type { FilterCategory, ProjectItem } from '@/data/projects';
import { Flip, gsap, registerGSAP, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { distributeMasonryColumns, getMasonryColumnCount } from '@/lib/masonry';
import { MOTION, REDUCED_MOTION_QUERY } from '@/lib/motion';
import { MasonryVideoCard } from '@/components/portfolio/MasonryVideoCard';

function subscribeViewport(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const mqDesktop = window.matchMedia('(min-width: 1280px)');
  const mqTabletLg = window.matchMedia('(min-width: 900px)');
  const mqTablet = window.matchMedia('(min-width: 640px)');
  mqDesktop.addEventListener('change', callback);
  mqTabletLg.addEventListener('change', callback);
  mqTablet.addEventListener('change', callback);
  return () => {
    mqDesktop.removeEventListener('change', callback);
    mqTabletLg.removeEventListener('change', callback);
    mqTablet.removeEventListener('change', callback);
  };
}

function getColumnCountSnapshot(): number {
  if (typeof window === 'undefined') {
    return 4;
  }
  return getMasonryColumnCount(window.innerWidth);
}

function getServerColumnCountSnapshot(): number {
  return 4;
}

export interface MasonryGridProps {
  projects: readonly ProjectItem[];
  activeCategory: FilterCategory;
  gridRef: RefObject<HTMLDivElement | null>;
  pendingFlipStateRef: MutableRefObject<Flip.FlipState | null>;
  onSelectProject: (project: ProjectItem) => void;
}

export function MasonryGrid({
  projects,
  activeCategory,
  gridRef,
  pendingFlipStateRef,
  onSelectProject,
}: MasonryGridProps) {
  const columnCount = useSyncExternalStore(
    subscribeViewport,
    getColumnCountSnapshot,
    getServerColumnCountSnapshot,
  );

  const hasInitialRevealedRef = useRef(false);
  const batchTriggersRef = useRef<ScrollTrigger[]>([]);

  const columns = useMemo(
    () => distributeMasonryColumns(projects, columnCount),
    [projects, columnCount],
  );

  // TL-03a: Staggered ScrollTrigger.batch entrance on initial scroll into Masonry
  useGSAP(
    () => {
      registerGSAP();
      const container = gridRef.current;
      if (!container || hasInitialRevealedRef.current) {
        return;
      }

      hasInitialRevealedRef.current = true;
      const cards = Array.from(
        container.querySelectorAll<HTMLElement>('[data-masonry-card]'),
      );
      if (cards.length === 0) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.set(cards, { y: 36, opacity: 0 });

        const triggers = ScrollTrigger.batch(cards, {
          start: 'top 98%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              y: 0,
              opacity: 1,
              duration: MOTION.duration.reveal,
              stagger: MOTION.stagger.cards,
              ease: MOTION.ease.editorial,
              overwrite: 'auto',
              clearProps: 'transform,opacity',
            });
          },
        });

        batchTriggersRef.current = triggers;

        return () => {
          triggers.forEach((trigger) => trigger.kill());
          batchTriggersRef.current = [];
        };
      });

      return () => {
        mm.revert();
      };
    },
    { scope: gridRef },
  );

  // TL-03b: GSAP Flip choreography whenever activeCategory changes
  useLayoutEffect(() => {
    const state = pendingFlipStateRef.current;
    if (!state) {
      return;
    }
    pendingFlipStateRef.current = null;

    const container = gridRef.current;
    if (!container) {
      return;
    }

    registerGSAP();

    // Kill any pending initial scroll-batch triggers so filtered cards never stall at opacity 0
    if (batchTriggersRef.current.length > 0) {
      batchTriggersRef.current.forEach((trigger) => trigger.kill());
      batchTriggersRef.current = [];
    }

    const visibleCards = container.querySelectorAll<HTMLElement>('[data-masonry-card]');
    gsap.killTweensOf(visibleCards);
    gsap.set(visibleCards, { opacity: 1, y: 0, scale: 1, clearProps: 'transform,opacity' });

    const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    if (prefersReduced) {
      ScrollTrigger.refresh();
      return;
    }

    const tween = Flip.from(state, {
      duration: 0.55,
      ease: 'power3.inOut',
      stagger: 0.02,
      absolute: true,
      nested: true,
      simple: true,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { opacity: 0, y: 18, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.38,
            stagger: 0.025,
            ease: MOTION.ease.editorial,
            clearProps: 'transform,opacity',
          },
        ),
      onLeave: (elements) =>
        gsap.to(elements, {
          opacity: 0,
          scale: 0.96,
          duration: 0.22,
          ease: MOTION.ease.snap,
        }),
      onComplete: () => {
        gsap.set(container.querySelectorAll<HTMLElement>('[data-masonry-card]'), {
          clearProps: 'transform,opacity',
        });
        ScrollTrigger.refresh();
      },
    });

    return () => {
      tween.kill();
    };
  }, [activeCategory, projects, gridRef, pendingFlipStateRef]);

  if (projects.length === 0) {
    return (
      <div className="rounded-[var(--radius-card)] border border-[var(--border-dark)] bg-cinema-elevated p-12 text-center">
        <p className="type-heading-sm text-ink-on-dark">
          Nenhum projeto encontrado nesta categoria.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={gridRef}
      data-masonry-columns={columnCount}
      className="relative flex flex-col gap-[var(--masonry-gap)] sm:flex-row sm:items-start"
    >
      {columns.map((columnEntries, colIndex) => (
        <div
          key={`col-${colIndex}`}
          className={[
            'flex min-w-0 flex-1 flex-col gap-[calc(var(--masonry-gap)*1.45)]',
            columnCount > 1 && colIndex % 2 === 1 ? 'sm:mt-10' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {columnEntries.map(({ project, orderIndex }) => (
            <MasonryVideoCard
              key={project.id}
              project={project}
              onSelect={onSelectProject}
              priority={orderIndex < 4}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
