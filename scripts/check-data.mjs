// Checks the data in content/data/ against the data model. Run with: npm run check:data
// (npm run build runs it first and stops if it fails).
//
// It reads content/model.json, so a new table only needs a file, a schema and an entry there.
//  1. every table is an array of rows that matches its JSON Schema
//  2. primary keys are present and unique, and so are the columns listed as unique
//  3. every foreign key holds the primary key of a row in the table it references
//  4. rules across tables, which a schema cannot express

import { readFileSync } from 'node:fs';
import Ajv from 'ajv';

const read = (path) => JSON.parse(readFileSync(new URL(`../content/${path}`, import.meta.url), 'utf8'));

const model = read('model.json');
const problems = [];
const tables = {}; // table name -> rows

// ---- 1. schemas

// allowUnionTypes: a settings value may be text, a number or true/false.
const ajv = new Ajv({ allErrors: true, allowUnionTypes: true });
ajv.addSchema(read('schemas/common.schema.json'));

for (const table of model.tables) {
  const rows = read(table.file);
  if (!Array.isArray(rows)) {
    problems.push(`${table.name}: the file must be an array of rows`);
    tables[table.name] = []; // checked as empty below, so one bad file does not hide the rest
    continue;
  }
  tables[table.name] = rows;
  const validate = ajv.compile(read(`schemas/${table.name}.schema.json`));
  if (!validate(rows)) {
    for (const error of validate.errors) {
      const [, position, column = ''] = error.instancePath.match(/^\/(\d+)(?:\/(.*))?$/) ?? [];
      const row = position === undefined ? '' : ` row ${rows[position]?.[table.primaryKey] ?? `#${position}`}`;
      problems.push(`${table.name}${row}${column ? ` ${column}` : ''}: ${error.message}`);
    }
  }
}

// ---- 2. keys

const keysOf = {}; // table name -> Set of primary keys
for (const table of model.tables) {
  const rows = tables[table.name];
  keysOf[table.name] = new Set(rows.map((row) => row[table.primaryKey]));
  for (const column of [table.primaryKey, ...(table.unique ?? [])]) {
    const seen = new Set();
    for (const row of rows) {
      if (seen.has(row[column])) problems.push(`${table.name}: ${column} ${JSON.stringify(row[column])} is not unique`);
      seen.add(row[column]);
    }
  }
}

// ---- 3. foreign keys

for (const table of model.tables) {
  for (const { column, references } of table.foreignKeys ?? []) {
    const [target] = references.split('.');
    for (const row of tables[table.name] ?? []) {
      if (!keysOf[target]?.has(row[column])) {
        problems.push(`${table.name} row ${row[table.primaryKey]}: ${column} ${JSON.stringify(row[column])} is not in ${references}`);
      }
    }
  }
}

// ---- 4. rules across tables

const { licences, governorates, districts, languages, settings, sections, navigation_links: links } = tables;
const words = new Map(tables.ui_strings.map((row) => [row.key, row]));
const setting = (key) => settings.find((row) => row.key === key)?.value;

for (const key of ['firstYear', 'lastYear', 'registryRowsPerPage']) {
  if (typeof setting(key) !== 'number') problems.push(`settings: ${key} must be there, as a number`);
}
for (const licence of licences) {
  const year = Number(licence.issuedOn.slice(0, 4));
  if (year < setting('firstYear') || year > setting('lastYear')) {
    problems.push(`licences row ${licence.id}: year ${year} is outside settings firstYear to lastYear`);
  }
}

for (const { id } of governorates) {
  if (!districts.some((district) => district.governorateId === id)) problems.push(`governorates row ${id}: has no districts`);
}

if (languages.filter((language) => language.isDefault).length !== 1) problems.push('languages: exactly one row must be the default');

const placeholders = (text = '') => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort().join(',');
for (const row of tables.ui_strings) {
  const [first, ...others] = languages.map(({ id }) => id);
  for (const language of [first, ...others]) {
    if (!row[language]) problems.push(`ui_strings row ${row.key}: no ${language} text`);
  }
  for (const language of others) {
    if (placeholders(row[first]) !== placeholders(row[language])) {
      problems.push(`ui_strings row ${row.key}: {placeholders} differ between ${first} and ${language}`);
    }
  }
}

const needWords = (key, owner) => words.has(key) || problems.push(`${owner}: no ui_strings row ${key}`);
sections.forEach(({ id }) => ['title', 'subtitle', 'back'].forEach((part) => needWords(`sections.${id}.${part}`, `sections row ${id}`)));
links.forEach(({ id }) => needWords(`navigation.${id}`, `navigation_links row ${id}`));
tables.registry_columns.forEach(({ id }) => needWords(`registry.columns.${id}`, `registry_columns row ${id}`));
tables.registry_filters.forEach(({ id }) => needWords(`registry.filters.${id}`, `registry_filters row ${id}`));

if (!keysOf.map_outlines?.has('lebanon')) problems.push('map_outlines: the map needs the row lebanon');

// ---- report

if (problems.length) {
  console.error(`The data has ${problems.length} problem(s):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
const counts = model.tables.map((table) => `${table.name} ${tables[table.name].length}`);
console.log(`Data OK. Rows per table: ${counts.join(', ')}.`);
