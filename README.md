# Lebanon's tourism licences

An interactive page about 663 tourism licences in Lebanon, 2000 to 2025, in English and Arabic.
Built with React and Vite. There is no server and no database: the data is a JSON file.

## Run it in VS Code

You need [Node.js](https://nodejs.org) 22.12 or newer.

1. Open this folder in VS Code (File > Open Folder).
2. Open the terminal (Terminal > New Terminal) and run:

```bash
npm install
npm run dev
```

3. Open the address it prints, usually http://localhost:5173.

| Command           | What it does                              |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Runs the page and reloads it as you edit  |
| `npm run build`   | Creates the finished site in `dist/`      |
| `npm run preview` | Shows the finished site on your computer  |

## Upload it to Vercel

**With GitHub:** push this folder to a repository, then on vercel.com choose Add New > Project and
pick the repository. Vercel recognises Vite, so keep the settings it suggests and press Deploy.

**Without GitHub:** run `npx vercel` in this folder and follow the questions. Run `npx vercel --prod`
to publish.

## Where things are

```
src/
  App.jsx          The page: which sections it has and what is open or followed
  main.jsx         Starts React and loads the styles

  data/            licences.json, the lists licences are grouped by, the map outline, the shapes
  i18n/            All the words in English and Arabic, and the language switch
  components/      One file per piece of the page
  hooks/           Works out a section's layout, and when a section is first seen
  layouts/         Where every dot goes in each chart (see layouts/README.md)
  engine/          Draws the dots on a canvas and moves them
  lib/             Helpers: searching, sorting, filtering, dates, scrolling
  styles/          One CSS file per part of the page
```

### How a chart works

1. A function in `layouts/` receives the size of the stage and returns a position for every licence,
   plus the groups that can be clicked.
2. `DotSection.jsx` passes that to the `DotEngine`, which flies the dots there on a canvas. It also
   puts the names and buttons on top as ordinary HTML.
3. A click opens a set of licences. `App.jsx` remembers it, and `openSetLayout.js` spreads its dots out.

### Common changes

| To change                          | Edit                                        |
| ---------------------------------- | ------------------------------------------- |
| Any text                           | `src/i18n/translations.js`                  |
| Colours of kinds and governorates  | `src/data/categories.js`                    |
| Colours of the page                | the variables at the top of `styles/base.css` |
| A licence                          | `src/data/licences.json`                    |
| The order of the sections          | `SECTION_IDS` and `<main>` in `src/App.jsx` |

The headlines, "of 663" and the numbers in the notes are written text. If you add or remove licences,
update them in `translations.js`.

### Fields in licences.json

| Field                | Meaning                                                             |
| -------------------- | ------------------------------------------------------------------- |
| `number`, `issuedOn` | Licence number and date (YYYY-MM-DD)                                |
| `name`, `type`       | Name as written, and the type word in it                            |
| `kind`               | Group of types, an id from `KINDS`                                  |
| `className`, `stars` | Class as written, and its number of stars (0 = none)                |
| `investor`           | Investor as written                                                 |
| `investorKey`        | The same name without "ش م ل" and similar, to match one company     |
| `owner`, `landlord`  | Property owner as written, and its group, an id from `LANDLORDS`    |
| `town`, `district`   | Town as written, and its district, an id from `DISTRICTS`           |
| `street`, `scanPage` | Street, and the page in the scanned document                        |
| `readingNote`        | What is hard to read in the scan, "Arabic / English"                |
| `mapX`, `mapY`       | Position of the dot on the map (approximate, crowded dots spread out) |
