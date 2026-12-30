import { useLanguage } from '../i18n/LanguageContext.jsx';
import { SECTION_ICONS } from './icons.jsx';

/** The row of icons that scroll to each section. */
export function JumpLinks({ sectionIds, onJump }) {
  const { text } = useLanguage();

  return (
    <div className="container">
      <nav className="jump-links">
        {sectionIds.map((id) => (
          <button key={id} type="button" onClick={() => onJump(id)}>
            {SECTION_ICONS[id]}
            {text.navigation[id]}
          </button>
        ))}
      </nav>
    </div>
  );
}
