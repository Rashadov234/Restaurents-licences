import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';

import { DotEngine } from '../engine/DotEngine.js';
import { useHasBeenSeen } from '../hooks/useHasBeenSeen.js';
import { useStageLayout } from '../hooks/useStageLayout.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { licences } from '../lib/licences.js';
import { isPhone, scrollBehaviour } from '../lib/viewport.js';
import { BarLabels } from './BarLabels.jsx';
import { FollowChip } from './FollowChip.jsx';
import { GroupButton } from './GroupButton.jsx';
import { KindLegend } from './KindLegend.jsx';
import { SetPanel } from './SetPanel.jsx';

// How close to a dot, in pixels, the pointer has to be.
const CLICK_REACH = { group: 18, licence: 26 };
const HOVER_REACH = { group: 9, licence: 6 };

/**
 * One chart made of licence dots. It has two states:
 *  - overview: the chart itself, drawn from `buildLayout`
 *  - open set: after a click, the chosen licences as large dots with a panel beside them
 *
 * The dots are drawn on a canvas by DotEngine. Names, numbers and buttons are HTML on top.
 *
 * Props
 *  id            section id, also the key of its words in i18n/en.json and ar.json
 *  buildLayout   a function from src/layouts
 *  colourBy      'kind' or 'governorate'
 *  hasLegend     shows the kinds under the chart; clicking one lights only that kind
 *  hasFooter     false hides the footer altogether
 *  listsTowns    lists the towns when the open set is one district
 *  isPaired      sits in a .chart-pair beside another section, so it brings no container of its own
 *  openSet       { label, members, origin } or null
 *  children      extra controls between the heading and the chart
 */
