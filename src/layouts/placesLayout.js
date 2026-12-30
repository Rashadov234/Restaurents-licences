import { DISTRICTS, GOVERNORATES } from '../data/categories.js';
import { LEBANON_OUTLINE } from '../data/lebanonOutline.js';
import { indexesWhere, licences } from '../lib/licences.js';

// Size of the map in map units (see mapX and mapY in licences.json).
const MAP_WIDTH = 1.27;
const MAP_HEIGHT = 1.665;
const MAP_TOP = 8;
const DOT_RADIUS = 0.0083;

const GOVERNORATE_GROUPS = GOVERNORATES.map(({ id, label, side, colour }) => ({
  id,
  label,
  side,
  colour,
  members: indexesWhere((licence) => licence.governorate === id),
}));

const DISTRICT_GROUPS = DISTRICTS.map(({ id, label, side }) => ({
  id,
  label,
  side,
  members: indexesWhere((licence) => licence.district === id),
}));

const largestGovernorate = Math.max(...GOVERNORATE_GROUPS.map((group) => group.members.length));

const average = (numbers) => numbers.reduce((sum, number) => sum + number, 0) / numbers.length;

/**
 * The map, with names on both sides and a line from each name to its dots.
 * On phones the names are listed under the map instead.
 *
 * @param view 'governorate' or 'district'
 */
export function placesLayout(view, { width, height, isPhone }) {
  const scale = Math.min((height - 16) / MAP_HEIGHT, (width - 20) / 1.29);
  const mapLeft = (width - MAP_WIDTH * scale) / 2;

  const targets = licences.map((licence) => ({
    x: mapLeft + licence.mapX * scale,
    y: MAP_TOP + licence.mapY * scale,
    radius: DOT_RADIUS * scale,
    opacity: 1,
  }));

  const decorations = [
    { type: 'outline', path: LEBANON_OUTLINE, x: mapLeft, y: MAP_TOP, scale: scale / 100, colour: '#dcebf1' },
  ];

  const isByGovernorate = view === 'governorate';
  const groups = (isByGovernorate ? GOVERNORATE_GROUPS : DISTRICT_GROUPS).map((group) => ({
    ...group,
    variant: view,
    shareOfLargest: group.members.length / largestGovernorate,
    centre: {
      x: average(group.members.map((index) => targets[index].x)),
      y: average(group.members.map((index) => targets[index].y)),
    },
  }));

  if (isPhone) {
    groups.sort((a, b) => b.members.length - a.members.length);
    return { targets, groups, decorations };
  }

  const boxWidth = isByGovernorate ? Math.min(260, width * 0.25) : Math.min(190, width * 0.21);
  const boxMargin = Math.max(8, mapLeft - boxWidth - (isByGovernorate ? 40 : 60));

  const placedGroups = ['left', 'right'].flatMap((side) => {
    const sideGroups = groups
      .filter((group) => group.side === side)
      .sort((a, b) => a.centre.y - b.centre.y);
    const rowHeight = (height - 16) / sideGroups.length;
    const boxHeight = isByGovernorate ? Math.min(rowHeight - 8, 124) : rowHeight - 2;
    const left = side === 'left' ? boxMargin : width - boxMargin - boxWidth;

    return sideGroups.map((group, position) => {
      const rowTop = MAP_TOP + position * rowHeight;
      const top = isByGovernorate ? rowTop + (rowHeight - boxHeight) / 2 : rowTop + 1;
      return { ...group, box: { left, top, width: boxWidth, height: boxHeight } };
    });
  });

  placedGroups.forEach((group) => {
    const { left, top, width: boxW, height: boxH } = group.box;
    decorations.push({
      type: 'leader',
      groupId: group.id,
      from: { x: group.side === 'left' ? left + boxW : left, y: top + boxH / 2 },
      to: group.centre,
    });
  });

  return { targets, groups: placedGroups, decorations };
}
