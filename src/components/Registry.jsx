import { useMemo, useRef, useState } from 'react';

import { useLanguage } from '../i18n/LanguageContext.jsx';
import {
  NO_FILTERS,
  filterLicences,
  filtersLabel,
  hasFilters,
  sectionForFilters,
  sortLicences,
  toTabSeparated,
} from '../lib/registry.js';
import { scrollBehaviour } from '../lib/viewport.js';
import { Pagination } from './Pagination.jsx';
import { RegistryFilters } from './RegistryFilters.jsx';
import { RegistryTable } from './RegistryTable.jsx';

const ROWS_PER_PAGE = 25;
const COPY_MESSAGE_MS = 1800;

/** The table of all licences, with search, filters, sorting and pages. */
export function Registry({ onOpenCard, onShowAsDots }) {
  const { text } = useLanguage();
  const words = text.registry;
  const sectionRef = useRef(null);

  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState({ column: 'issuedOn', isAscending: true });
  const [page, setPage] = useState(0);
  const [copyResult, setCopyResult] = useState(null); // 'copied', 'copyBlocked' or null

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

  const copyTable = async () => {
    try {
      await navigator.clipboard.writeText(toTabSeparated(results, words.columns));
      setCopyResult('copied');
    } catch {
      setCopyResult('copyBlocked');
    }
    setTimeout(() => setCopyResult(null), COPY_MESSAGE_MS);
  };

  const showAsDots = () =>
    onShowAsDots(sectionForFilters(filters), {
      label: filtersLabel(filters),
      members: results.map((licence) => licence.index),
    });

  return (
    <section className="container registry" id="registry" ref={sectionRef}>
      <h2 className="block-title">{words.title}</h2>
      <p className="registry-intro">{words.intro}</p>

      <div className="frame">
        <RegistryFilters filters={filters} sort={sort} onFiltersChange={changeFilters} onSortChange={changeSort} />

        <div className="registry-bar">
          <p aria-live="polite">
            <b>{results.length}</b> {words.count(results.length)}
          </p>
          <div>
            <button
              type="button"
              className="pill pill--ghost"
              disabled={!hasFilters(filters)}
              onClick={() => changeFilters(NO_FILTERS)}
            >
              {words.clear}
            </button>
            <button type="button" className="pill pill--ghost" disabled={isEmpty} onClick={copyTable}>
              {words[copyResult ?? 'copy']}
            </button>
            <button type="button" className="pill" disabled={isEmpty} onClick={showAsDots}>
              {words.showAsDots}
            </button>
          </div>
        </div>

        <div className="registry-table">
          {isEmpty ? (
            <p className="empty-message empty-message--registry">{words.empty}</p>
          ) : (
            <RegistryTable rows={visibleRows} sort={sort} onSort={sortByColumn} onOpenCard={onOpenCard} />
          )}
        </div>

        <div className="registry-bar">
          <p>{!isEmpty && <bdi>{words.rows(firstRow + 1, firstRow + visibleRows.length, results.length)}</bdi>}</p>
          <Pagination page={page} pageCount={pageCount} onChange={goToPage} />
        </div>
      </div>
    </section>
  );
}
