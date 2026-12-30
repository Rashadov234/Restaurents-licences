import { KINDS, findById } from '../data/categories.js';

/** One licence in a list: colour of its kind, name, town and year. */
export function LicenceListItem({ licence, onClick }) {
  return (
    <button type="button" className="licence-item" onClick={onClick}>
      <i style={{ background: findById(KINDS, licence.kind).colour }} />
      <span dir="auto">{licence.name}</span>
      <small>
        {licence.town} · {licence.year}
      </small>
    </button>
  );
}
