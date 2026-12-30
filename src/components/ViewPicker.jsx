import { useLanguage } from '../i18n/LanguageContext.jsx';

/** Chooses how the map is read: by governorate, or by district and town. */
export function ViewPicker({ view, onChange }) {
  const { text } = useLanguage();

  return (
    <div className="view-picker" role="group">
      {['governorate', 'district'].map((option) => (
        <button key={option} type="button" aria-pressed={option === view} onClick={() => onChange(option)}>
          {text.mapViews[option]}
        </button>
      ))}
    </div>
  );
}
