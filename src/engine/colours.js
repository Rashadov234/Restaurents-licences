import { GOVERNORATES, KINDS } from '../data/categories.js';

const kindColours = new Map(KINDS.map(({ id, colour }) => [id, colour]));
const governorateColours = new Map(GOVERNORATES.map(({ id, colour }) => [id, colour]));

/** The two ways a dot can be coloured. */
export const LICENCE_COLOURS = {
  kind: (licence) => kindColours.get(licence.kind),
  governorate: (licence) => governorateColours.get(licence.governorate),
};
