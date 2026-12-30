import { useLayoutEffect, useRef, useState } from 'react';

import { useLanguage } from '../i18n/LanguageContext.jsx';
import { openSetLayout } from '../layouts/openSetLayout.js';
import { isPhone, prefersReducedMotion } from '../lib/viewport.js';

/** The size of an element as "width x height", updated when it is resized. */
function useElementSize(elementRef) {
  const [size, setSize] = useState('');
  useLayoutEffect(() => {
    const element = elementRef.current;
    const measure = () => setSize(element.clientWidth ? `${element.clientWidth}x${element.clientHeight}` : '');
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [elementRef]);
  return size;
}

/**
 * Works out the layout of a section and has the engine show it.
 * The dots fly when the content changes (another view, a set opened or closed) and
 * jump when only the page changed (area resized, other language).
 */
export function useStageLayout({ areaRef, engineRef, buildLayout, openSet, isStarted }) {
  const { language } = useLanguage();
  const size = useElementSize(areaRef);
  const [layout, setLayout] = useState(null);
  const lastShown = useRef(null);

  useLayoutEffect(() => {
    if (!size) return;

    const area = {
      width: areaRef.current.clientWidth,
      height: areaRef.current.clientHeight,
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
  }, [areaRef, engineRef, buildLayout, openSet, isStarted, language, size]);

  return layout;
}
