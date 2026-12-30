// src/lib/motion.ts
export const MOTION = {
  ease: {
    cinema: 'power4.inOut',
    editorial: 'expo.out',
    snap: 'power3.out',
    scrub: 'none',
  },
  duration: {
    micro: 0.22,
    ui: 0.42,
    reveal: 0.75,
    heroExpand: 1.05,
  },
  stagger: {
    cards: 0.06,
    nav: 0.04,
  },
} as const;

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export type MotionEaseKey = keyof typeof MOTION.ease;
export type MotionDurationKey = keyof typeof MOTION.duration;
