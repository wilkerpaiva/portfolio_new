// src/components/webgl/shaders/heroShowreel.ts

export const HERO_SHOWREEL_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const HERO_SHOWREEL_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTexture;
  uniform float uHasVideo;
  uniform float uVideoMix;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMediaResolution;
  uniform vec2 uMouse;
  uniform vec2 uMouseVelocity;
  uniform float uScrollVelocity;

  // High-frequency film hash for 35mm organic grain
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
      p = rot * p * 2.02 + vec2(17.1, 31.7);
      amp *= 0.5;
    }
    return value;
  }

  // Exact CSS object-fit: cover UV calculation in shader space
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

  // Responsive volumetric monochrome smoke & studio key light driven by pointer & time
  vec3 renderResponsiveSmoke(vec2 uv, float t, vec2 mouseOffset, out float smokeMask) {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 p = (uv - 0.5) * aspect;

    // Interactive drift guided by mouse position
    vec2 lightShift = mouseOffset * 0.22;

    float warp1 = fbm(p * 1.45 + vec2(t * 0.075, -t * 0.05) + lightShift);
    float warp2 = fbm(p * 2.35 + vec2(-t * 0.095, t * 0.065) + warp1 * 1.25);
    float ridge = smoothstep(0.16, 0.86, warp2);

    // Sweeping studio key light following cursor smoothly
    float keyDist = length((p - vec2(sin(t * 0.22) * 0.24, 0.04) - lightShift * 0.85) * vec2(0.62, 1.32));
    float keyLight = exp(-keyDist * 2.15) * 0.42;

    // Secondary rim light for cinema depth
    float rimDist = length((p + vec2(cos(t * 0.17) * 0.34, 0.22)) * vec2(0.82, 1.15));
    float rimLight = exp(-rimDist * 2.8) * 0.22;

    // Anamorphic horizontal lens flare band subtly tracking cursor Y
    float flareBand = exp(-abs(p.y - 0.02 - lightShift.y * 0.32) * 16.0) * (0.075 + 0.06 * ridge);

    float lum = 0.045 + ridge * 0.26 + keyLight + rimLight + flareBand;
    lum = smoothstep(0.03, 0.92, lum);

    smokeMask = clamp(ridge * 0.58 + keyLight * 0.72 + flareBand * 1.4, 0.0, 1.0);

    vec3 shadowTint = vec3(0.039, 0.039, 0.039);
    vec3 highlightTint = vec3(0.84, 0.83, 0.80);
    return mix(shadowTint, highlightTint, clamp(lum, 0.0, 1.0));
  }

  // Editorial monochrome high-contrast grade for the real Showreel VideoTexture (restrained darkroom mood)
  vec3 applyEditorialGrade(vec3 color) {
    float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
    vec3 graded = mix(vec3(luma), color, 0.07);
    graded = smoothstep(0.06, 0.94, graded);
    // Keep video deliberately subdued (~0.40 peak) so smoke & pure-white WILKER wordmark always dominate
    graded = mix(vec3(0.025), graded * vec3(0.42, 0.415, 0.405), 0.85);
    return graded;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float radialDist = length(centered);

    vec2 mouseOffset = uMouse - 0.5;
    float scrollImpulse = clamp(uScrollVelocity * 0.0018, -0.045, 0.045);

    // Subtle scroll-driven vertical wave + optical cursor parallax
    vec2 distortedUv = vUv;
    distortedUv.y += sin(vUv.x * 3.14159265) * scrollImpulse;
    distortedUv += mouseOffset * 0.010 * radialDist;

    // Micro chromatic aberration driven by cursor speed + scroll velocity
    float mouseSpeed = length(uMouseVelocity);
    float chromaStrength =
      0.0016 +
      min(mouseSpeed * 0.014, 0.0052) +
      abs(scrollImpulse) * 0.24;
    vec2 chromaDir = normalize(centered + vec2(0.0001)) * chromaStrength * (0.45 + radialDist);

    float smokeMask = 0.0;
    vec3 smokeColor = renderResponsiveSmoke(distortedUv, uTime, mouseOffset, smokeMask);
    vec3 finalColor = smokeColor;

    // Composite real showreel VideoTexture WITH responsive atmospheric smoke (never replacing it!)
    if (uHasVideo > 0.5 && uVideoMix > 0.001) {
      vec2 baseMediaUv = coverUv(distortedUv, uResolution, uMediaResolution);
      vec2 rUv = clamp(baseMediaUv + chromaDir, 0.001, 0.999);
      vec2 gUv = clamp(baseMediaUv, 0.001, 0.999);
      vec2 bUv = clamp(baseMediaUv - chromaDir, 0.001, 0.999);

      vec3 videoSample = vec3(
        texture2D(uTexture, rUv).r,
        texture2D(uTexture, gUv).g,
        texture2D(uTexture, bUv).b
      );

      vec3 gradedVideo = applyEditorialGrade(videoSample);

      // Atmospheric darkroom blend: video stays subtly visible beneath live responsive smoke
      vec3 screenBlend = 1.0 - (1.0 - gradedVideo) * (1.0 - smokeColor * 0.52);
      vec3 composed = mix(smokeColor * 0.68, screenBlend, 0.54 + smokeMask * 0.16);

      finalColor = mix(smokeColor * 0.78, composed, clamp(uVideoMix, 0.0, 1.0));
    }

    // Optical cinema vignette framing the centered WILKER wordmark
    float vignette = 1.0 - smoothstep(0.30, 0.98, radialDist * 1.18);
    finalColor *= mix(0.36, 1.0, vignette);

    // Animated 35mm film grain (24fps cadence)
    float grainTime = floor(uTime * 24.0) * 0.037;
    float grain = (hash12(gl_FragCoord.xy + vec2(grainTime * 113.0, grainTime * 71.0)) - 0.5) * 0.045;
    finalColor += grain;

    gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), 1.0);
  }
`;
