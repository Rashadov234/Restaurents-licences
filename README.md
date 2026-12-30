# Lebanon's restaurant licences

An interactive page about 663 restaurant, café and nightlife licences in Lebanon, 2000 to 2025,
in English (`/en/`) and Arabic (`/ar/`), with the full registry at `/en/registry` and `/ar/registry`.
Built with React and Vite. There is no server and no database: all data is JSON in `content/data/`,
one file per table and one object per row, so a database or CMS can take it over later (see
`content/README.md` for the data model).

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
| `npm run build`   | Checks the content, then creates the finished site in `dist/` |
| `npm run preview` | Shows the finished site on your computer  |
| `npm run check:data` | Checks the data in `content/` against its data model |

## Upload it to Vercel

**With GitHub:** push this folder to a repository, then on vercel.com choose Add New > Project and
pick the repository. Vercel recognises Vite, so keep the settings it suggests and press Deploy.

**Without GitHub:** run `npx vercel` in this folder and follow the questions. Run `npx vercel --prod`
to publish.

## Where things are

```
content/           All the data: tables in data/, the model in model.json, a schema per table (see content/README.md)
scripts/           check-data.mjs, which checks the data
src/
  App.jsx          The page: which sections it has and what is open or followed
  main.jsx         Starts React and loads the styles

  content/         index.js, the only module that reads content/; it joins the tables for the app
  i18n/            The language switch, and filling in text templates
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
| Any text                           | its row in `content/data/ui_strings.json`   |
| Colours of kinds and governorates  | `content/data/kinds.json` and `governorates.json` |
| Colours of the page                | the variables at the top of `styles/base.css` |
| A licence                          | its row in `content/data/licences.json`     |
| The links under the banner         | `content/data/navigation_links.json`        |
| The order of the sections          | `<main>` in `src/App.jsx`                   |

The headlines and "All 663 licences" are written text. If you add or remove licences, update them
in `content/data/ui_strings.json`.

### The data

The tables, their keys and how they link, the rules ids follow, and how to move the data to a
database or CMS are in `content/README.md`. Every column is described in `content/schemas/`, and
the keys in `content/model.json`.
