import { useLanguage } from '../i18n/LanguageContext.jsx';
import { isPlainClick, pathFor } from '../lib/route.js';

/**
 * The language switch and, on the home page, the banner with the headline and the card
 * that leads to the registry page.
 */
export function Header({ page, onGoTo }) {
  const { language, text, isArabic, toggleLanguage } = useLanguage();
  const link = text.registryLink;

  return (
    <>
      <div className="top-strip">
        <div className="container">
          <a
            className="language-switch"
            href={pathFor({ language: isArabic ? 'en' : 'ar', page })}
            hrefLang={isArabic ? 'en' : 'ar'}
            lang={isArabic ? 'en' : 'ar'}
            onClick={(event) => {
              if (isPlainClick(event)) {
                event.preventDefault();
                toggleLanguage();
              }
            }}
          >
            {text.languageSwitch}
          </a>
        </div>
      </div>

      {page === 'home' && (
        <header className="hero">
          <div className="container">
            <div className="hero-text">
              <h1>{text.pageTitle}</h1>
            </div>

            <div className="registry-card">
              <p className="registry-card-title">{link.title}</p>
              <div className="registry-card-row">
                <p>{link.note}</p>
                <a
                  className="pill"
                  href={pathFor({ language, page: 'registry' })}
                  onClick={(event) => {
                    if (isPlainClick(event)) {
                      event.preventDefault();
                      onGoTo('registry');
                    }
                  }}
                >
                  {link.open}
                </a>
              </div>
            </div>
          </div>
        </header>
      )}
    </>
  );
}
