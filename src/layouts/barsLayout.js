import { KINDS, LANDLORDS, STAR_CLASSES, findById } from '../data/categories.js';
import { indexesWhere, licences } from '../lib/licences.js';

const TICK_STEP = 100;

/**
 * A horizontal bar graph. Each bar is split into one segment per kind, so the colours of
 * the kinds still show. The licence dots fly into their segment and fade out there.
 *
 * @param rows [{ id, label, members }]
 */
function barsLayout(rows, { width, height, isPhone, language }) {
  const isRtl = language === 'ar';
  const padding = isPhone ? 16 : 28;
  const nameWidth = isPhone ? 0 : Math.min(230, width * 0.24); // on phones the name sits above its bar
  const nameHeight = isPhone ? 24 : 0;
  const countWidth = isPhone ? 52 : 64;
  const barsStart = padding + nameWidth;
  const barsWidth = width - padding - barsStart - countWidth;
  const top = isPhone ? 6 : 10;
  const scaleHeight = 30;
  const rowPitch = (height - top - scaleHeight) / rows.length;
  const barHeight = Math.min(isPhone ? 20 : 26, (rowPitch - nameHeight) * 0.62);
  const longest = Math.max(...rows.map((row) => row.members.length));
  const unit = barsWidth / longest; // pixels per licence

  // Arabic reads from the right, so the whole graph is mirrored.
  const toX = (distance) => (isRtl ? width - distance : distance);

  const targets = new Array(licences.length);
  const decorations = [];
  const ticks = [];

  for (let value = 0; value <= longest; value += TICK_STEP) {
    const x = toX(barsStart + value * unit);
    decorations.push({
      type: 'gridline',
      colour: value === 0 ? '#b9d3de' : '#e3ebf1',
      x,
      y: top,
      height: height - scaleHeight - top,
    });
    ticks.push({ value, left: x, top: height - scaleHeight + 5 });
  }

  const labelledRows = rows.map((row, position) => {
    const count = row.members.length;
    const rowTop = top + position * rowPitch + (rowPitch - nameHeight - barHeight) / 2;
    const barTop = rowTop + nameHeight;
    const barLength = Math.max(count * unit, count > 0 ? 3 : 0);

    // One segment per kind, in the order of the legend.
    const segments = KINDS.map(({ id, colour }) => ({
      kind: id,
      colour,
      members: row.members.filter((index) => licences[index].kind === id),
    })).filter((segment) => segment.members.length > 0);

    decorations.push({
      type: 'stackedBar',
      x: toX(barsStart),
      y: barTop,
      width: isRtl ? -barLength : barLength,
      height: barHeight,
      segments: segments.map(({ kind, colour, members }) => ({ kind, colour, share: members.length / count })),
    });

    let n = 0;
    segments.forEach(({ members }) =>
      members.forEach((index) => {
        targets[index] = {
          x: toX(barsStart + (n + 0.5) * (barLength / count)),
          y: barTop + barHeight / 2,
          radius: Math.min(3, barHeight / 2),
          opacity: 0,
        };
        n += 1;
      }),
    );

    return {
      id: row.id,
      label: row.label,
      members: row.members,
      nameBox: {
        insetInlineStart: padding,
        top: isPhone ? rowTop - 3 : barTop,
        height: isPhone ? nameHeight - 3 : barHeight,
        width: isPhone ? undefined : nameWidth - 14,
      },
      countBox: { insetInlineStart: barsStart + barLength + 8, top: barTop, height: barHeight },
    };
  });

  return { targets, groups: [], decorations, rows: labelledRows, ticks };
}

const KIND_ROWS = ['restaurants', 'snacks', 'cafes', 'nightlife', 'juice', 'guesthouses'].map((id) => ({
  id,
  label: findById(KINDS, id).label,
  members: indexesWhere((licence) => licence.kind === id),
}));

const STAR_ROWS = STAR_CLASSES.map(({ id, label }) => ({
  id,
  label,
  members: indexesWhere((licence) => licence.stars === id),
}));

// Largest first, so the bars step down.
const LANDLORD_ROWS = LANDLORDS.map(({ id, label }) => ({
  id,
  label,
  members: indexesWhere((licence) => licence.landlord === id),
})).sort((a, b) => b.members.length - a.members.length);

export const kindsLayout = (area) => barsLayout(KIND_ROWS, area);
export const starsLayout = (area) => barsLayout(STAR_ROWS, area);
export const landlordsLayout = (area) => barsLayout(LANDLORD_ROWS, area);
