import { SITE } from '../content/index.js';
import { indexesWhere, licences } from '../lib/licences.js';

const { first: FIRST_YEAR, last: LAST_YEAR } = SITE.years;

const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
const MEMBERS_BY_YEAR = new Map(
  YEARS.map((year) => [year, indexesWhere((licence) => licence.year === year)]),
);
const BUSIEST_YEAR_COUNT = Math.max(...[...MEMBERS_BY_YEAR.values()].map((members) => members.length));

const yearLabel = (year) => ({ en: String(year), ar: String(year) });

/** Wide screens: one column per year, dots stacked from the bottom. */
function columnsLayout({ width, height }) {
  const sideMargin = 14;
  const columnWidth = (width - sideMargin * 2) / YEARS.length;
  const baseline = height - 38;

  // Try 1 to 5 dots per row and keep whichever gives the largest dots.
  const spacingFor = (perRow) =>
    Math.min((columnWidth - 5) / perRow, (height - 66) / Math.ceil(BUSIEST_YEAR_COUNT / perRow));
  const perRow = [1, 2, 3, 4, 5].reduce((best, option) =>
    spacingFor(option) > spacingFor(best) ? option : best,
  );
  const spacing = spacingFor(perRow);

  const targets = new Array(licences.length);
  const groups = [];
  const decorations = [];
  const gaps = [];

  YEARS.forEach((year, column) => {
    const members = MEMBERS_BY_YEAR.get(year);
    const left = sideMargin + column * columnWidth;

    if (members.length === 0) {
      gaps.push({ year, isVertical: true, left: left + 2, top: baseline - 150, width: columnWidth - 4, height: 150 });
      return;
    }

    const firstDot = left + (columnWidth - perRow * spacing) / 2;
    members.forEach((index, n) => {
      targets[index] = {
        x: firstDot + ((n % perRow) + 0.5) * spacing,
        y: baseline - (Math.floor(n / perRow) + 0.5) * spacing,
        radius: spacing * 0.42,
        opacity: 1,
      };
    });

    const stackTop = baseline - Math.ceil(members.length / perRow) * spacing;
    decorations.push({ type: 'count', members, x: left + columnWidth / 2, y: stackTop - 9 });
    groups.push({
      id: String(year),
      label: yearLabel(year),
      shortLabel: columnWidth < 34 ? `’${String(year).slice(2)}` : String(year),
      members,
      variant: 'year',
      box: { left, top: 0, width: columnWidth, height: height - 6 },
    });
  });

  return { targets, groups, decorations, gaps };
}

/** Phones: one row per year, dots in two lines from the left. */
function rowsLayout({ width, height }) {
  const rowHeight = height / YEARS.length;
  const spacing = Math.min(rowHeight / 2, (width - 84) / (BUSIEST_YEAR_COUNT / 2));

  const targets = new Array(licences.length);
  const groups = [];
  const decorations = [];
  const gaps = [];

  YEARS.forEach((year, row) => {
    const members = MEMBERS_BY_YEAR.get(year);
    const top = row * rowHeight;
    const middle = top + rowHeight / 2;

    if (members.length === 0) {
      gaps.push({ year, isVertical: false, left: 44, top: top + 2, width: 110, height: rowHeight - 4 });
      return;
    }

    members.forEach((index, n) => {
      targets[index] = {
        x: 48 + (Math.floor(n / 2) + 0.5) * spacing,
        y: middle + (n % 2 ? 0.5 : -0.5) * spacing,
        radius: spacing * 0.43,
        opacity: 1,
      };
    });

    decorations.push({
      type: 'count',
      members,
      x: 62 + Math.ceil(members.length / 2) * spacing,
      y: middle + 5,
    });
    groups.push({
      id: String(year),
      label: yearLabel(year),
      shortLabel: String(year),
      members,
      variant: 'year-row',
      box: { left: 4, top, width: width - 8, height: rowHeight },
    });
  });

  return { targets, groups, decorations, gaps };
}

export const yearsLayout = (area) => (area.isPhone ? rowsLayout(area) : columnsLayout(area));
