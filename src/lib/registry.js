// Filtering and sorting the registry. No React in here.

import { DISTRICTS, KINDS, LANDLORDS } from '../data/categories.js';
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
  district: '',
  landlord: '',
};

/** The drop-down filters, in order. Each compares one field of a licence. */
export const SELECT_FILTERS = ['kind', 'year', 'district', 'landlord'];

const FILTER_LISTS = {
  kind: KINDS,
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
