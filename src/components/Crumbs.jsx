import { useLanguage } from '../i18n/LanguageContext.jsx';

/** The top of a sub page: a Back button and the trail "Home › this page". */
export function Crumbs({ pageTitle, onBack }) {
  const { text } = useLanguage();
  const words = text.crumbs;

  const goBack = (event) => {
    // Let the browser open the link in a new tab when asked to.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onBack();
  };

  return (
    <nav className="container crumbs" aria-label={words.label}>
      <a href="#" className="crumbs-back" onClick={goBack}>
        <span aria-hidden="true">{words.arrow}</span> {words.back}
      </a>
      <ol className="crumbs-trail">
        <li>
          <a href="#" onClick={goBack}>
            {words.home}
          </a>
        </li>
        <li aria-current="page">{pageTitle}</li>
      </ol>
    </nav>
  );
}
