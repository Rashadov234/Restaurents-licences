import { licences } from './licences.js';

/** How many of these licences are lit: all of them, or only those of the chosen kind. */
export const countLit = (members, litKind) =>
  litKind === null ? members.length : members.filter((index) => licences[index].kind === litKind).length;
