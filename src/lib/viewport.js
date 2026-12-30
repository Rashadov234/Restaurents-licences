/** Same limit as the phone rules in the CSS files. */
export const isPhone = () => window.innerWidth <= 760;

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Smooth scrolling, unless the person asked for less motion. */
export const scrollBehaviour = () => (prefersReducedMotion() ? 'auto' : 'smooth');
