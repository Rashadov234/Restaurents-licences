// The one door between the app and its data. Every table is a file in content/data/: an
// array of rows, described in content/model.json and content/schemas/. No other module
// reads those files.
//
// The tables are flat, the way a database stores them. This module joins them into the
// shapes the app works with (a label as { en, ar }, a governorate with its districts, the
// page's words as nested objects), so the rest of the app only uses the names exported here.
// To read from a CMS or database instead, give it rows of the same shape.

import districts from '../../content/data/districts.json';
import governorates from '../../content/data/governorates.json';
import kinds from '../../content/data/kinds.json';
import landlords from '../../content/data/landlords.json';
import languages from '../../content/data/languages.json';
import licenceLetters from '../../content/data/licence_letters.json';
import licences from '../../content/data/licences.json';
import mapOutlines from '../../content/data/map_outlines.json';
import navigationLinks from '../../content/data/navigation_links.json';
import registryColumns from '../../content/data/registry_columns.json';
import registryFilters from '../../content/data/registry_filters.json';
import sections from '../../content/data/sections.json';
import settings from '../../content/data/settings.json';
import starClasses from '../../content/data/star_classes.json';
import uiStrings from '../../content/data/ui_strings.json';

// ---- helpers

/** Rows come in no fixed order, so lists are sorted by a column. */
const sortBy = (rows, column) => [...rows].sort((a, b) => a[column] - b[column]);

/** labelEn and labelAr become label: { en, ar }. */
const withLabel = ({ labelEn, labelAr, ...row }) => ({ ...row, label: { en: labelEn, ar: labelAr } });

/** The value of one row of the settings table. */
const setting = (key) => settings.find((row) => row.key === key).value;

/** Rows of dotted keys, such as registry.columns.number, become nested objects for one language. */
function nestedStrings(language) {
  const words = {};
  for (const row of uiStrings) {
    const path = row.key.split('.');
    const last = path.pop();
    let node = words;
    for (const part of path) node = node[part] ??= {};
    node[last] = row[language];
  }
  return words;
}

// ---- lists the page groups licences by

/** What a place serves. The order is also the order dots are sorted in. */
export const KINDS = sortBy(kinds, 'order').map(withLabel);

/** Star classes, best first. `id` is the number of stars; 0 means no star class. */
export const STAR_CLASSES = sortBy(starClasses, 'order').map(withLabel);

/** Who owns the building. */
export const LANDLORDS = sortBy(landlords, 'order').map(withLabel);

/** Districts (قضاء), in the order they first appear in the document. */
export const DISTRICTS = sortBy(districts, 'order').map(({ governorateId, mapSide, ...row }) =>
  withLabel({ ...row, governorate: governorateId, side: mapSide }),
);

/** Governorates on the map, each with the ids of its districts. */
export const GOVERNORATES = sortBy(governorates, 'order').map(({ mapSide, ...row }) => ({
  ...withLabel(row),
  side: mapSide,
  districts: DISTRICTS.filter((district) => district.governorate === row.id).map(({ id }) => id),
}));

/** The letter at the start of a licence number, such as the ج in ج/3754. */
export const LICENCE_LETTERS = sortBy(licenceLetters, 'order').map(withLabel);

// ---- licences

/**
 * The licences in the order of the scanned document. The foreign keys keep the short
 * names the app uses: kindId is `kind`, starClassId is `stars` (the number of stars),
 * landlordId is `landlord` and districtId is `district`.
 */
export const LICENCE_RECORDS = sortBy(licences, 'sourceRow').map(
  ({ kindId, starClassId, landlordId, districtId, ...row }) => ({
    ...row,
    kind: kindId,
    stars: starClassId,
    landlord: landlordId,
    district: districtId,
  }),
);

// ---- the site

/** The languages: { id, order, name, direction, isDefault }. */
export const LANGUAGES = sortBy(languages, 'order');

/** Settings for the page, gathered from several small tables. */
export const SITE = {
  languages: LANGUAGES.map(({ id }) => id),
  defaultLanguage: LANGUAGES.find((language) => language.isDefault).id,
  years: { first: setting('firstYear'), last: setting('lastYear') },
  navigation: sortBy(navigationLinks, 'order').map(({ id, sectionId }) => ({ id, target: sectionId })),
  sectionsWithoutFollowedLicence: sections.filter((section) => !section.showsFollowedLicence).map(({ id }) => id),
  kindsChart: { order: sortBy(kinds, 'chartOrder').map(({ id }) => id) },
  registry: {
    rowsPerPage: setting('registryRowsPerPage'),
    columns: sortBy(registryColumns, 'order').map(({ id }) => id),
    filters: sortBy(registryFilters, 'order').map(({ id }) => id),
  },
};

/** The border of Lebanon on the map: { unit, width, height, path }. */
export const MAP_OUTLINE = mapOutlines.find((row) => row.id === 'lebanon');

/** Every word on the page, by language, as nested objects such as words.registry.columns.number. */
export const UI_STRINGS = Object.fromEntries(LANGUAGES.map(({ id }) => [id, nestedStrings(id)]));

/** Finds an entry of one of the lists above by its id. */
export const findById = (list, id) => list.find((entry) => entry.id === id);
