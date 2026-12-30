import { useLanguage } from '../i18n/LanguageContext.jsx';
import { SECTION_ICONS } from './icons.jsx';

/**
 * The row of links under the banner. Each has a name with the teal bar and a round icon,
 * and scrolls to its section.
 *
 * @param links [{ id, target }]: `id` names the words and the icon, `target` the section
 */
export function JumpLinks({ links, onJump }) {
  const { text } = useLanguage();

  return (
    <div className="container">
      <nav className="jump-links">
        {links.map(({ id, target }) => (
          <button key={id} type="button" onClick={() => onJump(target)}>
            <span className="jump-link-name">{text.navigation[id]}</span>
            {SECTION_ICONS[id]}
          </button>
        ))}
      </nav>
    </div>
  );
}
