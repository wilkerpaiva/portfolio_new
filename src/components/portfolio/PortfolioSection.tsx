'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import {
  PROJECT_CATEGORIES,
  PROJECTS,
  type FilterCategory,
  type ProjectItem,
} from '@/data/projects';
import { Flip, registerGSAP } from '@/lib/gsap';
import { REDUCED_MOTION_QUERY } from '@/lib/motion';
import { FilterPills } from '@/components/portfolio/FilterPills';
import { MasonryGrid } from '@/components/portfolio/MasonryGrid';

export interface PortfolioSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export function PortfolioSection({ onSelectProject }: PortfolioSectionProps) {
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('todos');
  const gridRef = useRef<HTMLDivElement>(null);
  const pendingFlipStateRef = useRef<Flip.FlipState | null>(null);

  const counts = useMemo<Record<FilterCategory, number>>(() => {
    const map: Record<FilterCategory, number> = {
      todos: PROJECTS.length,
      edicao: 0,
      motion: 0,
      ads: 0,
      'campanhas-doc': 0,
    };

    for (const project of PROJECTS) {
      map[project.category] = (map[project.category] ?? 0) + 1;
    }

    return map;
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'todos') {
      return PROJECTS;
    }
    return PROJECTS.filter((project) => project.category === activeCategory);
  }, [activeCategory]);

  const handleCategoryChange = useCallback(
    (nextCategory: FilterCategory) => {
      if (nextCategory === activeCategory) {
        return;
      }

      const container = gridRef.current;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia(REDUCED_MOTION_QUERY).matches;

      if (container && !prefersReduced) {
        registerGSAP();
        const targets = container.querySelectorAll<HTMLElement>('[data-flip-id]');
        if (targets.length > 0) {
          pendingFlipStateRef.current = Flip.getState(targets);
        }
      }

      setActiveCategory(nextCategory);
    },
    [activeCategory],
  );

  return (
    <section
      id="projetos"
      aria-labelledby="projetos-heading"
      className="relative z-[var(--z-content)] bg-cinema text-ink-on-dark pt-[var(--section-pt)] pb-[var(--section-pb)]"
    >
      <div className="page-container space-y-10 md:space-y-12">
        {/* Dark Cinema Section Header + Filter Pills */}
        <header className="flex flex-col gap-6 border-b border-[var(--border-dark)] pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <p className="type-mono-meta text-ink-on-dark-muted">
              PORTFÓLIO · CURADORIA DE VÍDEO &amp; MOTION
            </p>
            <h2
              id="projetos-heading"
              className="type-section-title flex items-start gap-1.5 text-ink-on-dark"
            >
              <span>Projetos selecionados</span>
              <sup
                aria-label={`${filteredProjects.length} projetos visíveis`}
                className="mt-1 font-mono text-[13px] font-normal tracking-[0.08em] text-ink-on-dark-muted tabular-nums"
              >
                {String(filteredProjects.length).padStart(2, '0')}
              </sup>
            </h2>
          </div>

          <FilterPills
            categories={PROJECT_CATEGORIES}
            activeCategory={activeCategory}
            counts={counts}
            onChange={handleCategoryChange}
          />
        </header>

        {/* Horizontal Pinterest-style Masonry Grid */}
        <MasonryGrid
          projects={filteredProjects}
          activeCategory={activeCategory}
          gridRef={gridRef}
          pendingFlipStateRef={pendingFlipStateRef}
          onSelectProject={onSelectProject}
        />
      </div>
    </section>
  );
}
