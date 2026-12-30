import { LICENCE_COLOURS } from './colours.js';
import { drawDecoration } from './drawDecoration.js';
import { fitText, wrapText } from './canvasText.js';

const FLIGHT_MS = 900; // how long one dot flies
const RIPPLE_MS = 420; // the dot farthest from the click starts this much later
const DECORATIONS_START_MS = 600; // decorations fade in after this
const DECORATIONS_FADE_MS = 600;
const MINIMUM_RUN_MS = 1250;
const FONT = 'Cairo, sans-serif';

// Dots fainter than this are not drawn or picked, such as those inside a bar.
const HIDDEN_OPACITY = 0.01;

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const easeInOut = (t) => {
  if (t < 0.5) return 4 * t * t * t;
  const rest = 2 - 2 * t;
  return 1 - (rest * rest * rest) / 2;
};

/**
 * Draws one dot per licence on a canvas and flies the dots from layout to layout.
 * It knows nothing about React: DotSection creates one engine per canvas and calls
 * the methods below.
 */
export class DotEngine {
  constructor(canvas, licences) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.licences = licences;
    this.layout = { groups: [], decorations: [] };
    this.colourBy = 'kind';
    this.litKind = null;
    this.hoveredGroup = null;
    this.hoveredMembers = null; // the hovered group's members as a Set, for quick lookups
    this.followedIndex = null;
    this.wrappedNames = new Map(); // licence index -> name lines, while names show in an open set
    this.isFlying = false;
    this.frame = 0;

    // Each dot's colour, worked out once for both ways of colouring.
    this.colours = {
      kind: licences.map(LICENCE_COLOURS.kind),
      governorate: licences.map(LICENCE_COLOURS.governorate),
    };

    this.pixelRatio = null; // set by the first resize

