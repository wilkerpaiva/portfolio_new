'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import * as THREE from 'three';
import { useSmoothScroll } from '@/components/layout/SmoothScrollProvider';
import {
  HERO_SHOWREEL_FRAGMENT_SHADER,
  HERO_SHOWREEL_VERTEX_SHADER,
} from '@/components/webgl/shaders/heroShowreel';

interface NetworkInformationLike {
  saveData?: boolean;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
}

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl', { powerPreference: 'high-performance' });
    return Boolean(gl);
  } catch {
    return false;
  }
}

function detectSaveData(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }
  const nav = navigator as NavigatorWithConnection;
  return Boolean(nav.connection?.saveData);
}

const emptySubscribe = () => () => {};

export interface HeroShowreelCanvasProps {
  /** Optional showreel MP4 URL. When omitted or unavailable, shader renders monochrome cinema smoke. */
  videoSrc?: string;
  posterUrl?: string;
  className?: string;
}

export function HeroShowreelCanvas({
  videoSrc,
  posterUrl = '/media/hero/poster.webp',
  className = '',
}: HeroShowreelCanvasProps) {
  const { isReducedMotion, velocityRef } = useSmoothScroll();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  const canUseWebGL = useMemo(
    () => (isClient ? detectWebGLSupport() && !detectSaveData() : false),
    [isClient],
  );

  // Pause rendering automatically when Hero leaves viewport
  useEffect(() => {
    const node = wrapperRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      {
        threshold: 0.01,
        rootMargin: '0px',
      },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Pause rendering when browser tab is backgrounded
  useEffect(() => {
    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const shouldRenderWebGL =
    canUseWebGL === true && !isReducedMotion && !contextLost;
  const isLoopActive = shouldRenderWebGL && isInView && isTabVisible;

  const isLoopActiveRef = useRef(isLoopActive);
  useEffect(() => {
    isLoopActiveRef.current = isLoopActive;
  }, [isLoopActive]);

  const videoElementRef = useRef<HTMLVideoElement | null>(null);
  const videoReadyRef = useRef(false);

  // Sync HTML5 video playback with viewport & tab visibility
  useEffect(() => {
    const video = videoElementRef.current;
    if (!video || !videoReadyRef.current) return;
    if (isLoopActive) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isLoopActive]);

  // Pure Three.js WebGLRenderer lifecycle (zero THREE.Clock deprecation, full GPU .dispose())
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!shouldRenderWebGL || !host) {
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.dataset.engine = `three.js r${THREE.REVISION}`;
    host.appendChild(renderer.domElement);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const placeholderData = new Uint8Array([10, 10, 10, 255]);
    const placeholderTex = new THREE.DataTexture(placeholderData, 1, 1, THREE.RGBAFormat);
    placeholderTex.needsUpdate = true;

    const uniforms = {
      uTexture: { value: placeholderTex as THREE.Texture },
      uHasVideo: { value: 0 },
      uVideoMix: { value: 0 },
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uMediaResolution: { value: new THREE.Vector2(1920, 1080) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseVelocity: { value: new THREE.Vector2(0, 0) },
      uScrollVelocity: { value: 0 },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: HERO_SHOWREEL_VERTEX_SHADER,
      fragmentShader: HERO_SHOWREEL_FRAGMENT_SHADER,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const updateSize = () => {
      const width = host.clientWidth || window.innerWidth;
      const height = host.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      uniforms.uResolution.value.set(width * dpr, height * dpr);
      renderer.render(scene, camera);
    };

    updateSize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    resizeObserver?.observe(host);
    window.addEventListener('resize', updateSize, { passive: true });

    const targetMouse = new THREE.Vector2(0.5, 0.5);
    const currentMouse = new THREE.Vector2(0.5, 0.5);
    const prevMouse = new THREE.Vector2(0.5, 0.5);
    let smoothedScrollVel = 0;

    const handlePointerMove = (event: PointerEvent) => {
      if (window.innerWidth <= 0 || window.innerHeight <= 0) return;
      targetMouse.set(
        THREE.MathUtils.clamp(event.clientX / window.innerWidth, 0, 1),
        THREE.MathUtils.clamp(1 - event.clientY / window.innerHeight, 0, 1),
      );
    };

    const handlePointerLeave = () => {
      targetMouse.set(0.5, 0.5);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    // Optional VideoTexture lifecycle
    let videoTexture: THREE.VideoTexture | null = null;
    let video: HTMLVideoElement | null = null;

    const handleLoadedData = () => {
      if (!video || videoReadyRef.current) return;

      if (video.videoWidth > 0 && video.videoHeight > 0) {
        uniforms.uMediaResolution.value.set(video.videoWidth, video.videoHeight);
      }

      const texture = new THREE.VideoTexture(video);
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = false;
      texture.colorSpace = THREE.SRGBColorSpace;
      videoTexture = texture;

      uniforms.uTexture.value = texture;
      uniforms.uHasVideo.value = 1;
      videoReadyRef.current = true;

      if (isLoopActiveRef.current) {
        video.play().catch(() => {});
      }
    };

    const handleVideoError = () => {
      videoReadyRef.current = false;
      uniforms.uHasVideo.value = 0;
    };

    if (videoSrc) {
      video = document.createElement('video');
      video.src = videoSrc;
      video.autoplay = true;
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.preload = 'auto';
      video.crossOrigin = 'anonymous';
      videoElementRef.current = video;

      video.addEventListener('loadeddata', handleLoadedData);
      video.addEventListener('canplay', handleLoadedData);
      video.addEventListener('error', handleVideoError);
      video.load();
    }

    // Modern performance.now() loop (pauses completely when Hero is off-screen)
    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);

      if (!isLoopActiveRef.current) {
        lastTime = now;
        return;
      }

      const clampedDelta = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
      lastTime = now;

      const lerpFactor = 1 - Math.pow(1 - 0.08, clampedDelta * 60);

      prevMouse.copy(currentMouse);
      currentMouse.lerp(targetMouse, lerpFactor);

      const mouseVelX =
        (currentMouse.x - prevMouse.x) / Math.max(clampedDelta, 0.008);
      const mouseVelY =
        (currentMouse.y - prevMouse.y) / Math.max(clampedDelta, 0.008);

      smoothedScrollVel = THREE.MathUtils.lerp(
        smoothedScrollVel,
        velocityRef.current,
        lerpFactor,
      );

      uniforms.uTime.value += clampedDelta;
      uniforms.uMouse.value.copy(currentMouse);
      uniforms.uMouseVelocity.value.set(mouseVelX, mouseVelY);
      uniforms.uScrollVelocity.value = smoothedScrollVel;

      if (videoReadyRef.current && uniforms.uVideoMix.value < 0.999) {
        uniforms.uVideoMix.value = THREE.MathUtils.lerp(
          uniforms.uVideoMix.value,
          1,
          clampedDelta * 3.5,
        );
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      if (video) {
        video.removeEventListener('loadeddata', handleLoadedData);
        video.removeEventListener('canplay', handleLoadedData);
        video.removeEventListener('error', handleVideoError);
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      videoElementRef.current = null;
      videoReadyRef.current = false;

      videoTexture?.dispose();
      placeholderTex.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [shouldRenderWebGL, videoSrc, velocityRef]);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      data-webgl-mode={shouldRenderWebGL ? 'webgl' : 'fallback'}
      data-webgl-active={isLoopActive ? 'true' : 'false'}
      className={[
        'pointer-events-none absolute inset-0 z-[var(--z-webgl-bg)] overflow-hidden bg-cinema',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Static poster layer always sits underneath for instant LCP / zero blank flash */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={posterUrl}
        alt=""
        className="h-full w-full object-cover opacity-90"
        fetchPriority="high"
      />

      {/* Graceful HTML5 <video> fallback for saveData or non-WebGL GPUs */}
      {!shouldRenderWebGL && videoSrc && !isReducedMotion && (
        <video
          src={videoSrc}
          poster={posterUrl}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover grayscale contrast-125"
        />
      )}

      {/* Pure Three.js full-bleed WebGL host */}
      {shouldRenderWebGL && (
        <div ref={canvasHostRef} className="absolute inset-0" />
      )}
    </div>
  );
}
