// What the canvas shows behind the dots. Each layout lists its own decorations.

const outlines = new Map();
const outlineFor = (path) => {
  if (!outlines.has(path)) outlines.set(path, new Path2D(path));
  return outlines.get(path);
};

const painters = {
  /** A filled silhouette: the map of Lebanon or a landlord's drawing. */
  outline(context, { path, x, y, scale, colour, borderWidth }) {
    const outline = outlineFor(path);
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.fillStyle = colour;
    context.strokeStyle = colour;
    context.lineJoin = 'round';
    if (borderWidth) {
      context.lineWidth = borderWidth;
      context.stroke(outline);
    }
    context.fill(outline);
    context.restore();
  },

  gridline(context, { x, y, height, colour }) {
    context.fillStyle = colour;
    context.fillRect(x - 0.5, y, 1, height);
  },

  /** The pale bar behind a row of dots. It grows as it fades in; a negative width grows to the left. */
  bar(context, { x, y, width, height, colour }, fade) {
    const grownWidth = width * fade;
    context.globalAlpha = fade * 0.18;
    context.fillStyle = colour;
    context.beginPath();
    context.roundRect(
      Math.min(x, x + grownWidth),
      y,
      Math.abs(grownWidth),
      height,
      width < 0 ? [8, 0, 0, 8] : [0, 8, 8, 0],
    );
    context.fill();
  },

  /** The line from a name beside the map to its dots. */
  leader(context, { from, to, groupId }, fade, { hoveredGroup }) {
    const isHovered = hoveredGroup?.id === groupId;
    context.strokeStyle = isHovered ? '#0a7f9c' : '#c9d8e1';
    context.lineWidth = isHovered ? 2 : 1;
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(to.x, to.y);
    context.stroke();
  },

  /** The number above a year. It counts only the lit kind when one is chosen. */
  count(context, { members, x, y }, fade, { litKind, licences }) {
    const count =
      litKind === null
        ? members.length
        : members.filter((index) => licences[index].kind === litKind).length;
    context.fillStyle = '#1e3a5f';
    context.font = '700 13px Cairo, sans-serif';
    context.textAlign = 'center';
    context.fillText(count, x, y);
  },
};

export function drawDecoration(context, decoration, fade, engine) {
  context.globalAlpha = fade;
  painters[decoration.type](context, decoration, fade, engine);
}
