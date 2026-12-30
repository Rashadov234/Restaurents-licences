import { DISTRICTS, KINDS, findById } from '../data/categories.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { formatShortDate } from '../lib/dates.js';
import { COLUMNS } from '../lib/registry.js';

/** Text exactly as written in the document, or a dash when the cell is empty. */
const Value = ({ children }) => (children === '' || children == null ? '—' : <bdi>{children}</bdi>);

function RegistryRow({ licence, onOpenCard }) {
  const { language, text } = useLanguage();
  const names = text.registry.columns; // on phones each cell shows its column name

  const handleClick = (event) => {
    const isSelectingText = String(window.getSelection()) !== '';
    if (isSelectingText) return;
    const isKeyboardClick = event.detail === 0;
    onOpenCard(licence.index, isKeyboardClick ? undefined : { x: event.clientX, y: event.clientY });
  };

  return (
    <tr onClick={handleClick}>
      <td className="no-wrap" data-label={names.number}>
        <Value>{licence.number}</Value>
      </td>
      <td className="no-wrap" data-label={names.issuedOn}>
        <bdi>{formatShortDate(licence.issuedOn)}</bdi>
      </td>
      <td className="name-cell" data-label={names.name}>
        <button type="button" className="name-button">
          <bdi>{licence.name}</bdi>
        </button>
        {licence.readingNote && <span className="hard-to-read">{text.registry.hardToRead}</span>}
      </td>
      <td className="no-wrap" data-label={names.type}>
        <span>
          <i style={{ background: findById(KINDS, licence.kind).colour }} />
          <Value>{licence.type}</Value>
        </span>
      </td>
      <td className="no-wrap" data-label={names.className}>
        <Value>{licence.className}</Value>
      </td>
      <td data-label={names.investor}>
        <Value>{licence.investor}</Value>
      </td>
      <td data-label={names.owner}>
        <Value>{licence.owner}</Value>
      </td>
      <td data-label={names.town}>
        <span>
          <Value>{licence.town}</Value>
          <small>{findById(DISTRICTS, licence.district).label[language]}</small>
        </span>
      </td>
      <td data-label={names.street}>
        <Value>{licence.street}</Value>
      </td>
      <td className="no-wrap" data-label={names.scanPage}>
        {licence.scanPage}
      </td>
    </tr>
  );
}

export function RegistryTable({ rows, sort, onSort, onOpenCard }) {
  const { text } = useLanguage();
  const sortDirection = sort.isAscending ? 'ascending' : 'descending';

  return (
    <table>
      <thead>
        <tr>
          {COLUMNS.map((column) => {
            const isSorted = column === sort.column;
            return (
              <th key={column} scope="col" aria-sort={isSorted ? sortDirection : 'none'}>
                <button type="button" onClick={() => onSort(column)}>
                  {text.registry.columns[column]}
                  <span aria-hidden="true">{isSorted && (sort.isAscending ? '↑' : '↓')}</span>
                </button>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {rows.map((licence) => (
          <RegistryRow key={licence.index} licence={licence} onOpenCard={onOpenCard} />
        ))}
      </tbody>
    </table>
  );
}
