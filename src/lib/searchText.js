/** Makes text comparable: lower case, one form for each Arabic letter, no vowel marks. */
export const normaliseText = (text) =>
  text
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u0652']/g, '');
