import { useLanguage } from '../i18n/LanguageContext.jsx';

/** The language switch, the headline and the card that leads to the registry page (or back from it). */
export function Header({ page, onGoTo }) {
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
            <h1>{text.pageTitle}</h1>
            <p>{text.pageIntro}</p>
          </div>

          <div className="registry-card">
            <p className="registry-card-title">{isRegistry ? link.back : link.title}</p>
            <div className="registry-card-row">
              <p>{isRegistry ? link.backNote : link.note}</p>
              <a
                className="pill"
                href={isRegistry ? '#' : '#registry'}
                onClick={(event) => {
                  event.preventDefault();
                  onGoTo(isRegistry ? 'home' : 'registry');
                }}
              >
                {isRegistry ? link.backButton : link.open}
              </a>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
