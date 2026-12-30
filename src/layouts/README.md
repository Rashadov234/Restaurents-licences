# Layouts

A layout decides where every dot goes. It is a plain function:

```js
layout({ width, height, isPhone, language }) -> {
  targets,      // one { x, y, radius, opacity } per licence, in the order of `licences`
  groups,       // the clickable groups, see below
  decorations,  // what the canvas draws behind the dots
  rows, ticks,  // bar graphs only: names, counts and the scale
  gaps,         // years only: the "no list" boxes
}
```

A group is `{ id, label, members, variant, box }`:

- `members` are licence indexes.
- `box` is `{ left, top, width, height }`. A group without a box is listed under the chart (phones).
- `variant` picks the button's look: `year`, `year-row`, `shape`, `governorate` or `district`.

| File               | Used by                         |
| ------------------ | ------------------------------- |
| `yearsLayout.js`   | Years                           |
| `barsLayout.js`    | Kinds, Stars                    |
| `placesLayout.js`  | Places                          |
| `landlordsLayout.js` | Landlords                     |
| `openSetLayout.js` | any section, after a click      |
