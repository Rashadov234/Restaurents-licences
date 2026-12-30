// Filtering, sorting and exporting the registry. No React in here.

import { DISTRICTS, KINDS, LANDLORDS, LICENCE_LETTERS, STAR_CLASSES } from '../data/categories.js';
import { translations } from '../i18n/translations.js';
import { licences } from './licences.js';
import { normaliseText } from './searchText.js';

/** The table's columns, in order. Their names are in translations.js. */
export const COLUMNS = [
  'number',
  'issuedOn',
  'name',
  'type',
  'className',
  'investor',
  'owner',
  'town',
  'street',
  'scanPage',
];

export const NO_FILTERS = {
  query: '',
  kind: '',
  year: '',
  stars: '',
  letter: '',
  district: '',
  landlord: '',
};

/** The drop-down filters, in order. Each compares one field of a licence. */
export const SELECT_FILTERS = ['kind', 'year', 'stars', 'letter', 'district', 'landlord'];

const FILTER_LISTS = {
  kind: KINDS,
  stars: STAR_CLASSES,
  letter: LICENCE_LETTERS,
  district: DISTRICTS,
  landlord: LANDLORDS,
};

const YEARS_NEWEST_FIRST = [...new Set(licences.map((licence) => licence.year))].sort((a, b) => b - a);

/** The choices of one drop-down: [{ value, label, count }]. */
export function filterOptions(filter, language) {
  const options =
    filter === 'year'
      ? YEARS_NEWEST_FIRST.map((year) => ({ value: year, label: String(year) }))
      : FILTER_LISTS[filter].map((entry) => ({ value: entry.id, label: entry.label[language] }));

  if (filter === 'district') options.sort((a, b) => a.label.localeCompare(b.label, language));

  return options.map((option) => ({
    ...option,
    count: licences.filter((licence) => licence[filter] === option.value).length,
  }));
}

export const hasFilters = (filters) => Object.values(filters).some((value) => value !== '');

/** The licences that pass every filter. The search needs all its words, in any column. */
export function filterLicences(filters) {
  const words = normaliseText(filters.query.trim()).split(/\s+/).filter(Boolean);
  return licences.filter(
    (licence) =>
      // Values of a <select> are always text, so numbers are compared as text.
      SELECT_FILTERS.every((filter) => filters[filter] === '' || String(licence[filter]) === filters[filter]) &&
      words.every((word) => licence.registryText.includes(word)),
  );
}

const compareText = (a, b) => String(a || '').localeCompare(String(b || ''), 'ar');
const digitsOf = (text) => Number(text.replace(/\D/g, ''));
const withoutDigits = (text) => text.replace(/\d/g, '');

const comparators = {
  number: (a, b) =>
    compareText(withoutDigits(a.number), withoutDigits(b.number)) || digitsOf(a.number) - digitsOf(b.number),
  className: (a, b) => a.stars - b.stars || compareText(a.className, b.className),
  scanPage: (a, b) => a.scanPage - b.scanPage,
};

/** Sorts by one column. Empty cells always come last; equal cells are sorted by date. */
export function sortLicences(list, { column, isAscending }) {
  const compare = comparators[column] ?? ((a, b) => compareText(a[column], b[column]));
  const direction = isAscending ? 1 : -1;
  return [...list].sort((a, b) => {
    if (column !== 'className' && !a[column] !== !b[column]) return a[column] ? -1 : 1;
    return compare(a, b) * direction || compareText(a.issuedOn, b.issuedOn) || a.index - b.index;
  });
}

/** A name for the filtered set, such as "Nightlife · Keserwan". */
function describeFilters(filters, language) {
  const parts = [];
  if (filters.query.trim()) parts.push(`“${filters.query.trim()}”`);
  SELECT_FILTERS.filter((filter) => filters[filter] !== '').forEach((filter) => {
    const value = filters[filter];
    const entry = FILTER_LISTS[filter]?.find((candidate) => String(candidate.id) === value);
    parts.push(entry ? entry.label[language] : value);
  });
  return parts.join(' · ') || translations[language].registry.title;
}

export const filtersLabel = (filters) => ({
  en: describeFilters(filters, 'en'),
  ar: describeFilters(filters, 'ar'),
});

// The section where a filtered set is shown as dots. The first filter in use decides.
const SECTION_FOR_FILTER = [
  ['landlord', 'landlords'],
  ['stars', 'stars'],
  ['district', 'places'],
  ['letter', 'places'],
  ['kind', 'landlords'],
  ['year', 'years'],
];

export function sectionForFilters(filters) {
  const match = SECTION_FOR_FILTER.find(([filter]) => filters[filter] !== '');
  return match ? match[1] : 'landlords';
}

/** Tab-separated text, which pastes into a spreadsheet as a table. */
export function toTabSeparated(list, columnNames) {
  const columns = [...COLUMNS, 'readingNote'];
  const toCell = (value) => String(value ?? '').replace(/[\t\n]/g, ' ');
  return [
    columns.map((column) => columnNames[column]).join('\t'),
    ...list.map((licence) => columns.map((column) => toCell(licence[column])).join('\t')),
  ].join('\n');
}
