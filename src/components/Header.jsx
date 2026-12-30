import { useLanguage } from '../i18n/LanguageContext.jsx';
import { Finder } from './Finder.jsx';
import { SECTION_ICONS } from './icons.jsx';

/**
 * The language switch, the headline, the card that leads to the registry page (or back
 * from it) and the "find a place" box.
 */
export function Header({ page, onGoTo, isFinderOpen, onFinderToggle, onPickLicence, onSurprise }) {
  const { text, isArabic, toggleLanguage } = useLanguage();
  const link = text.registryLink;
  const isRegistry = page === 'registry';

  return (
    <>
      <div className="top-strip">
        <div className="container">
          <button
            type="button"
            className="language-switch"
            lang={isArabic ? 'en' : 'ar'}
            onClick={toggleLanguage}
          >
            {text.languageSwitch}
          </button>
        </div>
      </div>

      <header className="hero">
        <div className="container">
          <div className="hero-text">
            <div className="hero-title-row">
              <h1>{text.pageTitle}</h1>
              <a
                className="registry-card"
                href={isRegistry ? '#' : '#registry'}
                onClick={(event) => {
                  event.preventDefault();
                  onGoTo(isRegistry ? 'home' : 'registry');
                }}
              >
                {SECTION_ICONS[isRegistry ? 'years' : 'registry']}
                <span>
                  <b>{isRegistry ? link.back : link.title}</b>
                  <small>{isRegistry ? link.backNote : link.note}</small>
                </span>
              </a>
            </div>
            <p>{text.pageIntro}</p>
          </div>
          <Finder
            isOpen={isFinderOpen}
            onToggle={onFinderToggle}
            onPickLicence={onPickLicence}
            onSurprise={onSurprise}
          />
        </div>
      </header>
    </>
  );
}
