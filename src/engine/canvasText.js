/** Splits text into lines no wider than `maxWidth`. Text beyond `maxLines` is cut with an ellipsis. */
export function wrapText(context, text, maxWidth, maxLines) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const longer = line ? `${line} ${word}` : word;
    if (line && context.measureText(longer).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = longer;
    }
  }
  lines.push(line);

  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] += '…';
  }
  return lines;
}

/** Writes an Arabic or mixed name on one line, squeezed if it is wider than `maxWidth`. */
export function fitText(context, text, x, y, maxWidth) {
  context.direction = 'rtl';
  context.fillText(text, x, y, maxWidth);
  context.direction = 'ltr';
}
