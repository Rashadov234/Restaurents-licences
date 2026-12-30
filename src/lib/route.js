// The address of the page: /en/ or /ar/ for the charts, /en/registry or /ar/registry for the table.
// No React Router: the History API and one event are enough for two languages and two pages.

import { useSyncExternalStore } from 'react';
import { SITE } from '../content/index.js';


const LANGUAGES = SITE.languages;

const ROUTE_CHANGE = 'routechange';

/** Reads { language, page } from a path such as /ar/registry. Anything unknown falls back to the default language, home. */
function parsePath(pathname) {
  const [first = '', second = ''] = pathname.split('/').filter(Boolean);
  const language = LANGUAGES.includes(first) ? first : SITE.defaultLanguage;
  const page = second === 'registry' ? 'registry' : 'home';
  return { language, page };
}

export const pathFor = ({ language, page }) => `/${language}/${page === 'registry' ? 'registry' : ''}`;

/** A left click with no keys held: other clicks open the link in a new tab or window, as usual. */
export const isPlainClick = (event) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/** Goes to an address without reloading, so the browser's back button returns. */
export function navigate(path, { replace = false } = {}) {
  if (path === window.location.pathname && !replace) return;
  window.history[replace ? 'replaceState' : 'pushState'](null, '', path);
  window.dispatchEvent(new Event(ROUTE_CHANGE));
}

/** Puts a bare or unknown address, such as /, on its proper one, such as /en/. */
export function settleAddress() {
  const proper = pathFor(parsePath(window.location.pathname));
  if (proper !== window.location.pathname) {
    window.history.replaceState(null, '', proper + window.location.hash);
  }
}

const subscribe = (onChange) => {
  window.addEventListener('popstate', onChange);
  window.addEventListener(ROUTE_CHANGE, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(ROUTE_CHANGE, onChange);
  };
};

const getPathname = () => window.location.pathname;

/** The current { language, page }, updated when the address changes. */
export function useRoute() {
  const pathname = useSyncExternalStore(subscribe, getPathname);
  return parsePath(pathname);
}
