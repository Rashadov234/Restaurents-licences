import { useEffect, useState } from 'react';

/** Becomes true once a fifth of the element has been on screen, and stays true. */
export function useHasBeenSeen(elementRef) {
  const [hasBeenSeen, setHasBeenSeen] = useState(false);

  useEffect(() => {
    if (hasBeenSeen) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setHasBeenSeen(true);
      },
      { threshold: 0.2 },
    );
    observer.observe(elementRef.current);
    return () => observer.disconnect();
  }, [elementRef, hasBeenSeen]);

  return hasBeenSeen;
}
