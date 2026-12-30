# Data

All the site's data is in `data/`, stored the way a database stores it:

- **Each file is one table**: a JSON array of objects.
- **Each object is one row**: flat `"column": value` pairs, with no objects or lists inside.
- **Each table has a primary key**: `id`, or `key` for the two key-value tables.
- **Rows point to rows in other tables by foreign key**, such as a licence's `districtId`.

```
content/
  model.json      the data model: every table, its primary key, unique columns and foreign keys
  schemas/        one JSON Schema per table: every column, its type, format and meaning
  data/           the tables, one JSON file each
```

After any edit, run `npm run check:data`. It checks every row against its schema and every
key against `model.json`. `npm run build` runs it first and stops if it fails. The code
never writes here, and only `src/content/index.js` reads it.

## Data model

```mermaid
erDiagram
    licences }o--|| kinds : "kindId"
    licences }o--|| star_classes : "starClassId"
    licences }o--|| landlords : "landlordId"
    licences }o--|| districts : "districtId"
    districts }o--|| governorates : "governorateId"
    navigation_links }o--|| sections : "sectionId"

    licences {
        string id PK "j-3754"
        int sourceRow "position in the document"
        string number "ج/3754"
        string issuedOn "YYYY-MM-DD"
        string kindId FK
        int starClassId FK
        string landlordId FK
        string districtId FK
        string name
        string type
        string className
        string investor
        string investorKey
        string owner
        string town
        string street
        int scanPage
        string readingNote
        number mapX
        number mapY
    }
    kinds {
        string id PK
        int order
        int chartOrder
        string colour
        string labelEn
        string labelAr
    }
    star_classes {
        int id PK "number of stars"
        int order
        string labelEn
        string labelAr
    }
    landlords {
        string id PK
        int order
        string labelEn
        string labelAr
    }
    districts {
        string id PK
        int order
        string governorateId FK
        string mapSide
        string labelEn
        string labelAr
    }
    governorates {
        string id PK
        int order
        string colour
        string mapSide
        string labelEn
        string labelAr
    }
    sections {
        string id PK
        boolean showsFollowedLicence
    }
    navigation_links {
        string id PK
        int order
        string sectionId FK
    }
```

The other tables stand alone:

- `licence_letters`: the letter at the start of a licence number. The page matches the
  letter in `licences.number`, so there is no key column.
- `languages`
- `registry_columns`
- `registry_filters`
- `settings`
- `map_outlines`
- `ui_strings`

## Tables

| Table | Primary key | What one row is |
| --- | --- | --- |
| `licences` | `id` | One licence from the ministry's scanned list |
| `kinds` | `id` | What a place serves: restaurants, snacks, nightlife… |
| `star_classes` | `id` | A class, by its number of stars (0 = none) |
| `landlords` | `id` | Who owns the building: the investor, a church or waqf… |
| `governorates` | `id` | A region on the map |
| `districts` | `id` | A district (قضاء) and its governorate |
| `licence_letters` | `id` | The letter in a licence number (ب ج ط ص) and its region |
| `languages` | `id` | A language of the site, its direction and whether it is the default |
| `sections` | `id` | A chart on the home page, and whether it marks the followed licence |
| `navigation_links` | `id` | A link under the banner and the section it scrolls to |
| `registry_columns` | `id` | A column of the registry table |
| `registry_filters` | `id` | A drop-down filter of the registry |
| `settings` | `key` | One setting: `key`, `value` and a `description` |
| `map_outlines` | `id` | The border of Lebanon drawn on the map |
| `ui_strings` | `key` | One piece of interface text: `key`, then one column per language |

Every column is described in the table's schema in `schemas/`.

## Keys and values

- **Ids are slugs**, such as `mount-lebanon`: lowercase letters, digits and hyphens. They
  never change once published, because other rows point to them. Star classes are the one
  exception: their id is the number of stars.
- **Licence ids come from the licence number.** The code of its letter (`b` ب, `j` ج,
  `t` ط, `s` ص, `n` for none), then the digits, then `-bis` for a repeated number (مكرر):
  `ج/3754` → `j-3754`, `33` → `n-33`, `ج/3935 مكرر` → `j-3935-bis`.
- **A foreign key column ends in `Id`** and holds the primary key of a row in another
  table. `model.json` lists them all.
- **Order is a column.** Rows have no order of their own, so ordered tables have `order`
  from 1. Kinds also have `chartOrder` for the bars of the Kinds chart, and licences have
  `sourceRow`, their position in the scanned document.
- **Labels are one column per language**: `labelEn`, `labelAr`.
- **Interface text is key and value.** Each `ui_strings` row has a dotted `key`, such as
  `registry.columns.number`, and one column per language (`en`, `ar`) with the text. A text
  with `{name}` in it is a template, such as `Peak {year}: {count}`; keep the same `{names}`
  in every language. Sections, navigation links, registry columns and filters find their
  words here by their id: `sections.<id>.title`, `navigation.<id>`,
  `registry.columns.<id>`, `registry.filters.<id>`.
- **Settings are key and value.** One row per setting: `firstYear`, `lastYear` and
  `registryRowsPerPage`.
- **Empty text is `""`, never `null`.** The one `null` is `licence_letters.letter` for
  numbers without a letter.
- **Licence text stays as written.** Names, types, classes, investors, owners, towns and
  streets are in Arabic exactly as transcribed from the document.

## Common edits

- **A licence**: add a row to `licences` with a new `id` (see above), the next `sourceRow`
  and keys that exist in `kinds`, `star_classes`, `landlords` and `districts`.
- **A kind, landlord type, district…**: add a row with a new slug `id`, the next `order`
  and both labels. A kind also needs a `colour` and a `chartOrder`; a district a
  `governorateId`.
- **A piece of interface text**: change its row in `ui_strings`.
- **A column**: add it to the table's schema (and to `required` if every row has it), then
  to the rows.
- **A table**: add the file, a schema named after it, and an entry in `model.json`. The
  check picks it up.
- **A language**: add a row to `languages`, a column named after its code to every
  `ui_strings` row and to the `ui_strings` schema, and a `label…` column to the tables
  with labels.

## Moving to a database or CMS

Each table maps to one database table or CMS collection, with the same columns. Primary
keys become ids or slugs, and foreign keys become references. `model.json` and `schemas/`
are the specification.

To feed the site from it, either:

1. **Export before each build (simplest).** A script reads every table from the database
   or CMS and writes it here as an array of rows with the same columns. The site does not
   change, and `npm run check:data` checks the export before anything is published.
2. **Read it directly.** Replace the imports at the top of `src/content/index.js` with rows
   from the database or CMS in the same shape. That module joins the tables into what the
   app uses. The rest of the app does not read the data.

## The licences

`licences` was transcribed from the Ministry of Tourism's reply: 33 scanned pages. The
document has no list for 2020 or 2024. `readingNote` marks the eleven rows that are hard
to read in the scan, written `Arabic / English`. `mapX` and `mapY` place a licence on the
map, in the units of `map_outlines`.
