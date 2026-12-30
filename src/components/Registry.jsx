import { useMemo, useRef, useState } from 'react';

import { SITE } from '../content/index.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { format } from '../i18n/translations.js';
import { NO_FILTERS, filterLicences, sortLicences } from '../lib/registry.js';
import { scrollBehaviour } from '../lib/viewport.js';
import { Pagination } from './Pagination.jsx';
import { RegistryFilters } from './RegistryFilters.jsx';
import { RegistryTable } from './RegistryTable.jsx';

const ROWS_PER_PAGE = SITE.registry.rowsPerPage;

/** The table of all licences, with search, filters, sorting and pages. */
export function Registry({ onOpenCard }) {
  const { text } = useLanguage();
  const words = text.registry;
  const sectionRef = useRef(null);

  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState({ column: 'issuedOn', isAscending: true });
  const [page, setPage] = useState(0);

  const results = useMemo(() => sortLicences(filterLicences(filters), sort), [filters, sort]);
  const pageCount = Math.max(1, Math.ceil(results.length / ROWS_PER_PAGE));
  const firstRow = page * ROWS_PER_PAGE;
  const visibleRows = results.slice(firstRow, firstRow + ROWS_PER_PAGE);
  const isEmpty = results.length === 0;

  const changeFilters = (nextFilters) => {
    setFilters(nextFilters);
    setPage(0);
  };

  const changeSort = (nextSort) => {
    setSort(nextSort);
    setPage(0);
  };

  /** A click on the sorted column reverses it; another column starts ascending. */
  const sortByColumn = (column) =>
    changeSort({ column, isAscending: sort.column === column ? !sort.isAscending : true });

  const goToPage = (nextPage) => {
    setPage(nextPage);
    sectionRef.current.scrollIntoView({ behavior: scrollBehaviour() });
  };

  return (
    <section className="container registry" id="registry" ref={sectionRef}>
      <h2 className="block-title">{words.title}</h2>
      <p className="registry-intro">{words.intro}</p>

      <div className="frame">
        <RegistryFilters filters={filters} sort={sort} onFiltersChange={changeFilters} onSortChange={changeSort} />

        <div className="registry-search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            type="search"
            autoComplete="off"
            aria-label={words.filters.query}
            placeholder={words.filters.query}
            value={filters.query}
            onChange={(event) => changeFilters({ ...filters, query: event.target.value })}
          />
        </div>

        <div className="registry-table">
          {isEmpty ? (
            <p className="empty-message empty-message--registry">{words.empty}</p>
          ) : (
            <RegistryTable rows={visibleRows} sort={sort} onSort={sortByColumn} onOpenCard={onOpenCard} />
          )}
        </div>

        <div className="registry-bar">
          <p>{!isEmpty && <bdi>{format(words.rows, { first: firstRow + 1, last: firstRow + visibleRows.length, total: results.length })}</bdi>}</p>
          <Pagination page={page} pageCount={pageCount} onChange={goToPage} />
        </div>
      </div>
    </section>
  );
}
