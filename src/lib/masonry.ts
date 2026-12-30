// src/lib/masonry.ts
import type { MasonryAspectRatio, ProjectItem } from '@/data/projects';

export interface AspectRatioSpec {
  css: string;
  numeric: number;
  /** Normalized media height relative to a column width of 1.0 */
  normalizedHeight: number;
}

/**
 * Supports both native vertical (9:16, 4:5, 3:4) and native horizontal (16:9, 21:9, 16:10, 4:3)
 * video proportions so every Masonry card respects its source video's real orientation.
 */
export const MASONRY_ASPECT_RATIOS: Record<MasonryAspectRatio, AspectRatioSpec> = {
  '9/16': {
    css: '9 / 16',
    numeric: 9 / 16,
    normalizedHeight: 16 / 9,
  },
  '3/4': {
    css: '3 / 4',
    numeric: 3 / 4,
    normalizedHeight: 4 / 3,
  },
  '4/5': {
    css: '4 / 5',
    numeric: 4 / 5,
    normalizedHeight: 5 / 4,
  },
  '21/9': {
    css: '21 / 9',
    numeric: 21 / 9,
    normalizedHeight: 9 / 21,
  },
  '16/9': {
    css: '16 / 9',
    numeric: 16 / 9,
    normalizedHeight: 9 / 16,
  },
  '16/10': {
    css: '16 / 10',
    numeric: 16 / 10,
    normalizedHeight: 10 / 16,
  },
  '4/3': {
    css: '4 / 3',
    numeric: 4 / 3,
    normalizedHeight: 3 / 4,
  },
};

const CARD_CHROME_HEIGHT_WEIGHT = 0.26;

export interface MasonryColumnEntry {
  project: ProjectItem;
  orderIndex: number;
}

/**
 * Deterministic shortest-column Masonry distributor.
 * Naturally mixes native vertical (9:16) and native horizontal (16:9+) videos with CLS ≈ 0.
 */
export function distributeMasonryColumns(
  items: readonly ProjectItem[],
  columnCount: number,
): MasonryColumnEntry[][] {
  const safeColumnCount = Math.max(1, Math.min(columnCount, 4));
  const columns: MasonryColumnEntry[][] = Array.from(
    { length: safeColumnCount },
    () => [],
  );
  const heights: number[] = Array.from({ length: safeColumnCount }, () => 0);

  items.forEach((project, orderIndex) => {
    let shortestColIndex = 0;
    let shortestHeight = heights[0] ?? 0;

    for (let col = 1; col < safeColumnCount; col += 1) {
      const colHeight = heights[col] ?? 0;
      if (colHeight < shortestHeight - 0.0001) {
        shortestHeight = colHeight;
        shortestColIndex = col;
      }
    }

    const targetColumn = columns[shortestColIndex];
    if (targetColumn) {
      targetColumn.push({ project, orderIndex });
    }

    const ratioSpec = MASONRY_ASPECT_RATIOS[project.masonryAspectRatio];
    heights[shortestColIndex] =
      (heights[shortestColIndex] ?? 0) +
      ratioSpec.normalizedHeight +
      CARD_CHROME_HEIGHT_WEIGHT;
  });

  return columns;
}

/**
 * Responsive column counts tuned for native 9:16 vertical + 16:9 horizontal cards:
 * < 640px -> 1 col | 640..899px -> 2 cols | 900..1279px -> 3 cols | >= 1280px -> 4 cols
 */
export function getMasonryColumnCount(viewportWidth: number): number {
  if (viewportWidth >= 1280) return 4;
  if (viewportWidth >= 900) return 3;
  if (viewportWidth >= 640) return 2;
  return 1;
}
