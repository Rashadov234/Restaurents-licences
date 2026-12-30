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

  /**
   * A solid bar split into one segment per kind. It grows as it fades in; a negative width
   * grows to the left. When a kind is lit, the other segments go pale.
   */
  stackedBar(context, { x, y, width, height, segments }, fade, { litKind }) {
    const grownWidth = width * fade;
    const direction = Math.sign(width) || 1;
    const radius = Math.min(4, height / 2);

    context.save();
    context.beginPath();
    context.roundRect(
      Math.min(x, x + grownWidth),
      y,
      Math.abs(grownWidth),
      height,
      direction < 0 ? [radius, 0, 0, radius] : [0, radius, radius, 0],
    );
    context.clip();

    let start = x;
    segments.forEach(({ kind, colour, share }) => {
      const length = grownWidth * share;
      context.globalAlpha = fade * (litKind === null || litKind === kind ? 1 : 0.15);
      context.fillStyle = colour;
      // A hair of overlap so no seam shows between segments.
      context.fillRect(Math.min(start, start + length) - 0.5, y, Math.abs(length) + 1, height);
      start += length;
    });
    context.restore();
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
