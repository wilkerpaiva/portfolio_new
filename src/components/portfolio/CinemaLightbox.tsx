'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { ProjectItem } from '@/data/projects';
import { gsap, registerGSAP, useGSAP } from '@/lib/gsap';
import { MOTION, REDUCED_MOTION_QUERY } from '@/lib/motion';
import { useSmoothScroll } from '@/components/layout/SmoothScrollProvider';
import { TimecodeBadge } from '@/components/ui/TimecodeBadge';

function parseDurationToSeconds(duration: string): number {
  const parts = duration.split(':').map((part) => Number(part));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return Math.max(1, (parts[0] ?? 0) * 60 + (parts[1] ?? 0));
  }
  return 45;
}

function formatTimecode(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
    '[role="slider"]',
  ].join(',');

  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => el.offsetParent !== null,
  );
}

interface LightboxPlayerStageProps {
  project: ProjectItem;
  onRequestPrev: () => void;
  onRequestNext: () => void;
  onRequestClose: () => void;
}

function LightboxPlayerStage({
  project,
  onRequestPrev,
  onRequestNext,
  onRequestClose,
}: LightboxPlayerStageProps) {
  const fallbackDuration = useMemo(
    () => parseDurationToSeconds(project.duration),
    [project.duration],
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [duration, setDuration] = useState(fallbackDuration);
  const [currentTime, setCurrentTime] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrubberRef = useRef<HTMLDivElement>(null);

  const isYouTube = Boolean(project.youtubeId);
  const useRealVideo = !isYouTube && Boolean(project.videoReady) && !videoFailed;
  const isVertical = project.nativeOrientation === 'vertical-9-16';
  const progressRatio = duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;

  // Simulated editing-suite clock when operating in Studio Preview mode (before real MP4s in Etapa 07)
  useEffect(() => {
    if (isYouTube || useRealVideo || !isPlaying || isScrubbing) {
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      setCurrentTime((prev) => {
        const next = prev + dt;
        if (next >= duration) {
          setIsPlaying(false);
          return 0;
        }
        return next;
      });
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isYouTube, useRealVideo, isPlaying, isScrubbing, duration]);

  // Sync Fullscreen API state
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const togglePlay = useCallback(() => {
    if (useRealVideo) {
      const video = videoRef.current;
      if (!video) return;
      if (video.paused) {
        video.play().then(() => setIsPlaying(true)).catch(() => {});
      } else {
        video.pause();
        setIsPlaying(false);
      }
      return;
    }

    setIsPlaying((prev) => !prev);
  }, [useRealVideo]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (videoRef.current) {
        videoRef.current.muted = next;
      }
      return next;
    });
  }, []);

  const toggleFullscreen = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;

    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (stage.requestFullscreen) {
      stage.requestFullscreen().catch(() => {});
    }
  }, []);

  const seekToRatio = useCallback(
    (ratio: number) => {
      const clamped = Math.min(1, Math.max(0, ratio));
      const targetTime = clamped * duration;
      setCurrentTime(targetTime);
      if (useRealVideo && videoRef.current) {
        videoRef.current.currentTime = targetTime;
      }
    },
    [duration, useRealVideo],
  );

  const seekFromClientX = useCallback(
    (clientX: number) => {
      const track = scrubberRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      if (rect.width <= 0) return;
      seekToRatio((clientX - rect.left) / rect.width);
    },
    [seekToRatio],
  );

  const handleScrubberPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsScrubbing(true);
      seekFromClientX(event.clientX);
    },
    [seekFromClientX],
  );

  const handleScrubberPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!isScrubbing) return;
      seekFromClientX(event.clientX);
    },
    [isScrubbing, seekFromClientX],
  );

  const handleScrubberPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!isScrubbing) return;
      event.currentTarget.releasePointerCapture(event.pointerId);
      setIsScrubbing(false);
    },
    [isScrubbing],
  );

  // Global editing-suite keyboard shortcuts while Lightbox is active
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName ?? '').toLowerCase();
      const activeRole = document.activeElement?.getAttribute('role');

      if (event.key === 'Escape') {
        event.preventDefault();
        onRequestClose();
        return;
      }

      if (event.key === ' ' || event.code === 'Space') {
        if (!isYouTube && activeTag !== 'a' && activeTag !== 'button') {
          event.preventDefault();
          togglePlay();
        }
        return;
      }

      if (!isYouTube && (event.key === 'm' || event.key === 'M')) {
        event.preventDefault();
        toggleMute();
        return;
      }

      if (!isYouTube && (event.key === 'f' || event.key === 'F')) {
        event.preventDefault();
        toggleFullscreen();
        return;
      }

      if (activeRole === 'slider') {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          seekToRatio(progressRatio - 0.05);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          seekToRatio(progressRatio + 0.05);
        }
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onRequestPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        onRequestNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    onRequestClose,
    onRequestPrev,
    onRequestNext,
    togglePlay,
    toggleMute,
    toggleFullscreen,
    seekToRatio,
    progressRatio,
    isYouTube,
  ]);

  if (isYouTube && project.youtubeId) {
    const embedUrl = `https://www.youtube-nocookie.com/embed/${project.youtubeId}?autoplay=1&rel=0&modestbranding=1`;

    return (
      <div
        ref={stageRef}
        className="relative mx-auto flex w-full max-w-[1040px] flex-col overflow-hidden rounded-[var(--radius-modal)] border border-[var(--border-dark)] bg-cinema-elevated shadow-[var(--shadow-lightbox)]"
      >
        <div className="relative aspect-[16/9] max-h-[58svh] w-full bg-cinema">
          <iframe
            src={embedUrl}
            title={project.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full border-0"
          />
        </div>

        <div className="relative z-[3] flex items-center justify-between gap-3 border-t border-[var(--border-dark)] bg-cinema px-3.5 py-2.5 sm:px-5">
          <div className="flex items-center gap-2.5">
            <TimecodeBadge tone="cinema" signalDot>
              YOUTUBE · 16:9 HD
            </TimecodeBadge>
            <span className="font-mono text-[11px] font-medium tracking-[0.1em] text-ink-on-dark-muted tabular-nums">
              {project.duration}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="type-mono-micro hidden text-ink-on-dark-muted md:inline">
              ESC · ← →
            </span>
            <a
              href={project.fullVideoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--border-dark)] bg-cinema-elevated px-3 font-mono text-[10px] font-medium tracking-[0.12em] text-ink-on-dark uppercase transition-colors duration-[var(--dur-fast)] hover:border-[var(--ink-on-dark)] hover:bg-cinema-subtle"
            >
              <span>Abrir no YouTube</span>
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      className={[
        'relative mx-auto flex flex-col overflow-hidden rounded-[var(--radius-modal)]',
        'border border-[var(--border-dark)] bg-cinema-elevated shadow-[var(--shadow-lightbox)]',
        isVertical
          ? 'aspect-[9/16] h-[min(64svh,580px)] max-w-full'
          : 'aspect-[16/9] w-full max-w-[1040px] max-h-[62svh]',
      ].join(' ')}
    >
      {/* Video / Studio Preview Surface */}
      <div
        onClick={togglePlay}
        className="group relative flex-1 cursor-pointer overflow-hidden bg-cinema"
      >
        {useRealVideo ? (
          <video
            ref={videoRef}
            src={project.fullVideoUrl}
            poster={project.posterUrl}
            autoPlay
            muted={isMuted}
            playsInline
            preload="metadata"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onLoadedMetadata={(event) => {
              const video = event.currentTarget;
              if (Number.isFinite(video.duration) && video.duration > 0) {
                setDuration(video.duration);
              }
            }}
            onTimeUpdate={(event) => {
              if (!isScrubbing) {
                setCurrentTime(event.currentTarget.currentTime);
              }
            }}
            onEnded={() => setIsPlaying(false)}
            onError={() => setVideoFailed(true)}
            className="h-full w-full object-contain bg-cinema"
          />
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.posterUrl}
              alt={project.title}
              className={[
                'h-full w-full object-cover transition-transform duration-[var(--dur-slow)] ease-[var(--ease-editorial)]',
                isPlaying ? 'scale-[1.03]' : 'scale-100',
              ].join(' ')}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgba(10,10,10,0.72)] via-transparent to-[rgba(10,10,10,0.34)]"
            />
            {/* Studio preview mode indicator */}
            <div className="pointer-events-none absolute top-3.5 left-3.5 z-[2] flex flex-wrap items-center gap-2">
              <TimecodeBadge tone="cinema" signalDot={isPlaying}>
                {isPlaying ? 'REPRODUZINDO PREVIEW' : 'PREVIEW DE ESTÚDIO'}
              </TimecodeBadge>
              {isVertical && (
                <TimecodeBadge tone="cinema">9:16 NATIVO</TimecodeBadge>
              )}
            </div>
          </>
        )}

        {/* Centered Play Overlay when paused */}
        <div
          aria-hidden="true"
          className={[
            'pointer-events-none absolute inset-0 flex items-center justify-center',
            'transition-opacity duration-[var(--dur-fast)]',
            isPlaying ? 'opacity-0' : 'opacity-100',
          ].join(' ')}
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--border-dark-pill)] bg-[var(--glass-dark-strong)] text-ink-on-dark backdrop-blur-md transition-transform duration-[var(--dur-fast)] ease-[var(--ease-snap)] group-hover:scale-105">
            <Play size={22} fill="currentColor" strokeWidth={1.75} className="translate-x-[2px]" />
          </span>
        </div>
      </div>

      {/* Editing-Suite Timeline Scrubber & Controls */}
      <div className="relative z-[3] border-t border-[var(--border-dark)] bg-cinema px-3.5 pt-2.5 pb-3 sm:px-5">
        {/* Scrubber Track (2px idle -> 6px hover/drag, playhead in #E85D2A) */}
        <div
          ref={scrubberRef}
          role="slider"
          tabIndex={0}
          aria-label="Linha do tempo do vídeo"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          aria-valuetext={`${formatTimecode(currentTime)} de ${formatTimecode(duration)}`}
          onPointerDown={handleScrubberPointerDown}
          onPointerMove={handleScrubberPointerMove}
          onPointerUp={handleScrubberPointerUp}
          className="group/scrub relative flex h-5 w-full cursor-pointer items-center touch-none"
        >
          <div className="relative h-[2px] w-full rounded-full bg-[var(--border-dark)] transition-[height] duration-[var(--dur-fast)] ease-[var(--ease-snap)] group-hover/scrub:h-[6px] group-focus-visible/scrub:h-[6px]">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-signal"
              style={{ width: `${progressRatio * 100}%` }}
            />
            <span
              aria-hidden="true"
              className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal shadow-[0_0_0_2px_rgba(10,10,10,0.85)] transition-transform duration-[var(--dur-fast)] group-hover/scrub:scale-125"
              style={{ left: `${progressRatio * 100}%` }}
            />
          </div>
        </div>

        {/* Control Bar */}
        <div className="mt-1.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pausar vídeo (Espaço)' : 'Reproduzir vídeo (Espaço)'}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-dark)] bg-cinema-elevated text-ink-on-dark transition-colors duration-[var(--dur-fast)] hover:border-[var(--ink-on-dark)]"
            >
              {isPlaying ? (
                <Pause size={13} fill="currentColor" strokeWidth={1.75} />
              ) : (
                <Play size={13} fill="currentColor" strokeWidth={1.75} className="translate-x-[1px]" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Ativar áudio (M)' : 'Silenciar áudio (M)'}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-dark)] bg-cinema-elevated text-ink-on-dark transition-colors duration-[var(--dur-fast)] hover:border-[var(--ink-on-dark)]"
            >
              {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>

            <span className="font-mono text-[11px] font-medium tracking-[0.1em] text-ink-on-dark tabular-nums">
              {formatTimecode(currentTime)}{' '}
              <span className="text-ink-on-dark-muted">
                / {formatTimecode(duration)}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!isVertical && (
              <span className="type-mono-micro hidden text-ink-on-dark-muted md:inline">
                ESPAÇO · M · F · ← →
              </span>
            )}
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Sair da tela cheia (F)' : 'Tela cheia (F)'}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-dark)] bg-cinema-elevated text-ink-on-dark transition-colors duration-[var(--dur-fast)] hover:border-[var(--ink-on-dark)]"
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export interface CinemaLightboxProps {
  project: ProjectItem | null;
  projects: readonly ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
  onClose: () => void;
}

export function CinemaLightbox({
  project,
  projects,
  onSelectProject,
  onClose,
}: CinemaLightboxProps) {
  const { stop, start } = useSmoothScroll();

  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogPanelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const isClosingRef = useRef(false);

  const currentIndex = useMemo(() => {
    if (!project) return -1;
    return projects.findIndex((item) => item.id === project.id);
  }, [project, projects]);

  const handleCloseAnimated = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    const backdrop = backdropRef.current;
    const panel = dialogPanelRef.current;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia(REDUCED_MOTION_QUERY).matches;

    const finish = () => {
      isClosingRef.current = false;
      onClose();
    };

    if (!backdrop || !panel || prefersReduced) {
      finish();
      return;
    }

    const tl = gsap.timeline({ onComplete: finish });
    tl.to(panel, {
      scale: 0.96,
      y: 14,
      opacity: 0,
      duration: 0.24,
      ease: MOTION.ease.snap,
    }).to(
      backdrop,
      {
        opacity: 0,
        duration: 0.22,
        ease: 'power2.out',
      },
      0.06,
    );
  }, [onClose]);

  const handlePrev = useCallback(() => {
    if (projects.length === 0 || currentIndex < 0) return;
    const prevIndex = (currentIndex - 1 + projects.length) % projects.length;
    const target = projects[prevIndex];
    if (target) onSelectProject(target);
  }, [projects, currentIndex, onSelectProject]);

  const handleNext = useCallback(() => {
    if (projects.length === 0 || currentIndex < 0) return;
    const nextIndex = (currentIndex + 1) % projects.length;
    const target = projects[nextIndex];
    if (target) onSelectProject(target);
  }, [projects, currentIndex, onSelectProject]);

  // Pause Lenis, manage focus trap & restore focus on close
  useEffect(() => {
    if (!project) {
      return;
    }

    isClosingRef.current = false;
    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
    stop();

    const frameId = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleTabTrap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const container = backdropRef.current;
      if (!container) return;

      const focusables = getFocusableElements(container);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    window.addEventListener('keydown', handleTabTrap);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', handleTabTrap);
      start();
      previouslyFocusedRef.current?.focus?.();
    };
  }, [project, stop, start]);

  // TL-04: Cinema Lightbox entrance choreography
  useGSAP(
    () => {
      registerGSAP();
      const backdrop = backdropRef.current;
      const panel = dialogPanelRef.current;
      if (!project || !backdrop || !panel) {
        return;
      }

      const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
      if (prefersReduced) {
        gsap.set(backdrop, { opacity: 1 });
        gsap.set(panel, { opacity: 1, scale: 1, y: 0 });
        return;
      }

      const tl = gsap.timeline();
      tl.fromTo(
        backdrop,
        { opacity: 0 },
        { opacity: 1, duration: 0.28, ease: 'power2.out' },
      ).fromTo(
        panel,
        { opacity: 0, scale: 0.94, y: 20 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: MOTION.duration.ui,
          ease: MOTION.ease.editorial,
        },
        0.04,
      );

      return () => {
        tl.kill();
      };
    },
    { dependencies: [Boolean(project)] },
  );

  if (!project) {
    return null;
  }

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-project-title"
      data-lenis-prevent
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleCloseAnimated();
        }
      }}
      className="fixed inset-0 z-[var(--z-lightbox)] overflow-y-auto bg-[var(--bg-lightbox-backdrop)] text-ink-on-dark backdrop-blur-[18px]"
    >
      <div
        ref={dialogPanelRef}
        className="mx-auto flex min-h-full w-full max-w-[1220px] flex-col justify-between gap-6 px-[var(--page-px)] py-5 will-change-transform sm:py-7"
      >
        {/* Top Screening Room Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="type-mono-micro text-ink-on-dark-muted tabular-nums">
              [ {String(currentIndex + 1).padStart(2, '0')} /{' '}
              {String(projects.length).padStart(2, '0')} ]
            </span>
            <TimecodeBadge tone="cinema">
              {project.categoryLabel} · {project.year}
            </TimecodeBadge>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleCloseAnimated}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--border-dark-pill)] bg-[var(--glass-dark-subtle)] px-3.5 text-[length:var(--text-nav)] font-medium text-ink-on-dark transition-colors duration-[var(--dur-fast)] hover:border-[var(--ink-on-dark)] hover:bg-[var(--glass-dark)]"
          >
            <span>Fechar</span>
            <span className="font-mono text-[10px] tracking-[0.12em] text-ink-on-dark-muted">
              [ESC]
            </span>
            <X size={14} aria-hidden="true" />
          </button>
        </div>

        {/* Center Screening Stage (keyed by project.id for clean player reset) */}
        <div className="my-auto w-full py-1">
          <LightboxPlayerStage
            key={project.id}
            project={project}
            onRequestPrev={handlePrev}
            onRequestNext={handleNext}
            onRequestClose={handleCloseAnimated}
          />
        </div>

        {/* Bottom Technical Sheet & Project Navigation */}
        <div className="grid grid-cols-1 gap-6 border-t border-[var(--border-dark)] pt-5 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2
                id="lightbox-project-title"
                className="type-heading-sm text-ink-on-dark"
              >
                {project.title}
              </h2>
              {project.client && (
                <span className="type-mono-meta text-ink-on-dark-muted">
                  {project.client}
                </span>
              )}
            </div>

            <p className="max-w-2xl text-[14px] leading-relaxed text-ink-on-dark-muted">
              {project.summary}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
              <span className="type-mono-micro text-ink-on-dark-muted">
                FUNÇÃO:{' '}
                <span className="text-ink-on-dark">{project.role}</span>
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                {project.tools.map((tool) => (
                  <TimecodeBadge key={tool} tone="cinema">
                    {tool}
                  </TimecodeBadge>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2.5 sm:justify-end">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex h-[38px] cursor-pointer items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--border-dark-pill)] bg-[var(--glass-dark-subtle)] px-4 text-[length:var(--text-nav)] font-medium text-ink-on-dark transition-colors duration-[var(--dur-fast)] hover:border-[var(--ink-on-dark)] hover:bg-[var(--glass-dark)]"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Anterior</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex h-[38px] cursor-pointer items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--border-dark-pill)] bg-[var(--glass-dark-subtle)] px-4 text-[length:var(--text-nav)] font-medium text-ink-on-dark transition-colors duration-[var(--dur-fast)] hover:border-[var(--ink-on-dark)] hover:bg-[var(--glass-dark)]"
            >
              <span>Próximo</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
