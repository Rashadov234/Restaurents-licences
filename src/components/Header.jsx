import { useLanguage } from '../i18n/LanguageContext.jsx';

/**
 * The language switch and, on the home page, the banner with the headline and the card
 * that leads to the registry page.
 */
export function Header({ page, onGoTo }) {
  const { text, isArabic, toggleLanguage } = useLanguage();
  const link = text.registryLink;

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
                  href="#registry"
                  onClick={(event) => {
                    event.preventDefault();
                    onGoTo('registry');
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
