import { useLanguage } from '../i18n/LanguageContext.jsx';
import { licences } from '../lib/licences.js';

const FIRST_YEAR = 2000;
const LAST_YEAR = 2025;

/** Small bars of licences per year. Shown only when the licences span more than one year. */
export function YearSparkline({ members }) {
  const { text } = useLanguage();

  const counts = new Array(LAST_YEAR - FIRST_YEAR + 1).fill(0);
  members.forEach((index) => {
    counts[licences[index].year - FIRST_YEAR] += 1;
  });
  if (counts.filter((count) => count > 0).length < 2) return null;

  const highest = Math.max(...counts);
  const hasSinglePeak = counts.filter((count) => count === highest).length === 1;
  const peakYear = FIRST_YEAR + counts.indexOf(highest);

  return (
    <>
      <div className="sparkline" role="img" aria-label={text.stage.licencesByYear}>
        {counts.map((count, i) => (
          <i
            key={FIRST_YEAR + i}
            title={`${FIRST_YEAR + i}: ${count}`}
            className={count === highest ? 'is-peak' : undefined}
            style={{ height: `${(count / highest) * 100}%` }}
          />
        ))}
      </div>
      <div className="sparkline-scale">
        <span>{FIRST_YEAR}</span>
        <span dir="auto">{hasSinglePeak && text.stage.peak(peakYear, highest)}</span>
        <span>{LAST_YEAR}</span>
      </div>
    </>
  );
}
