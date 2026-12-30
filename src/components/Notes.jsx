import { useLanguage } from '../i18n/LanguageContext.jsx';

/** "How to read these dots": where the data comes from and how it was grouped. */
export function Notes() {
  const { text } = useLanguage();

  return (
    <section className="container notes">
      <h2 className="block-title">{text.notes.title}</h2>
      <div className="note-cards">
        {text.notes.items.map((note) => (
          <div key={note.title}>
            <h3>{note.title}</h3>
            <p>{note.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
