'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import type { ProjectItem } from '@/data/projects';
import { MASONRY_ASPECT_RATIOS } from '@/lib/masonry';
import { useSmoothScroll } from '@/components/layout/SmoothScrollProvider';
import { TimecodeBadge } from '@/components/ui/TimecodeBadge';

export interface MasonryVideoCardProps {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
  priority?: boolean;
}

const HOVER_PREVIEW_DELAY_MS = 120;

export function MasonryVideoCard({
  project,
  onSelect,
  priority = false,
}: MasonryVideoCardProps) {
  const { isReducedMotion } = useSmoothScroll();
  const [isPreviewActive, setIsPreviewActive] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);

  const hoverTimerRef = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const aspectSpec = MASONRY_ASPECT_RATIOS[project.masonryAspectRatio];
  const isVertical = project.nativeOrientation === 'vertical-9-16';
  const hasPreviewVideo = Boolean(project.previewVideoUrl) && !isReducedMotion;

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  const handlePointerEnter = useCallback(() => {
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      setIsPreviewActive(true);
    }, HOVER_PREVIEW_DELAY_MS);
  }, [clearHoverTimer]);

  const handlePointerLeave = useCallback(() => {
    clearHoverTimer();
    setIsPreviewActive(false);
    setVideoLoaded(false);
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
  }, [clearHoverTimer]);

  useEffect(() => {
    if (!isPreviewActive || !hasPreviewVideo) {
      return;
    }
    const video = videoRef.current;
    if (!video) {
      return;
    }
    video.muted = true;
    if (video.readyState >= 2) {
      setVideoLoaded(true);
    }
    video.play().catch(() => {});
  }, [isPreviewActive, hasPreviewVideo]);

  useEffect(() => {
    return () => {
      clearHoverTimer();
    };
  }, [clearHoverTimer]);

  return (
    <article
      data-masonry-card
      data-flip-id={project.id}
      data-orientation={project.nativeOrientation}
      className="w-full will-change-transform"
    >
      <button
        type="button"
        onClick={() => onSelect(project)}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        data-cursor="ASSISTIR"
        aria-label={`Assistir projeto ${project.title} (${project.categoryLabel}, ${project.duration})`}
        className="group block w-full cursor-pointer text-left focus-visible:rounded-[var(--radius-card)]"
      >
        {/* Native Aspect-Ratio Video Container (9:16 vertical stays vertical, 16:9 horizontal stays horizontal) */}
        <div
          style={{ aspectRatio: aspectSpec.css }}
          className={[
            'relative w-full overflow-hidden rounded-[var(--radius-card)]',
            'border border-[var(--border-dark)] bg-cinema-elevated',
            'shadow-[var(--shadow-card-idle)] transition-[box-shadow,border-color] duration-[var(--dur-base)] ease-[var(--ease-editorial)]',
            'group-hover:border-[var(--border-dark-pill)] group-hover:shadow-[var(--shadow-card-hover-dark)]',
          ].join(' ')}
        >
          {/* Full-bleed Native Media */}
          <div className="relative h-full w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.posterUrl}
              alt={project.title}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-[var(--dur-base)] ease-[var(--ease-editorial)] will-change-transform group-hover:scale-[1.035]"
            />

            {hasPreviewVideo && isPreviewActive && (
              <video
                ref={videoRef}
                src={project.previewVideoUrl}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                onLoadedData={() => setVideoLoaded(true)}
                onCanPlay={() => setVideoLoaded(true)}
                onPlaying={() => setVideoLoaded(true)}
                className={[
                  'absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[var(--dur-base)] ease-[var(--ease-editorial)] group-hover:scale-[1.035]',
                  videoLoaded ? 'opacity-100' : 'opacity-0',
                ].join(' ')}
              />
            )}
          </div>

          {/* Subtle Top & Bottom Legibility Scrims */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-16 bg-gradient-to-b from-[rgba(10,10,10,0.52)] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-20 bg-gradient-to-t from-[rgba(10,10,10,0.58)] to-transparent opacity-80 transition-opacity duration-[var(--dur-fast)] group-hover:opacity-100"
          />

          {/* Top Micro-Badges Overlay */}
          <div className="pointer-events-none absolute inset-x-3 top-3 z-[3] flex items-center justify-between gap-2">
            <TimecodeBadge tone="cinema" signalDot={isPreviewActive}>
              {isVertical ? '9:16' : 'HD'} · {project.duration}
            </TimecodeBadge>

            <TimecodeBadge tone="cinema">
              {project.categoryLabel}
            </TimecodeBadge>
          </div>

          {/* Bottom-Right Play Affordance */}
          <div
            aria-hidden="true"
            className={[
              'pointer-events-none absolute right-3 bottom-3 z-[3]',
              'flex h-9 w-9 items-center justify-center rounded-full',
              'border border-[var(--border-dark-pill)] bg-[var(--glass-dark-strong)] text-ink-on-dark backdrop-blur-[6px]',
              'transition-[opacity,transform,border-color] duration-[var(--dur-fast)] ease-[var(--ease-snap)]',
              'opacity-95 md:opacity-0 md:scale-90 md:group-hover:scale-100 md:group-hover:opacity-100 md:group-focus-visible:scale-100 md:group-focus-visible:opacity-100',
            ].join(' ')}
          >
            <Play size={13} fill="currentColor" strokeWidth={1.75} className="translate-x-[1px]" />
          </div>
        </div>

        {/* Dark Cinema Editorial Card Footer */}
        <div className="mt-3 flex flex-col gap-1 px-0.5">
          <h3 className="type-card-title text-ink-on-dark transition-opacity duration-[var(--dur-fast)] group-hover:opacity-75">
            {project.title}
          </h3>
          <p className="type-mono-meta text-ink-on-dark-muted">
            {project.categoryLabel} · {project.year}
            {project.client ? ` · ${project.client}` : ''}
          </p>
        </div>
      </button>
    </article>
  );
}
