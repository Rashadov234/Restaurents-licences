import { useLanguage } from '../i18n/LanguageContext.jsx';
import { COLUMNS, SELECT_FILTERS, filterOptions } from '../lib/registry.js';

export function RegistryFilters({ filters, sort, onFiltersChange, onSortChange }) {
  const { language, text } = useLanguage();
  const words = text.registry;

  const setFilter = (filter, value) => onFiltersChange({ ...filters, [filter]: value });
  const activeClass = (filter) => (filters[filter] === '' ? undefined : 'is-active');

  return (
    <div className="registry-filters">
      <label>
        {words.filters.query}
        <input
          id="registry-query"
          type="search"
          autoComplete="off"
          className={activeClass('query')}
          value={filters.query}
          onChange={(event) => setFilter('query', event.target.value)}
        />
      </label>

      {SELECT_FILTERS.map((filter) => (
        <label key={filter}>
          {words.filters[filter]}
          <select
            id={`registry-${filter}`}
            className={activeClass(filter)}
            value={filters[filter]}
            onChange={(event) => setFilter(filter, event.target.value)}
          >
            <option value="">{words.filters.any}</option>
            {filterOptions(filter, language).map(({ value, label, count }) => (
              <option key={value} value={value}>
                {`${label} (${count})`}
              </option>
            ))}
          </select>
        </label>
      ))}

      {/* Phones have no column headings to click, so they get a drop-down instead. */}
      <label className="phone-sort">
        {words.sortBy}
        <select
          id="registry-sort"
          value={`${sort.column}:${sort.isAscending ? 'up' : 'down'}`}
          onChange={(event) => {
            const [column, direction] = event.target.value.split(':');
            onSortChange({ column, isAscending: direction === 'up' });
          }}
        >
          {COLUMNS.flatMap((column) => [
            <option key={`${column}:up`} value={`${column}:up`}>{`${words.columns[column]} ↑`}</option>,
            <option key={`${column}:down`} value={`${column}:down`}>{`${words.columns[column]} ↓`}</option>,
          ])}
        </select>
      </label>
    </div>
  );
}
