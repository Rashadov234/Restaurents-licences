import { useLayoutEffect, useRef, useState } from 'react';

import { useLanguage } from '../i18n/LanguageContext.jsx';
import { openSetLayout } from '../layouts/openSetLayout.js';
import { isPhone, prefersReducedMotion } from '../lib/viewport.js';

/** The width of an element, updated when it is resized. */
function useElementWidth(elementRef) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = elementRef.current;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [elementRef]);
  return width;
}

/**
 * Works out the layout of a section and has the engine show it.
 * The dots fly when the content changes (another view, a set opened or closed) and
 * jump when only the page changed (window resized, other language).
 */
export function useStageLayout({ areaRef, engineRef, buildLayout, openSet, isStarted }) {
  const { language } = useLanguage();
  const width = useElementWidth(areaRef);
  const [layout, setLayout] = useState(null);
  const lastShown = useRef(null);

  useLayoutEffect(() => {
    if (width === 0) return;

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
  }, [areaRef, engineRef, buildLayout, openSet, isStarted, language, width]);

  return layout;
}