export function DotSection({
  ref,
  id,
  buildLayout,
  colourBy = 'kind',
  hasLegend = false,
  hasFooter = true,
  listsTowns = false,
  isPaired = false,
  openSet,
  onOpenSet,
  onCloseSet,
  onOpenCard,
  followedIndex,
  onUnfollow,
  children,
}) {
  const { text } = useLanguage();
  const words = text.sections[id];

  const stageRef = useRef(null);
  const areaRef = useRef(null);
  const canvasRef = useRef(null);
  const tooltipRef = useRef(null);
  const engineRef = useRef(null);

  const [litKind, setLitKind] = useState(null);
  const hasBeenSeen = useHasBeenSeen(areaRef);
  const isStarted = hasBeenSeen || openSet !== null;

  // ---- the engine

  useLayoutEffect(() => {
    const engine = new DotEngine(canvasRef.current, licences);
    engine.colourBy = colourBy;
    engineRef.current = engine;
    document.fonts?.ready.then(() => engine.redraw());
    return () => engine.destroy();
  }, [colourBy]);

  const layout = useStageLayout({ areaRef, engineRef, buildLayout, openSet, isStarted });

  useEffect(() => engineRef.current.setLitKind(litKind), [litKind]);
  useEffect(() => engineRef.current.setFollowed(followedIndex), [followedIndex]);
  useEffect(() => hideTooltip(), [layout]);

  // ---- scrolling

  const scrollToStage = () => {
    const { top } = stageRef.current.getBoundingClientRect();
    const isInView = top >= 0 && top <= window.innerHeight * 0.45;
    if (isInView) return;
    stageRef.current.scrollIntoView({ block: isPhone() ? 'start' : 'center', behavior: scrollBehaviour() });
  };

  useEffect(() => {
    if (!openSet) return;
    setLitKind(null);
    // Measured only on phones: reading a position makes the browser lay out the page now.
    const isAboveScreen = () => areaRef.current.getBoundingClientRect().top < 0;
    if (isPhone() && isAboveScreen()) scrollToStage();
  }, [openSet]);

  /** Where a dot is on the screen, so a card can grow out of it. */
  const dotPosition = (index) => {
    const { left, top } = canvasRef.current.getBoundingClientRect();
    const { x, y } = engineRef.current.dots[index];
    return { x: left + x, y: top + y };
  };

  useImperativeHandle(ref, () => ({ dotPosition, scrollToStage }));

  // ---- pointer

  const pointIn = (event) => {
    const { left, top } = canvasRef.current.getBoundingClientRect();
    return { x: event.clientX - left, y: event.clientY - top };
  };

  const groupOfDot = (index) => layout.groups.find((group) => group.members.includes(index));

  const openGroup = (group, event) => {
    const isKeyboardClick = event.detail === 0;
    onOpenSet({
      label: group.label,
      members: group.members,
      origin: isKeyboardClick ? undefined : pointIn(event),
    });
  };

  const handleAreaClick = (event) => {
    const index = engineRef.current.nearestDot(
      pointIn(event),
      openSet ? CLICK_REACH.licence : CLICK_REACH.group,
    );
    if (index < 0) return;
    if (openSet) {
      onOpenCard(index, dotPosition(index));
      return;
    }
    const group = groupOfDot(index);
    if (group) openGroup(group, event);
  };

  const hideTooltip = () => {
    tooltipRef.current.hidden = true;
  };

  const showTooltip = (name, { x, y }) => {
    const tooltip = tooltipRef.current;
    tooltip.hidden = false;
    tooltip.textContent = name;
    const { offsetWidth, offsetHeight } = tooltip;
    const furthestLeft = areaRef.current.clientWidth - offsetWidth - 4;
    tooltip.style.left = `${Math.max(4, Math.min(furthestLeft, x - offsetWidth / 2))}px`;
    tooltip.style.top = `${y > 60 ? y - offsetHeight - 14 : y + 20}px`;
  };

  const handlePointerMove = (event) => {
    const engine = engineRef.current;
    if (!layout || engine.isFlying || event.pointerType === 'touch') return;

    const point = pointIn(event);
    const index = engine.nearestDot(point, openSet ? HOVER_REACH.licence : HOVER_REACH.group);
    const isOnDot = index >= 0;

    // Pointing at a name or at one of its dots makes that whole group stand out.
    if (!openSet) {
      const groupId = event.target.closest('[data-group]')?.dataset.group;
      const group = groupId
        ? layout.groups.find((candidate) => candidate.id === groupId)
        : isOnDot && groupOfDot(index);
      engine.setHoveredGroup(group || null);
    }

    const isClickable = openSet !== null || layout.groups.length > 0;
    areaRef.current.style.cursor = isOnDot && isClickable ? 'pointer' : '';

    if (isOnDot && !layout.openSet?.showsNames) showTooltip(licences[index].name, point);
    else hideTooltip();
  };

  const handlePointerLeave = () => {
    hideTooltip();
    engineRef.current.setHoveredGroup(null);
  };

  // ---- legend

  const toggleLitKind = (kindId) => {
    setLitKind((current) => (current === kindId ? null : kindId));
    if (openSet) onCloseSet();
  };

  // ---- what to render

  const groups = layout?.groups ?? [];
  const groupsOnStage = isStarted ? groups.filter((group) => group.box) : [];
  const groupsBelowStage = groups.filter((group) => !group.box);
  const isFooterShown = hasFooter && (hasLegend || followedIndex !== null);

  const renderGroup = (group) => (
    <GroupButton key={group.id} group={group} litKind={litKind} onClick={(event) => openGroup(group, event)} />
  );

  return (
    <section className={`${isPaired ? '' : 'container '}dot-section dot-section--${id}`} id={id}>
      <h2 className="section-title">{words.title}</h2>
      <p className="section-subtitle">{words.subtitle}</p>
      {children}

      <div className="frame">
        <div className="stage" ref={stageRef}>
          <div
            ref={areaRef}
            className={`dot-area ${openSet ? 'dot-area--open-set' : ''}`}
            onClick={handleAreaClick}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            <canvas ref={canvasRef} aria-hidden="true" />
            {isStarted && layout?.rows && <BarLabels layout={layout} litKind={litKind} />}
            {groupsOnStage.map(renderGroup)}
            {isStarted &&
              layout?.gaps?.map(({ year, isVertical, ...box }) => (
                <div key={year} className={`missing-year ${isVertical ? 'missing-year--vertical' : ''}`} style={box}>
                  <span>{text.stage.noList}</span>
                </div>
              ))}
            <div className="tooltip" ref={tooltipRef} dir="auto" hidden />
          </div>

          {openSet && (
            <SetPanel
              openSet={openSet}
              backLabel={words.back}
              listsTowns={listsTowns}
              onBack={onCloseSet}
              onOpenSet={onOpenSet}
              onOpenLicence={(index) => onOpenCard(index, dotPosition(index))}
            />
          )}
        </div>

        {groupsBelowStage.length > 0 && <div className="group-list">{groupsBelowStage.map(renderGroup)}</div>}

        {isFooterShown && (
          <div className="section-footer">
            {hasLegend && <KindLegend litKind={litKind} onToggle={toggleLitKind} />}
            {followedIndex !== null && (
              <FollowChip name={licences[followedIndex].name} onUnfollow={onUnfollow} />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
