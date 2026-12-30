// All the words on the page, by language. They live in content/data/ui_strings.json, one row
// per key with a column per language. The names of kinds, places and so on are in their tables.

import { UI_STRINGS } from '../content/index.js';

export const translations = UI_STRINGS;

/** Fills a template such as "Peak {year}: {count}" with values. */
export const format = (template, values) =>
  template.replace(/\{(\w+)\}/g, (match, name) => (name in values ? String(values[name]) : match));
