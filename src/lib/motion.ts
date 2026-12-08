/**
 * Motion tokens for the mobile app (one place, so every animation shares timing and feel).
 *
 * Rules the whole app follows (from the design research):
 *  - Only `transform` and `opacity` are animated, so animation stays on the GPU compositor and holds 60fps.
 *  - Springs for things that move (sheets, tab indicator); short ease-out for things that fade.
 *  - Durations scale with size: press 120ms, UI 220ms, sheets/pages 380ms.
 *  - Everything is switched off by `prefers-reduced-motion` (see mobile-premium.css).
 */
export const MOTION = {
  press: 120,
  ui: 220,
  sheet: 380,
  staggerStep: 45,
  staggerMax: 6,
} as const;

/** Delay for the nth item of a list entering together, capped so long lists never feel slow. */
export const stagger = (index: number): number => Math.min(index, MOTION.staggerMax) * MOTION.staggerStep;

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
