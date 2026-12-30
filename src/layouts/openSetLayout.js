import { licences } from '../lib/licences.js';

const PANEL_WIDTH = 350; // same as .set-panel in panel.css
const MAX_SPACING = 112;

/**
 * After a click: the chosen licences spread out as large dots, and all the others
 * sink to a thin strip at the bottom.
 */
export function openSetLayout(members, { width, height, isPhone, language }) {
  const panelWidth = isPhone ? 0 : PANEL_WIDTH;
  const areaLeft = !isPhone && language === 'ar' ? panelWidth : 0; // in Arabic the panel is on the left
  const usableWidth = width - panelWidth - 32;
  const usableHeight = height - 72;
  const count = members.length;

  // Find the number of columns that gives the largest dots.
  let columns = 1;
  let spacing = 0;
  for (let option = 1; option <= count; option += 1) {
    const candidate = Math.min(usableWidth / option, usableHeight / Math.ceil(count / option), MAX_SPACING);
    const isLarger = candidate > spacing + 0.01;
    const isAsLargeInOneRow = candidate === MAX_SPACING && option <= 6;
    if (isLarger || isAsLargeInOneRow) {
      spacing = candidate;
      columns = option;
    }
  }

  const rows = Math.ceil(count / columns);
  const gridLeft = areaLeft + 16 + (usableWidth - columns * spacing) / 2;
  const gridTop = 20 + (usableHeight - rows * spacing) / 2;
  const showsNames = spacing >= 94;
  const showsYears = spacing >= 30;

  const targets = licences.map((_, index) => ({
    x: areaLeft + 8 + (((index * 97) % licences.length) / licences.length) * (width - panelWidth - 16),
    y: height - 7 - ((index * 31) % 17),
    radius: 2.5,
    opacity: 0.22,
  }));

  members.forEach((licenceIndex, n) => {
    const row = Math.floor(n / columns);
    const dotsInRow = row === rows - 1 ? count - row * columns : columns;
    targets[licenceIndex] = {
      x: gridLeft + ((n % columns) + 0.5 + (columns - dotsInRow) / 2) * spacing,
      y: gridTop + (row + 0.5) * spacing - (showsNames ? 14 : 0),
      radius: showsNames ? 22 : Math.min(spacing * 0.42, 20),
      opacity: 1,
    };
  });

  return { targets, groups: [], decorations: [], openSet: { members, spacing, showsNames, showsYears } };
}
