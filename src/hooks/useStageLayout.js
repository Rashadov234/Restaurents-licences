import { useLayoutEffect, useRef, useState } from 'react';

import { useLanguage } from '../i18n/LanguageContext.jsx';
import { openSetLayout } from '../layouts/openSetLayout.js';
import { isPhone, prefersReducedMotion } from '../lib/viewport.js';

const sameSize = (a, b) => a?.width === b?.width && a?.height === b?.height;

/**
 * The size of an element, { width, height } or null while it has none.
 * It is measured once when mounted and then by a ResizeObserver, which reports after the
 * browser's own layout, so reading the size never forces an extra layout of the page.
 */
function useElementSize(elementRef) {
  const [size, setSize] = useState(null);
  useLayoutEffect(() => {
    const element = elementRef.current;
    const measure = () => {
      const next = element.clientWidth ? { width: element.clientWidth, height: element.clientHeight } : null;
      setSize((current) => (sameSize(current, next) ? current : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [elementRef]);
  return size;
}

/**
 * Works out the layout of a section and has the engine show it.
 * The dots fly when the content changes (another view, a set opened or closed). When only
 * the page changed (area resized, other language) they jump, or, in the middle of a
 * flight, carry on to their new places.
 */
export function useStageLayout({ areaRef, engineRef, buildLayout, openSet, isStarted }) {
  const { language } = useLanguage();
  const size = useElementSize(areaRef);
  const [layout, setLayout] = useState(null);
  const lastShown = useRef(null);

  useLayoutEffect(() => {
    if (!size) return;

    const area = {
      width: size.width,
      height: size.height,
      isPhone: isPhone(),
      language,
    };
    const nextLayout = openSet ? openSetLayout(openSet.members, area) : buildLayout(area);
    setLayout(nextLayout);
    if (!isStarted) return;

    const previous = lastShown.current;
    const isSameContent = previous?.openSet === openSet && previous?.buildLayout === buildLayout;
    lastShown.current = { openSet, buildLayout };
    engineRef.current.show(nextLayout, {
      width: area.width,
      height: area.height,
      isRtl: language === 'ar',
      origin: openSet?.origin,
      instant: isSameContent || prefersReducedMotion(),
    });
  }, [engineRef, buildLayout, openSet, isStarted, language, size]);

  return layout;
}
