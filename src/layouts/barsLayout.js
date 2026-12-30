import { KINDS, STAR_CLASSES, findById } from '../data/categories.js';
import { indexesWhere, licences } from '../lib/licences.js';

const TICK_STEP = 100;

/**
 * A horizontal bar graph built from dots. Every bar has the same number of dots in
 * each column, so the length of a bar follows its count.
 *
 * @param rows [{ id, label, colour, members }]
 */
function barsLayout(rows, { width, height, isPhone, language }) {
  const isRtl = language === 'ar';
  const padding = isPhone ? 16 : 28;
  const nameWidth = isPhone ? 0 : Math.min(230, width * 0.24); // on phones the name sits above its bar
  const nameHeight = isPhone ? 28 : 0;
  const countWidth = isPhone ? 60 : 80;
  const barsStart = padding + nameWidth;
  const barsWidth = width - padding - barsStart - countWidth;
  const top = isPhone ? 10 : 18;
  const scaleHeight = 38;
  const maxBarHeight = isPhone ? 54 : 60;
  const rowPitch = (height - top - scaleHeight) / rows.length;
  const longest = Math.max(...rows.map((row) => row.members.length));

  // Arabic reads from the right, so the whole graph is mirrored.
  const toX = (distance) => (isRtl ? width - distance : distance);

  // Try 3 to 14 dots per column and keep whichever gives the largest dots.
  let perColumn = 1;
  let spacing = 0;
  for (let option = 3; option <= 14; option += 1) {
    const candidate = Math.min(barsWidth / Math.ceil(longest / option), maxBarHeight / option);
    if (candidate > spacing) {
      spacing = candidate;
      perColumn = option;
    }
  }

  const targets = new Array(licences.length);
  const decorations = [];
  const ticks = [];

  for (let value = 0; value <= longest; value += TICK_STEP) {
    const x = toX(barsStart + (value / perColumn) * spacing);
    decorations.push({
      type: 'gridline',
      colour: value === 0 ? '#b9d3de' : '#e3ebf1',
      x,
      y: top,
      height: height - scaleHeight - top,
    });
    ticks.push({ value, left: x, top: height - scaleHeight + 7 });
  }

  const labelledRows = rows.map((row, position) => {
    const count = row.members.length;
    const barHeight = perColumn * spacing;
    const rowTop = top + position * rowPitch + (rowPitch - nameHeight - barHeight) / 2;
    const barTop = rowTop + nameHeight;
    const barLength = Math.ceil(count / perColumn) * spacing + 3;

    decorations.push({
      type: 'bar',
      colour: row.colour,
      x: toX(barsStart),
      y: barTop - 3,
      width: isRtl ? -barLength : barLength,
      height: barHeight + 6,
    });

    row.members.forEach((index, n) => {
      const column = Math.floor(n / perColumn);
      const dotsInColumn = Math.min(perColumn, count - column * perColumn);
      targets[index] = {
        x: toX(barsStart + (column + 0.5) * spacing),
        y: barTop + ((n % perColumn) + 0.5 + (perColumn - dotsInColumn) / 2) * spacing,
        radius: spacing * 0.41,
        opacity: 1,
      };
    });

    return {
      id: row.id,
      label: row.label,
      members: row.members,
      nameBox: {
        insetInlineStart: padding,
        top: isPhone ? rowTop - 3 : rowTop,
        height: isPhone ? nameHeight - 3 : barHeight,
        width: isPhone ? undefined : nameWidth - 14,
      },
      countBox: { insetInlineStart: barsStart + barLength + 6, top: barTop, height: barHeight },
    };
  });

  return { targets, groups: [], decorations, rows: labelledRows, ticks };
}

const KIND_ROWS = ['restaurants', 'snacks', 'cafes', 'nightlife', 'juice', 'guesthouses'].map((id) => {
  const { label, colour } = findById(KINDS, id);
  return { id, label, colour, members: indexesWhere((licence) => licence.kind === id) };
});

const STAR_ROWS = STAR_CLASSES.map(({ id, label }) => ({
  id,
  label,
  colour: KINDS[0].colour,
  members: indexesWhere((licence) => licence.stars === id),
}));

export const kindsLayout = (area) => barsLayout(KIND_ROWS, area);
export const starsLayout = (area) => barsLayout(STAR_ROWS, area);
