import { Fragment } from 'react';

import { useLanguage } from '../i18n/LanguageContext.jsx';
import { countLit } from '../lib/countLit.js';

/** The names, counts and scale of a bar graph. The bars themselves are on the canvas. */
export function BarLabels({ layout, litKind }) {
  const { language } = useLanguage();

  return (
    <>
      {layout.ticks.map(({ value, left, top }) => (
        <span key={value} className="bar-tick" style={{ left, top }}>
          {value}
        </span>
      ))}
      {layout.rows.map((row) => {
        const count = countLit(row.members, litKind);
        return (
          <Fragment key={row.id}>
            <div className="bar-name" style={row.nameBox}>
              <span>{row.label[language]}</span>
            </div>
            <div className="bar-count" style={{ ...row.countBox, opacity: count === 0 ? 0.4 : undefined }}>
              <span>{count}</span>
            </div>
          </Fragment>
        );
      })}
    </>
  );
}