    // Dots wait in a spiral around the stage until the section is first seen.
    this.width = canvas.clientWidth;
    this.height = canvas.clientHeight;
    this.dots = licences.map((_, index) => {
      const angle = index * 2.399963;
      return {
        x: this.width / 2 + Math.cos(angle) * this.width * 0.7,
        y: this.height / 2 + Math.sin(angle) * this.width * 0.7,
        radius: 3,
        opacity: 0,
      };
    });
  }

  destroy() {
    cancelAnimationFrame(this.frame);
  }

  /**
   * Moves the dots to a new layout.
   * @param origin where the ripple starts, usually the click; the middle if left out
   * @param isRtl true in Arabic, so the year in a dot is written the right way round
   * @param instant true to skip the flight (resizing, changing language, reduced motion)
   */
  show(layout, { width, height, isRtl, origin, instant = false }) {
    this.resize(width, height);
    this.isRtl = isRtl;

    // Resized during a flight: the dots carry on to their new places instead of jumping.
    if (instant && this.isFlying) {
      this.layout = layout;
      this.wrappedNames.clear();
      this.flights.forEach((flight, index) => {
        flight.to = layout.targets[index];
        if (flight.hasLanded) Object.assign(this.dots[index], flight.to);
      });
      return;
    }

    this.layout = layout;
    this.wrappedNames.clear();
    this.hoveredGroup = null;
    this.hoveredMembers = null;
    cancelAnimationFrame(this.frame);

    if (instant) {
      this.dots.forEach((dot, index) => Object.assign(dot, layout.targets[index]));
      this.isFlying = false;
      this.draw();
      return;
    }

    const { x, y } = origin ?? { x: width / 2, y: height / 2 };
    const distances = this.dots.map((dot) => Math.hypot(dot.x - x, dot.y - y));
    const farthest = Math.max(1, ...distances);
    this.flights = this.dots.map((dot, index) => ({
      from: { ...dot },
      to: layout.targets[index],
      delay: (distances[index] / farthest) * RIPPLE_MS + ((index * 53) % 100),
      curve: (((index * 37) % 100) / 100 - 0.5) * 0.5, // bends the path a little
    }));
    // The clock starts at the first frame, so the work of showing the new page (React,
    // the browser laying it out) does not eat the start of the flight.
    this.startedAt = null;
    this.isFlying = true;
    this.frame = requestAnimationFrame((now) => this.step(now));
  }

  setLitKind(kindId) {
    this.litKind = kindId;
    this.redraw();
  }

  setHoveredGroup(group) {
    if (group === this.hoveredGroup) return;
    this.hoveredGroup = group;
    this.hoveredMembers = group ? new Set(group.members) : null;
    this.redraw();
  }

  setFollowed(index) {
    this.followedIndex = index;
    this.redraw();
  }

  /** The index of the dot closest to a point, or -1 if none is within `limit` pixels. */
  nearestDot({ x, y }, limit) {
    const { openSet } = this.layout;
    const candidates = openSet ? openSet.members : this.dots.keys();
    let nearest = -1;
    let shortest = limit;
    for (const index of candidates) {
      const dot = this.dots[index];
      if (dot.opacity < 0.05) continue; // nearly hidden dots are not picked
      const distance = Math.hypot(dot.x - x, dot.y - y) - (openSet ? dot.radius : 0);
      if (distance < shortest) {
        shortest = distance;
        nearest = index;
      }
    }
    return nearest;
  }

  // ---------------------------------------------------------------- internals

  /** Sizes the canvas. Setting its size clears and reallocates it, so only when it changed. */
  resize(width, height) {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    if (width === this.width && height === this.height && pixelRatio === this.pixelRatio) return;
    this.pixelRatio = pixelRatio;
    this.width = width;
    this.height = height;
    this.canvas.width = width * pixelRatio;
    this.canvas.height = height * pixelRatio;
    this.context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  step(now) {
    this.startedAt ??= now;
    const elapsed = now - this.startedAt;
    let isMoving = false;

    this.dots.forEach((dot, index) => {
      const flight = this.flights[index];
      if (flight.hasLanded) return;
      const { from, to, delay, curve } = flight;
      const time = clamp01((elapsed - delay) / FLIGHT_MS);
      if (time < 1) isMoving = true;
      else flight.hasLanded = true; // drawn at its target from now on, no more sums

      const progress = easeInOut(time);
      const distanceX = to.x - from.x;
      const distanceY = to.y - from.y;
      const bend = Math.sin(Math.PI * progress) * curve;
      dot.x = from.x + distanceX * progress - distanceY * bend;
      dot.y = from.y + distanceY * progress + distanceX * bend;
      dot.radius = from.radius + (to.radius - from.radius) * progress;
      dot.opacity = from.opacity + (to.opacity - from.opacity) * progress;
    });

    if (isMoving || elapsed < MINIMUM_RUN_MS) {
      this.draw(clamp01((elapsed - DECORATIONS_START_MS) / DECORATIONS_FADE_MS));
      this.frame = requestAnimationFrame((next) => this.step(next));
    } else {
      this.isFlying = false;
      this.draw();
    }
  }

  /** Redraws after a small change. While dots fly, the next frame does it anyway. */
  redraw() {
    if (!this.isFlying) this.draw();
  }

  draw(fade = 1) {
    const { context, layout } = this;
    context.clearRect(0, 0, this.width, this.height);
    layout.decorations.forEach((decoration) => drawDecoration(context, decoration, fade, this));
    this.drawDots();
    if (layout.openSet && fade > 0) this.drawOpenSetText(fade);
    if (this.followedIndex !== null) this.drawFollowedDot();
    context.globalAlpha = 1;
  }

  drawDots() {
    const { context, layout, hoveredMembers, litKind } = this;
    const colours = this.colours[layout.openSet ? 'kind' : this.colourBy];

    let fillStyle = null;
    this.dots.forEach((dot, index) => {
      if (dot.opacity < HIDDEN_OPACITY) return;
      const isOutsideHover = hoveredMembers && !hoveredMembers.has(index);
      const isUnlit = litKind !== null && !layout.openSet && this.licences[index].kind !== litKind;
      context.globalAlpha = dot.opacity * (isOutsideHover ? 0.22 : 1) * (isUnlit ? 0.13 : 1);
      // Dots of a kind sit together, so the colour often stays the same from one to the next.
      if (colours[index] !== fillStyle) {
        fillStyle = colours[index];
        context.fillStyle = fillStyle;
      }
      this.fillCircle(dot, Math.max(0.6, dot.radius));
    });
  }

  /** The year inside each large dot and, when there is room, the name below it. */
  drawOpenSetText(fade) {
    const { context } = this;
    const { members, spacing, showsNames, showsYears } = this.layout.openSet;
    context.globalAlpha = fade;
    context.textAlign = 'center';

    // Setting a font makes the canvas parse it, so each one is set only when it changes,
    // and the year's size is rounded to whole pixels while the dots grow.
    if (showsYears) {
      context.fillStyle = '#fff';
      context.direction = this.isRtl ? 'rtl' : 'ltr';
      let fontSize = 0;
      members.forEach((index) => {
        const dot = this.dots[index];
        if (dot.radius < 12) return;
        const size = Math.round(Math.min(14, dot.radius * 0.8));
        if (size !== fontSize) {
          context.font = `700 ${size}px ${FONT}`;
          fontSize = size;
        }
        context.fillText(`’${this.licences[index].issuedOn.slice(2, 4)}`, dot.x, dot.y + 4.5);
      });
    }

    if (showsNames) {
      context.fillStyle = '#1e3a5f';
      context.font = `600 13px ${FONT}`;
      context.direction = 'rtl';
      members.forEach((index) => {
        const dot = this.dots[index];
        if (!this.wrappedNames.has(index)) {
          this.wrappedNames.set(index, wrapText(context, this.licences[index].name, spacing - 8, 2));
        }
        this.wrappedNames.get(index).forEach((line, lineIndex) =>
          context.fillText(line, dot.x, dot.y + 40 + lineIndex * 17),
        );
      });
    }
    context.direction = 'ltr';
  }

  /** The followed dot gets a ring and, unless names already show, a name tag. */
  drawFollowedDot() {
    const { context } = this;
    const dot = this.dots[this.followedIndex];
    const radius = Math.max(5, dot.radius);

    context.globalAlpha = 1;
    context.beginPath();
    context.arc(dot.x, dot.y, radius + 3, 0, Math.PI * 2);
    context.lineWidth = 3;
    context.strokeStyle = '#1e3a5f';
    context.stroke();
    if (dot.radius < 10) {
      context.fillStyle = '#f59e0b';
      this.fillCircle(dot, radius);
    }
    if (!this.layout.openSet?.showsNames) this.drawNameTag(dot, this.licences[this.followedIndex].name);
  }

  drawNameTag(dot, name) {
    const { context } = this;
    const tagHeight = 26;
    context.font = `700 13px ${FONT}`;
    const tagWidth = Math.min(220, context.measureText(name).width + 20);
    const left = Math.max(4, Math.min(this.width - tagWidth - 4, dot.x - tagWidth / 2));
    const topAbove = dot.y - dot.radius - 38;
    const top = topAbove < 2 ? dot.y + dot.radius + 10 : topAbove;

    context.fillStyle = '#1e3a5f';
    context.beginPath();
    context.roundRect(left, top, tagWidth, tagHeight, tagHeight / 2);
    context.fill();
    context.fillStyle = '#fff';
    context.textAlign = 'center';
    fitText(context, name, left + tagWidth / 2, top + 17.5, tagWidth - 16);
  }

  fillCircle({ x, y }, radius) {
    this.context.beginPath();
    this.context.arc(x, y, radius, 0, Math.PI * 2);
    this.context.fill();
  }
}
