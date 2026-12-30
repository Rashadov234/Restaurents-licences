import { useEffect, useMemo, useRef, useState } from 'react';

import { useLanguage } from '../i18n/LanguageContext.jsx';
import { licences } from '../lib/licences.js';
import { normaliseText } from '../lib/searchText.js';
import { LicenceListItem } from './LicenceListItem.jsx';

const MAX_RESULTS = 30;

/** Matches in the name come before matches in the town, company or number. */
function findLicences(query) {
  const nameMatches = licences.filter((licence) => normaliseText(licence.name).includes(query));
  const otherMatches = licences.filter(
    (licence) => !nameMatches.includes(licence) && licence.finderText.includes(query),
  );
  return [...nameMatches, ...otherMatches].slice(0, MAX_RESULTS);
}

/** "Find a place and follow its dot". */
export function Finder({ isOpen, onToggle, onPickLicence, onSurprise }) {
  const { text } = useLanguage();
  const [input, setInput] = useState('');
  const boxRef = useRef(null);

  const query = normaliseText(input.trim());
  const results = useMemo(() => (query ? findLicences(query) : []), [query]);

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!boxRef.current.contains(event.target)) onToggle(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [onToggle]);

  const pick = (index) => {
    setInput('');
    onToggle(false);
    onPickLicence(index);
  };

  return (
    <div className="finder" ref={boxRef}>
      <label htmlFor="finder-input">{text.finder.label}</label>
      <div className="finder-row">
        <input
          id="finder-input"
          type="search"
          autoComplete="off"
          placeholder={text.finder.placeholder}
          value={input}
          onChange={(event) => {
            setInput(event.target.value);
            onToggle(true);
          }}
          onFocus={() => onToggle(true)}
        />
        <button type="button" className="pill" onClick={onSurprise}>
          {text.finder.surprise}
        </button>
      </div>

      {isOpen && query && (
        <div className="finder-results">
          {results.map((licence) => (
            <LicenceListItem key={licence.index} licence={licence} onClick={() => pick(licence.index)} />
          ))}
          {results.length === 0 && <div className="empty-message">{text.finder.empty}</div>}
        </div>
      )}
    </div>
  );
}
