/** '2007-03-30' -> '30/03/2007' */
export const formatShortDate = (isoDate) => isoDate.split('-').reverse().join('/');

/** '2007-03-30' -> '30 March 2007', in the page's language and with Latin digits. */
export const formatLongDate = (isoDate, language) =>
  new Intl.DateTimeFormat(language === 'ar' ? 'ar-LB-u-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate}T00:00Z`));
