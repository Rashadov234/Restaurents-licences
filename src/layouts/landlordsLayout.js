import { LANDLORDS, findById } from '../data/categories.js';
import { LANDLORD_SHAPES } from '../data/shapes.js';
import { fillShape } from '../lib/fillShape.js';
import { indexesWhere, licences } from '../lib/licences.js';

const MAX_SPACING = 20;

// The slot each shape stands in, in percent of the stage: [left, top, width, height].
const SLOTS = [
  { id: 'private', wide: [0, 0, 36, 100], phone: [0, 0, 60, 48] },
  { id: 'investor', wide: [36, 0, 20, 100], phone: [60, 0, 40, 48] },
  { id: 'religious', wide: [56, 0, 18, 100], phone: [0, 48, 52, 28] },
  { id: 'company', wide: [74, 0, 10, 100], phone: [52, 48, 48, 28] },
  { id: 'public', wide: [84, 0, 8, 100], phone: [0, 76, 56, 24] },
  { id: 'notStated', wide: [92, 0, 8, 100], phone: [56, 76, 44, 24] },
];

const LANDLORD_GROUPS = SLOTS.map((slot) => ({
  ...slot,
  label: findById(LANDLORDS, slot.id).label,
  shape: LANDLORD_SHAPES[slot.id],
  members: indexesWhere((licence) => licence.landlord === slot.id),
}));

/** One drawing per kind of landlord, each filled with its own licences, all at the same scale. */
export function landlordsLayout({ width, height, isPhone }) {
  const labelHeight = isPhone ? 60 : 70;
  const padding = isPhone ? 4 : 6;

  const slots = LANDLORD_GROUPS.map((group) => {
    const [left, top, slotWidth, slotHeight] = isPhone ? group.phone : group.wide;
    const box = {
      left: (left * width) / 100 + padding,
      top: (top * height) / 100 + padding,
      width: (slotWidth * width) / 100 - padding * 2,
      height: (slotHeight * height) / 100 - padding,
    };
    return {
      ...group,
      box,
      shapeAreaHeight: box.height - labelHeight,
      filled: fillShape(group.shape, group.members.length),
    };
  });

  // The largest dot spacing at which every shape still fits its slot.
  const spacing = slots.reduce(
    (smallest, { box, shapeAreaHeight, filled }) =>
      Math.min(
        smallest,
        box.width / (filled.width / filled.spacing + 0.9),
        shapeAreaHeight / (filled.height / filled.spacing + 0.9),
      ),
    MAX_SPACING,
  );

  const targets = new Array(licences.length);
  const decorations = [];

  const groups = slots.map(({ id, label, members, shape, box, shapeAreaHeight, filled }) => {
    const scale = spacing / filled.spacing;
    const x = box.left + (box.width - filled.width * scale) / 2;
    const y = box.top + shapeAreaHeight - filled.height * scale - spacing * 0.45;

    members.forEach((index, n) => {
      const [pointX, pointY] = filled.points[n];
      targets[index] = { x: x + pointX * scale, y: y + pointY * scale, radius: spacing * 0.41, opacity: 1 };
    });
    decorations.push({
      type: 'outline',
      path: shape.path,
      x,
      y,
      scale,
      colour: '#edf6f9',
      borderWidth: filled.spacing * 0.85,
    });

    return { id, label, members, variant: 'shape', box, labelTop: shapeAreaHeight };
  });

  return { targets, groups, decorations };
}
