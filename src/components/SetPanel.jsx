import { useMemo } from 'react';

import { useLanguage } from '../i18n/LanguageContext.jsx';
import { countByKind, licences } from '../lib/licences.js';
import { normaliseText } from '../lib/searchText.js';
import { LicenceListItem } from './LicenceListItem.jsx';
import { YearSparkline } from './YearSparkline.jsx';

/** Groups licences by town, largest first. Different spellings of one name count as one town. */
function groupByTown(members) {
  const towns = new Map();
  members.forEach((index) => {
    const name = licences[index].town;
    const key = normaliseText(name);
    if (!towns.has(key)) towns.set(key, { name, members: [] });
    towns.get(key).members.push(index);
  });
  return [...towns.values()].sort((a, b) => b.members.length - a.members.length);
}

const isOneDistrict = (members) => new Set(members.map((index) => licences[index].district)).size === 1;

/** The panel beside an open set: how many, which kinds, which years, and every licence by name. */
export function SetPanel({ openSet, backLabel, listsTowns, onBack, onOpenSet, onOpenLicence }) {
  const { language, text } = useLanguage();
  const { label, members } = openSet;

  const kinds = useMemo(() => countByKind(members), [members]);
  const newestFirst = useMemo(
    () => members.map((index) => licences[index]).sort((a, b) => (a.issuedOn < b.issuedOn ? 1 : -1)),
    [members],
  );
  const towns = useMemo(
    () => (listsTowns && isOneDistrict(members) ? groupByTown(members) : []),
    [listsTowns, members],
  );

  return (
    // The key restarts the entrance animation for every new set.
    <div className="set-panel" key={`${label.en}-${members.length}`}>
      <button type="button" className="pill pill--ghost" onClick={onBack}>
        {backLabel}
      </button>
      <h2>
        <bdi>{label[language]}</bdi>
      </h2>
      <div className="set-count">
        {members.length} <small>{text.stage.ofTotal}</small>
      </div>

      <div className="kind-mix">
        {kinds.map(({ kind, count }) => (
          <i key={kind.id} style={{ flex: count, background: kind.colour }} />
        ))}
      </div>
      <div className="kind-counts">
        {kinds.map(({ kind, count }) => (
          <span key={kind.id}>
            <i style={{ background: kind.colour }} />
            {kind.label[language]} {count}
          </span>
        ))}
      </div>

      <YearSparkline members={members} />

      {towns.length > 1 && (
        <div className="town-list">
          {towns.map((town) => (
            <button
              key={town.name}
              type="button"
              onClick={() => onOpenSet({ label: { en: town.name, ar: town.name }, members: town.members })}
            >
              <bdi>{town.name}</bdi> <b>{town.members.length}</b>
            </button>
          ))}
        </div>
      )}

      <div className="set-licences">
        {newestFirst.map((licence) => (
          <LicenceListItem key={licence.index} licence={licence} onClick={() => onOpenLicence(licence.index)} />
        ))}
      </div>
    </div>
  );
}
