// src/components/webgl/shaders/footerWordmark.ts

export const FOOTER_WORDMARK_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const FOOTER_WORDMARK_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTexture;
  uniform float uHasVideo;
  uniform float uVideoMix;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMediaResolution;
  uniform vec2 uMouse;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash12(i + vec2(0.0, 0.0)), hash12(i + vec2(1.0, 0.0)), u.x),
      mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      value += amp * noise(p);
      p = rot * p * 2.04 + vec2(11.3, 27.9);
      amp *= 0.5;
    }
    return value;
  }

  vec2 coverUv(vec2 uv, vec2 resolution, vec2 mediaResolution) {
    float screenAspect = resolution.x / max(resolution.y, 1.0);
    float mediaAspect = mediaResolution.x / max(mediaResolution.y, 1.0);
    vec2 scale = vec2(1.0);

    if (screenAspect > mediaAspect) {
      scale.y = mediaAspect / screenAspect;
    } else {
      scale.x = screenAspect / mediaAspect;
    }

    return (uv - 0.5) * scale + 0.5;
  }

  // Luminous silver-bone cinema smoke calibrated for high-contrast readability over #0A0A0A dark footer
  vec3 renderCinemaSmokeOnDark(vec2 uv, float t, vec2 mouseOffset) {
    vec2 p = vec2(uv.x * 3.4, uv.y * 1.15);

    float flowA = fbm(p + vec2(t * 0.10, -t * 0.05) + mouseOffset * 0.18);
    float flowB = fbm(p * 1.85 + vec2(-t * 0.12, t * 0.07) + flowA * 1.35);

    float sweepX = fract(t * 0.065) * 1.6 - 0.3;
    float ribbon = exp(-abs(uv.x - sweepX + (flowA - 0.5) * 0.25) * 4.8) * 0.42;

    float cursorLight = exp(-length((uv - vec2(uMouse.x, 0.5)) * vec2(2.4, 1.3)) * 2.0) * 0.28;

    float tone = smoothstep(0.10, 0.90, flowB * 0.65 + ribbon + cursorLight);

    // Base slate-charcoal (#2E2D2A) to crisp warm white (#F7F6F2) so letters pop unmistakably on #0A0A0A
    vec3 shadowSilver = vec3(0.20, 0.196, 0.188);
    vec3 brightBone = vec3(0.96, 0.95, 0.92);
    return mix(shadowSilver, brightBone, clamp(tone, 0.0, 1.0));
  }

  void main() {
    vec2 mouseOffset = uMouse - 0.5;
    vec3 smoke = renderCinemaSmokeOnDark(vUv, uTime, mouseOffset);
    vec3 color = smoke;

    if (uHasVideo > 0.5 && uVideoMix > 0.001) {
      vec2 mediaUv = coverUv(vUv, uResolution, uMediaResolution);
      vec3 sampleRgb = texture2D(uTexture, clamp(mediaUv, 0.001, 0.999)).rgb;
      float luma = dot(sampleRgb, vec3(0.2126, 0.7152, 0.0722));
      // Lifted monochrome highlights so live video footage glows inside the giant WILKER letters on #0A0A0A
      float graded = smoothstep(0.05, 0.90, luma);
      vec3 videoMono = mix(vec3(0.24, 0.235, 0.228), vec3(0.98, 0.97, 0.94), graded);
      // Blend live video with subtle smoke shimmer
      vec3 composed = mix(videoMono, 1.0 - (1.0 - videoMono) * (1.0 - smoke * 0.35), 0.35);
      color = mix(smoke, composed, clamp(uVideoMix, 0.0, 1.0));
    }

    float grainTime = floor(uTime * 24.0) * 0.041;
    float grain = (hash12(gl_FragCoord.xy + vec2(grainTime * 97.0, grainTime * 53.0)) - 0.5) * 0.04;
    color += grain;

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;
