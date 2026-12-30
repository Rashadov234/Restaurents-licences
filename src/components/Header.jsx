import { useLanguage } from '../i18n/LanguageContext.jsx';
import { Finder } from './Finder.jsx';

export function Header({ isFinderOpen, onFinderToggle, onPickLicence, onSurprise }) {
  const { text, isArabic, toggleLanguage } = useLanguage();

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
