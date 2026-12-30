import { useLayoutEffect, useRef } from 'react';

import { KINDS, LICENCE_LETTERS, findById } from '../data/categories.js';
import { STAR_PATH } from '../data/shapes.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { formatLongDate } from '../lib/dates.js';
import { licences } from '../lib/licences.js';
import { prefersReducedMotion } from '../lib/viewport.js';

/** A reading note is written as "Arabic / English". */
const noteInLanguage = (note, language) => {
  if (!note.includes(' / ')) return note;
  const [arabic, english] = note.split(' / ');
  return language === 'ar' ? arabic : english;
};

/** The card grows out of `origin`, a point on the screen; the next card unrolls from the top. */
function animateCard(dialog, origin, isReplacement) {
  const { left, top, width, height } = dialog.getBoundingClientRect();
  const x = isReplacement ? width / 2 : (origin?.x ?? window.innerWidth / 2) - left;
  const y = isReplacement ? 0 : (origin?.y ?? window.innerHeight / 2) - top;
  const startRadius = isReplacement ? 0 : 8;
  const endRadius = Math.hypot(width, height) + Math.hypot(x, y);
  dialog.animate(
    [
      { clipPath: `circle(${startRadius}px at ${x}px ${y}px)` },
      { clipPath: `circle(${endRadius}px at ${x}px ${y}px)` },
    ],
    { duration: 620, easing: 'cubic-bezier(.3,.1,.2,1)' },
  );
}

/** The full record of one licence, in a dialog. */
export function LicenceCard({ index, origin, isFollowed, onClose, onToggleFollow }) {
  const { language, text } = useLanguage();
  const dialogRef = useRef(null);
  const licence = licences[index];
  const kind = findById(KINDS, licence.kind);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const isReplacement = dialog.open;
    if (!isReplacement) dialog.showModal();
    dialog.scrollTop = 0;
    if (!prefersReducedMotion()) animateCard(dialog, origin, isReplacement);
  }, [index, origin]);

  const rows = [
    ['issued', formatLongDate(licence.issuedOn, language)],
    ['starClass', licence.className],
    ['letter', findById(LICENCE_LETTERS, licence.letter).label[language]],
    ['town', licence.town],
    ['street', licence.street],
    ['investor', licence.investor],
    ['owner', licence.owner],
  ];

  return (
    <dialog
      ref={dialogRef}
      className="licence-dialog"
      aria-labelledby="licence-name"
      style={{ '--kind-colour': kind.colour }}
      onClose={onClose}
      onClick={(event) => {
        const isBackdrop = event.target === dialogRef.current;
        if (isBackdrop) onClose();
      }}
    >
      <div className="licence-card">
        <div className="licence-top">
          <span className="licence-number">
            {text.card.licence} <bdi>{licence.number}</bdi>
          </span>
          <button type="button" className="close-button" aria-label={text.card.close} onClick={onClose}>
            ×
          </button>
        </div>

        <h2 id="licence-name" dir="auto">
          {licence.name}
        </h2>
        <span className="kind-tag">{language === 'ar' ? licence.type : kind.label.en}</span>
        <span className="star-row">
          {Array.from({ length: licence.stars }, (_, i) => (
            <svg key={i} viewBox="0 0 100 100" aria-hidden="true">
              <path fill="#f59e0b" d={STAR_PATH} />
            </svg>
          ))}
        </span>

        <dl>
          {rows.map(([rowId, value]) => (
            <div key={rowId}>
              <dt>{text.card[rowId]}</dt>
              <dd>
                <bdi>{value || '—'}</bdi>
              </dd>
            </div>
          ))}
        </dl>

        {licence.readingNote && (
          <p className="reading-note" dir="auto">
            {text.card.hardToRead}
            {noteInLanguage(licence.readingNote, language)}
          </p>
        )}

        <div className="licence-actions">
          <button type="button" className="pill" onClick={onToggleFollow}>
            {isFollowed ? text.stage.stopFollowing : text.card.follow}
          </button>
        </div>
      </div>
    </dialog>
  );
}
