// Every fixed list the page groups licences by.
// Labels are always { en, ar }, so a component only needs label[language].

const label = (en, ar) => ({ en, ar });

/** What a place serves. The order here is also the order dots are sorted in. */
export const KINDS = [
  { id: 'restaurants', colour: '#0a8fae', label: label('Restaurants', 'مطاعم') },
  { id: 'snacks', colour: '#e58a00', label: label('Snack and sandwich shops', 'سناك وسندويش') },
  { id: 'nightlife', colour: '#7a64c0', label: label('Nightlife', 'ملاهٍ وحانات') },
  { id: 'cafes', colour: '#3f9f70', label: label('Cafés, tea and sweets', 'مقاهٍ وشاي وحلويات') },
  { id: 'juice', colour: '#d96565', label: label('Juice bars', 'عصير ومرطبات') },
  { id: 'guesthouses', colour: '#1e3a5f', label: label('Guesthouses', 'بيوت ضيافة') },
];

/** Star classes, best first. `id` is the number of stars; 0 means the licence has no star class. */
export const STAR_CLASSES = [
  { id: 5, label: label('Five stars', 'خمس نجوم') },
  { id: 4, label: label('Four stars', 'أربع نجوم') },
  { id: 3, label: label('Three stars', 'ثلاث نجوم') },
  { id: 2, label: label('Two stars', 'نجمتان') },
  { id: 1, label: label('One star', 'نجمة') },
  { id: 0, label: label('No star class', 'بلا نجوم') },
];

/** Who owns the building. */
export const LANDLORDS = [
  { id: 'investor', label: label('The investor owns it', 'المستثمر هو المالك') },
  { id: 'religious', label: label('Church and waqf property', 'أوقاف وأديرة وكنائس') },
  { id: 'private', label: label('Private owners', 'مالكون أفراد') },
  { id: 'company', label: label('Property companies', 'شركات') },
  { id: 'public', label: label('Public bodies', 'بلديات وجمعيات') },
  { id: 'notStated', label: label('Not stated', 'غير مذكور') },
];

/**
 * Governorates on the map. A licence belongs to the governorate its town is in.
 * `side` is the side of the map where the name is written.
 */
export const GOVERNORATES = [
  {
    id: 'beirut',
    colour: '#e58a00',
    side: 'left',
    label: label('Beirut', 'بيروت'),
    districts: ['Beirut'],
  },
  {
    id: 'mountLebanon',
    colour: '#0a8fae',
    side: 'left',
    label: label('Mount Lebanon', 'جبل لبنان'),
    districts: ['Metn', 'Keserwan', 'Jbeil', 'Baabda', 'Aley', 'Chouf'],
  },
  {
    id: 'north',
    colour: '#7a64c0',
    side: 'right',
    label: label('Tripoli and the North', 'طرابلس والشمال'),
    districts: ['Tripoli', 'Koura', 'Batroun', 'Zgharta', 'Bsharri', 'Minieh-Danniyeh', 'Akkar'],
  },
  {
    id: 'south',
    colour: '#3f9f70',
    side: 'left',
    label: label('Sidon and the South', 'صيدا والجنوب'),
    districts: ['Saida', 'Jezzine', 'Sour', 'Nabatieh', 'Marjayoun', 'Hasbaya', 'Bint Jbeil'],
  },
  {
    id: 'bekaa',
    colour: '#d96565',
    side: 'right',
    label: label('Bekaa', 'البقاع'),
    districts: ['Zahle', 'Baalbek', 'West Bekaa', 'Rashaya'],
  },
];

/**
 * Districts (قضاء), in the order they first appear in the document. Districts with the same
 * number of licences keep this order. `side` is the side of the map where the name is written.
 */
export const DISTRICTS = [
  { id: 'Metn', side: 'left', label: label('Metn', 'المتن') },
  { id: 'Jbeil', side: 'left', label: label('Jbeil', 'جبيل') },
  { id: 'Zahle', side: 'right', label: label('Zahle', 'زحلة') },
  { id: 'Aley', side: 'left', label: label('Aley', 'عاليه') },
  { id: 'Baabda', side: 'right', label: label('Baabda', 'بعبدا') },
  { id: 'Keserwan', side: 'left', label: label('Keserwan', 'كسروان') },
  { id: 'Batroun', side: 'left', label: label('Batroun', 'البترون') },
  { id: 'Koura', side: 'left', label: label('Koura', 'الكورة') },
  { id: 'West Bekaa', side: 'right', label: label('West Bekaa', 'البقاع الغربي') },
  { id: 'Chouf', side: 'left', label: label('Chouf', 'الشوف') },
  { id: 'Zgharta', side: 'right', label: label('Zgharta', 'زغرتا') },
  { id: 'Akkar', side: 'right', label: label('Akkar', 'عكار') },
  { id: 'Bsharri', side: 'right', label: label('Bsharri', 'بشري') },
  { id: 'Tripoli', side: 'left', label: label('Tripoli', 'طرابلس') },
  { id: 'Minieh-Danniyeh', side: 'right', label: label('Minieh-Danniyeh', 'المنية الضنية') },
  { id: 'Saida', side: 'left', label: label('Saida', 'صيدا') },
  { id: 'Baalbek', side: 'right', label: label('Baalbek', 'بعلبك') },
  { id: 'Jezzine', side: 'right', label: label('Jezzine', 'جزين') },
  { id: 'Marjayoun', side: 'right', label: label('Marjayoun', 'مرجعيون') },
  { id: 'Rashaya', side: 'right', label: label('Rashaya', 'راشيا') },
  { id: 'Hasbaya', side: 'right', label: label('Hasbaya', 'حاصبيا') },
  { id: 'Bint Jbeil', side: 'left', label: label('Bint Jbeil', 'بنت جبيل') },
  { id: 'Nabatieh', side: 'left', label: label('Nabatieh', 'النبطية') },
  { id: 'Sour', side: 'left', label: label('Sour', 'صور') },
  { id: 'Beirut', side: 'left', label: label('Beirut', 'بيروت') },
];

/**
 * The letter at the start of a licence number, such as the ج in ج/3754.
 * It does not always match the governorate of the town, so the two are kept apart.
 */
export const LICENCE_LETTERS = [
  { id: 'beirut', letter: 'ب', label: label('Beirut (ب)', 'بيروت (ب)') },
  { id: 'mountLebanon', letter: 'ج', label: label('Mount Lebanon (ج)', 'جبل لبنان (ج)') },
  { id: 'tripoli', letter: 'ط', label: label('Tripoli (ط)', 'طرابلس (ط)') },
  { id: 'south', letter: 'ص', label: label('Sidon and the South (ص)', 'صيدا والجنوب (ص)') },
  { id: 'none', letter: null, label: label('No letter', 'بلا حرف') },
];

/** Finds an entry of one of the lists above by its id. */
export const findById = (list, id) => list.find((entry) => entry.id === id);
