import { useLanguage } from '../i18n/LanguageContext.jsx';
import { countLit } from '../lib/countLit.js';

/**
 * The button of one group in a chart. With a `box` it lies over the chart, without one
 * it is part of the list under it. `variant` decides what is written on it.
 */
export function GroupButton({ group, litKind, onClick }) {
  const { language } = useLanguage();
  const { id, variant, box, labelTop, members } = group;
  const count = countLit(members, litKind);
  const isYear = variant === 'year' || variant === 'year-row';

  const style = { ...box };
  if (labelTop !== undefined) style.paddingTop = labelTop + 4;
  if (!isYear && count === 0) style.opacity = 0.4;

  const handleClick = (event) => {
    event.stopPropagation(); // the area behind the button listens for clicks on dots
    onClick(event);
  };

  return (
    <button
      type="button"
      data-group={id}
      className={`group-button group-button--${variant} ${box ? 'group-button--on-stage' : 'group-button--listed'}`}
      style={style}
      aria-label={isYear ? `${id}: ${members.length}` : undefined}
      onClick={handleClick}
    >
      {isYear && group.shortLabel}
      {variant === 'shape' && (
        <>
          <b>{count}</b>
          <span>{group.label[language]}</span>
        </>
      )}
      {variant === 'district' && (
        <>
          <span>{group.label[language]}</span>
          <b>{count}</b>
        </>
      )}
      {variant === 'governorate' && (
        <>
          <span>{group.label[language]}</span>
          <b style={{ color: group.colour }}>{count}</b>
          <span className="share-bar">
            <i style={{ width: `${group.shareOfLargest * 100}%`, background: group.colour }} />
          </span>
        </>
      )}
    </button>
  );
}
