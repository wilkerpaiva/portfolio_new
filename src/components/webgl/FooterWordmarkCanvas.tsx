'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import * as THREE from 'three';
import { useSmoothScroll } from '@/components/layout/SmoothScrollProvider';
import {
  WILKER_WORDMARK_PATHS,
  WILKER_WORDMARK_VIEWBOX,
  WilkerWordmark,
} from '@/components/ui/WilkerWordmark';
import {
  FOOTER_WORDMARK_FRAGMENT_SHADER,
  FOOTER_WORDMARK_VERTEX_SHADER,
} from '@/components/webgl/shaders/footerWordmark';

interface NetworkInformationLike {
  saveData?: boolean;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
}

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'low-power' }) ||
      canvas.getContext('webgl', { powerPreference: 'low-power' });
    return Boolean(gl);
  } catch {
    return false;
  }
}

function detectSaveData(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as NavigatorWithConnection;
  return Boolean(nav.connection?.saveData);
}

/**
 * Vector SVG mask data-URI built directly from the shared WILKER_WORDMARK_PATHS.
 * Guarantees razor-sharp vector glyph edges at any DPI over the live WebGL canvas.
 */
const WILKER_MASK_SVG = [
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

const WILKER_MASK_DATA_URI = `url("data:image/svg+xml,${encodeURIComponent(WILKER_MASK_SVG)}")`;

const emptySubscribe = () => () => {};

export interface FooterWordmarkCanvasProps {
  videoSrc?: string;
  className?: string;
}

export function FooterWordmarkCanvas({
  videoSrc,
  className = '',
}: FooterWordmarkCanvasProps) {
  const { isReducedMotion } = useSmoothScroll();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [isInView, setIsInView] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  const canUseWebGL = useMemo(
    () => (isClient ? detectWebGLSupport() && !detectSaveData() : false),
    [isClient],
  );

  useEffect(() => {
    const node = wrapperRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return;
    }

    // Observe the unclipped parent footer so TL-05 clip-path never blocks IntersectionObserver re-entry
    const observedTarget = node.closest('footer') ?? node;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.01, rootMargin: '0px' },
    );

    observer.observe(observedTarget);
    return () => observer.disconnect();
  }, []);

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
        powerPreference: 'low-power',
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

    const placeholderData = new Uint8Array([11, 11, 11, 255]);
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
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: FOOTER_WORDMARK_VERTEX_SHADER,
      fragmentShader: FOOTER_WORDMARK_FRAGMENT_SHADER,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const updateSize = () => {
      const width = host.clientWidth || 832;
      const height = host.clientHeight || 160;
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

    const handlePointerMove = (event: PointerEvent) => {
      if (window.innerWidth <= 0 || window.innerHeight <= 0) return;
      targetMouse.set(
        THREE.MathUtils.clamp(event.clientX / window.innerWidth, 0, 1),
        THREE.MathUtils.clamp(1 - event.clientY / window.innerHeight, 0, 1),
      );
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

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

      const lerpFactor = 1 - Math.pow(1 - 0.06, clampedDelta * 60);
      currentMouse.lerp(targetMouse, lerpFactor);

      uniforms.uTime.value += clampedDelta;
      uniforms.uMouse.value.copy(currentMouse);

      if (videoReadyRef.current && uniforms.uVideoMix.value < 0.999) {
        uniforms.uVideoMix.value = THREE.MathUtils.lerp(
          uniforms.uVideoMix.value,
          1,
          clampedDelta * 3.0,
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
  }, [shouldRenderWebGL, videoSrc]);

  return (
    <div
      ref={wrapperRef}
      role="img"
      aria-label="Wilker Paiva"
      data-footer-webgl-mode={shouldRenderWebGL ? 'webgl' : 'fallback'}
      data-footer-webgl-active={isLoopActive ? 'true' : 'false'}
      className={['relative w-full select-none', className]
        .filter(Boolean)
        .join(' ')}
    >
      {shouldRenderWebGL ? (
        <div
          ref={canvasHostRef}
          className="relative aspect-[832/160] w-full overflow-hidden bg-cinema"
          style={{
            maskImage: WILKER_MASK_DATA_URI,
            WebkitMaskImage: WILKER_MASK_DATA_URI,
            maskSize: '100% 100%',
            WebkitMaskSize: '100% 100%',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
            maskPosition: 'center',
            WebkitMaskPosition: 'center',
          }}
        />
      ) : (
        <WilkerWordmark
          variant="display"
          decorative
          className="w-full text-ink-on-dark"
        />
      )}
    </div>
  );
}
