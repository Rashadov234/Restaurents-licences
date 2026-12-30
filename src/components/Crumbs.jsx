import { useLanguage } from '../i18n/LanguageContext.jsx';
import { isPlainClick, pathFor } from '../lib/route.js';

/** The top of a sub page: a Back button and the trail "Home › this page". */
export function Crumbs({ pageTitle, onBack }) {
  const { language, text } = useLanguage();
  const homePath = pathFor({ language, page: 'home' });
  const words = text.crumbs;

  const goBack = (event) => {
    if (!isPlainClick(event)) return; // let the browser open it in a new tab
    event.preventDefault();
    onBack();
  };

  return (
    <nav className="container crumbs" aria-label={words.label}>
      <a href={homePath} className="crumbs-back" onClick={goBack}>
        <span aria-hidden="true">{words.arrow}</span> {words.back}
      </a>
      <ol className="crumbs-trail">
        <li>
          <a href={homePath} onClick={goBack}>
            {words.home}
          </a>
        </li>
        <li aria-current="page">{pageTitle}</li>
      </ol>
    </nav>
  );
}
