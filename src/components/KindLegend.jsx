import { KINDS } from '../data/categories.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';

/** The colour of each kind. Clicking one lights only that kind; clicking it again lights all. */
export function KindLegend({ litKind, onToggle }) {
  const { language } = useLanguage();

  return (
    <div className="kind-legend">
      {KINDS.map(({ id, colour, label }) => (
        <button key={id} type="button" aria-pressed={id === litKind} onClick={() => onToggle(id)}>
          <i style={{ background: colour }} />
          {label[language]}
        </button>
      ))}
    </div>
  );
}
