import { useLayoutEffect, useRef } from 'react';

import { KINDS, LANDLORDS, LICENCE_LETTERS, STAR_CLASSES, findById } from '../data/categories.js';
import { STAR_PATH } from '../data/shapes.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { formatLongDate } from '../lib/dates.js';
import { licences } from '../lib/licences.js';
import { prefersReducedMotion } from '../lib/viewport.js';

const sameLabel = (value) => ({ en: String(value), ar: String(value) });

/**
 * The rows with a "See all" button. Each names the licences that share this value and the
 * section they open in when the card was not opened from a section.
 */
const relatedSets = (licence) => ({
  issued: {
    homeSection: 'years',
    label: sameLabel(licence.year),
    isRelated: (other) => other.year === licence.year,
  },
  starClass: {
    homeSection: 'stars',
    label: findById(STAR_CLASSES, licence.stars).label,
    isRelated: (other) => other.stars === licence.stars,
  },
  letter: {
    homeSection: 'places',
    label: findById(LICENCE_LETTERS, licence.letter).label,
    isRelated: (other) => other.letter === licence.letter,
  },
  town: {
    homeSection: 'places',
    label: sameLabel(licence.town),
    isRelated: (other) => other.town === licence.town,
  },
  investor: {
    homeSection: 'landlords',
    label: sameLabel(licence.investor),
    isRelated: (other) => other.investorKey === licence.investorKey,
  },
  owner: {
    homeSection: 'landlords',
    label: findById(LANDLORDS, licence.landlord).label,
    isRelated: (other) => other.landlord === licence.landlord,
  },
});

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
export function LicenceCard({ index, origin, isFollowed, onClose, onToggleFollow, onShowAnother, onOpenSet }) {
  const { language, text } = useLanguage();
  const dialogRef = useRef(null);
  const licence = licences[index];
  const kind = findById(KINDS, licence.kind);
  const related = relatedSets(licence);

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
    ['scanPage', licence.scanPage],
  ];

  const renderSeeAll = (rowId) => {
    const set = related[rowId];
    if (!set) return null;
    const members = licences.filter(set.isRelated).map((other) => other.index);
    if (members.length < 2) return null;
    return (
      <button
        type="button"
        className="see-all"
        onClick={() => onOpenSet(set.homeSection, { label: set.label, members })}
      >
        {text.card.seeAll(members.length)}
      </button>
    );
  };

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
                {renderSeeAll(rowId)}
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
          <button type="button" className="pill pill--ghost" onClick={onShowAnother}>
            {text.card.another}
          </button>
        </div>
      </div>
    </dialog>
  );
}
