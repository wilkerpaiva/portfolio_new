'use client';

import type { CategoryFilterOption, FilterCategory } from '@/data/projects';
import { PillButton } from '@/components/ui/PillButton';

export interface FilterPillsProps {
  categories: readonly CategoryFilterOption[];
  activeCategory: FilterCategory;
  counts: Record<FilterCategory, number>;
  onChange: (category: FilterCategory) => void;
}

export function FilterPills({
  categories,
  activeCategory,
  counts,
  onChange,
}: FilterPillsProps) {
  return (
    <div className="-mx-[var(--page-px)] overflow-x-auto px-[var(--page-px)] pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:overflow-visible lg:px-0 lg:pb-0">
      <div
        role="group"
        aria-label="Filtrar projetos por categoria"
        className="inline-flex items-center gap-2 lg:flex lg:flex-wrap lg:justify-end"
      >
        {categories.map((category) => {
          const isActive = activeCategory === category.id;
          const count = counts[category.id] ?? 0;

          return (
            <PillButton
              key={category.id}
              variant="filter"
              tone="dark"
              active={isActive}
              onClick={() => onChange(category.id)}
            >
              <span className="inline-flex items-baseline gap-1.5">
                <span>{category.label}</span>
                <span
                  className={[
                    'font-mono text-[10px] tracking-[0.06em] tabular-nums',
                    isActive ? 'text-ink-muted' : 'text-ink-on-dark-muted',
                  ].join(' ')}
                >
                  {String(count).padStart(2, '0')}
                </span>
              </span>
            </PillButton>
          );
        })}
      </div>
    </div>
  );
}
