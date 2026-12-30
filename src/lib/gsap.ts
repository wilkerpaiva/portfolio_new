// src/lib/gsap.ts
'use client';

import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

let pluginsRegistered = false;

export function registerGSAP(): void {
  if (pluginsRegistered || typeof window === 'undefined') {
    return;
  }

  gsap.registerPlugin(ScrollTrigger, Flip, useGSAP);
  gsap.defaults({
    ease: 'expo.out',
  });

  pluginsRegistered = true;
}

registerGSAP();

export { gsap, ScrollTrigger, Flip, useGSAP };
