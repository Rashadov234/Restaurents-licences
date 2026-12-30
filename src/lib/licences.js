import records from '../data/licences.json';
import { DISTRICTS, GOVERNORATES, KINDS, LICENCE_LETTERS, findById } from '../data/categories.js';
import { formatShortDate } from './dates.js';
import { normaliseText } from './searchText.js';

const KIND_ORDER = new Map(KINDS.map((kind, position) => [kind.id, position]));

const governorateOf = (district) =>
  GOVERNORATES.find((governorate) => governorate.districts.includes(district)).id;

const letterOf = (licenceNumber) => {
  const [firstArabicLetter] = licenceNumber.match(/[ء-ي]/) ?? [];
  return (LICENCE_LETTERS.find((entry) => entry.letter === firstArabicLetter) ?? findById(LICENCE_LETTERS, 'none')).id;
};

/**
 * All licences, with the values the page works out from each record.
 * `index` is the licence's position in this list. It never changes, so the rest of
 * the code refers to a licence by its index.
 */
export const licences = records.map((record, index) => {
  const districtLabel = findById(DISTRICTS, record.district).label;
  return {
    ...record,
    index,
    year: Number(record.issuedOn.slice(0, 4)),
    governorate: governorateOf(record.district),
    letter: letterOf(record.number),
    // Text the "find a place" box looks in, after the name itself.
    finderText: normaliseText([record.town, record.investor, record.number, record.district].join(' ')),
    // Text the registry's search box looks in.
    registryText: normaliseText(
      [
        record.number,
        record.issuedOn,
        formatShortDate(record.issuedOn),
        record.name,
        record.type,
        record.className,
        record.investor,
        record.owner,
        record.town,
        record.street,
        districtLabel.en,
        districtLabel.ar,
      ].join(' '),
    ),
  };
});

/** Sorts licence indexes by kind, then by date, so equal colours sit together. */
export const sortByKindThenDate = (indexes) =>
  [...indexes].sort((a, b) => {
    const first = licences[a];
    const second = licences[b];
    return (
      KIND_ORDER.get(first.kind) - KIND_ORDER.get(second.kind) ||
      (first.issuedOn < second.issuedOn ? -1 : 1)
    );
  });

/** The indexes of all licences that pass a test, sorted by kind and date. */
export const indexesWhere = (test) =>
  sortByKindThenDate(licences.filter(test).map((licence) => licence.index));

/** How many of these licences there are of each kind: [{ kind, count }], without empty kinds. */
export const countByKind = (indexes) =>
  KINDS.map((kind) => ({
    kind,
    count: indexes.filter((index) => licences[index].kind === kind.id).length,
  })).filter((entry) => entry.count > 0);

/** A random licence index. */
export const randomIndex = () => Math.floor(Math.random() * licences.length);
