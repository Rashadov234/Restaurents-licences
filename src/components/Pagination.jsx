import { Fragment } from 'react';

import { useLanguage } from '../i18n/LanguageContext.jsx';

/** First page, last page, and the current page with its neighbours. */
const visiblePages = (page, pageCount) =>
  [...new Set([0, page - 1, page, page + 1, pageCount - 1])].filter(
    (candidate) => candidate >= 0 && candidate < pageCount,
  );

export function Pagination({ page, pageCount, onChange }) {
  const { text, isArabic } = useLanguage();
  if (pageCount < 2) return <div />;

  const pages = visiblePages(page, pageCount);
  const [previousArrow, nextArrow] = isArabic ? ['→', '←'] : ['←', '→'];

  return (
    <div>
      <button
        type="button"
        className="page-button"
        aria-label={text.registry.previousPage}
        disabled={page === 0}
        onClick={() => onChange(page - 1)}
      >
        {previousArrow}
      </button>

      {pages.map((candidate, i) => {
        const skipsPages = i > 0 && candidate - pages[i - 1] > 1;
        return (
          <Fragment key={candidate}>
            {skipsPages && <span>…</span>}
            <button
              type="button"
              className="page-button"
              aria-current={candidate === page ? 'page' : undefined}
              onClick={() => onChange(candidate)}
            >
              {candidate + 1}
            </button>
          </Fragment>
        );
      })}

      <button
        type="button"
        className="page-button"
        aria-label={text.registry.nextPage}
        disabled={page === pageCount - 1}
        onClick={() => onChange(page + 1)}
      >
        {nextArrow}
      </button>
    </div>
  );
}
