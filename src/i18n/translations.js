// All the words on the page, in English and Arabic. Both languages have the same keys.
// The names of kinds, stars, landlords and places are in src/data/categories.js.

const en = {
  languageSwitch: 'العربية',
  pageTitle: "Lebanon's tourism licences nearly stopped after 2019",
  pageIntro:
    "The ministry's list shows nine licences from 2021 to 2025, against 60 in 2007 alone. Every dot on this page is one licence.",

  finder: {
    label: 'Find a place and follow its dot',
    placeholder: 'Name, town or company',
    surprise: 'Surprise me',
    empty: 'No licence matches. Try a town or fewer letters.',
  },

  registryLink: {
    title: 'The full registry',
    note: 'All 663 licences. Search, filter and sort.',
    back: 'Back to the charts',
    backNote: 'Dots, map and bars',
  },

  navigation: {
    years: 'Years',
    kinds: 'Kinds',
    places: 'Places',
    stars: 'Stars',
    landlords: 'Landlords',
    registry: 'Registry',
  },

  sections: {
    years: {
      title: 'From 60 licences in 2007 to a single one in 2025',
      subtitle:
        'The source has no list for 2020 or 2024. Click a year to pour its licences out, or a kind below the chart to see only that kind.',
      back: 'Back to all years',
    },
    kinds: {
      title: 'Two in every three licences are for restaurants',
      subtitle:
        'Each bar is built from the licences themselves, one dot each, so the longer the bar, the more licences of that kind.',
      back: 'Back to all kinds',
    },
    places: {
      title: 'Mount Lebanon has more licences than all the other governorates combined',
      subtitle:
        'Each dot is one licence, coloured by governorate. Choose how to read the map, then click a name to see its licences. Crowded dots push each other aside, so positions are approximate.',
      back: 'Back to the map',
    },
    stars: {
      title: 'Only three places on the list carry five stars',
      subtitle:
        'Nearly half of all licences are two-star. Each bar is built from the licences themselves, one dot each, coloured by kind. Click a kind below to see only that kind.',
      back: 'Back to all stars',
    },
    landlords: {
      title: 'One licence in seven stands on church or waqf property',
      subtitle:
        'The owner column names monasteries, parishes, religious schools and Islamic endowments. Click a kind below to see only that kind.',
      back: 'Back to all landlords',
    },
  },

  mapViews: {
    governorate: 'By governorate',
    district: 'By district and town',
  },

  stage: {
    noList: 'no list',
    ofTotal: 'of 663',
    licencesByYear: 'Licences by year',
    peak: (year, count) => `Peak ${year}: ${count}`,
    following: 'Following: ',
    stopFollowing: 'Stop following',
  },

  card: {
    licence: 'Licence',
    close: 'Close',
    issued: 'Issued',
    starClass: 'Class',
    letter: 'Licence letter',
    town: 'Town',
    street: 'Street',
    investor: 'Investor',
    owner: 'Property owner',
    scanPage: 'Scan page',
    seeAll: (count) => `See all ${count}`,
    hardToRead: 'Hard to read in the scan: ',
    follow: 'Follow this dot',
    another: 'Another at random',
  },

  registry: {
    title: 'The full registry',
    intro:
      'Every licence in the document, with every column as written. Search, filter or sort, then open a row for its card or send the result up to the dots.',
    filters: {
      query: 'Search all columns',
      kind: 'Kind',
      year: 'Year',
      stars: 'Stars',
      letter: 'Licence letter',
      district: 'District',
      landlord: 'Property owner',
      any: 'All',
    },
    sortBy: 'Sort by',
    count: (count) => (count === 1 ? 'licence' : 'licences'),
    clear: 'Clear filters',
    copy: 'Copy as table',
    copied: 'Copied',
    copyBlocked: 'Copy was blocked',
    showAsDots: 'Show as dots',
    empty: 'No licence matches these filters. Clear one to see more.',
    hardToRead: 'Hard to read',
    rows: (first, last, total) => `${first}–${last} of ${total}`,
    previousPage: 'Previous page',
    nextPage: 'Next page',
    columns: {
      number: 'Number',
      issuedOn: 'Issued',
      name: 'Establishment',
      type: 'Type',
      className: 'Class',
      investor: 'Investor',
      owner: 'Property owner',
      town: 'Town',
      street: 'Street',
      scanPage: 'Scan page',
      readingNote: 'Reading note',
    },
  },

  notes: {
    title: 'How to read these dots',
    items: [
      {
        title: 'Source',
        body: "The Ministry of Tourism's reply, 33 scanned pages transcribed into a spreadsheet. It has no list for 2020 or 2024, so those years are unknown, not zero.",
      },
      {
        title: 'Names and types',
        body: 'Names stay as written in Arabic. A place counts under the first type word in its name, so a “nightclub and restaurant” is nightlife. Eleven records are hard to read in the scan and say so on their card.',
      },
      {
        title: 'Our groupings',
        body: 'The map goes by town. The letter in a licence number (ب Beirut, ج Mount Lebanon, ط Tripoli, ص Sidon and the South) can differ: 134 of the 516 licences numbered ج are in towns outside Mount Lebanon. Districts and landlord types are our reading of the town and owner columns. Zebdine and Kfour are placed in Nabatieh, and مراح العباس is read as مراح الحباس in Jezzine, after checking public listings.',
      },
    ],
  },
};

const ar = {
  languageSwitch: 'English',
  pageTitle: 'رخص السياحة في لبنان شبه توقفت بعد 2019',
  pageIntro:
    'تُظهر لائحة الوزارة تسع رخص بين 2021 و2025، مقابل 60 رخصة في 2007 وحدها. كل نقطة في هذه الصفحة هي رخصة واحدة.',

  finder: {
    label: 'ابحث عن مكان وتتبّع نقطته',
    placeholder: 'الاسم أو البلدة أو الشركة',
    surprise: 'فاجئني',
    empty: 'لا نتائج. جرّب اسم بلدة أو أحرفاً أقل.',
  },

  registryLink: {
    title: 'السجل الكامل',
    note: 'كل الرخص الـ663. ابحث وصفِّ ورتّب.',
    back: 'العودة إلى الرسوم',
    backNote: 'النقاط والخريطة والأعمدة',
  },

  navigation: {
    years: 'السنوات',
    kinds: 'الأنواع',
    places: 'الأماكن',
    stars: 'النجوم',
    landlords: 'المالكون',
    registry: 'السجل',
  },

  sections: {
    years: {
      title: 'من 60 رخصة في 2007 إلى رخصة واحدة في 2025',
      subtitle:
        'لا يتضمن المستند لائحة لعامي 2020 و2024. اضغط على سنة لعرض رخصها، أو على نوع تحت الرسم لعرضه وحده.',
      back: 'العودة إلى كل السنوات',
    },
    kinds: {
      title: 'رخصتان من كل ثلاث هما لمطاعم',
      subtitle:
        'كل شريط مؤلف من الرخص نفسها، نقطة لكل رخصة، فكلما طال الشريط زاد عدد رخص هذا النوع.',
      back: 'العودة إلى كل الأنواع',
    },
    places: {
      title: 'في جبل لبنان رخص أكثر من كل المحافظات الأخرى مجتمعة',
      subtitle:
        'كل نقطة هي رخصة واحدة، ولونها بحسب المحافظة. اختر طريقة قراءة الخريطة ثم اضغط على اسم لعرض رخصه. تتدافع النقاط حيث تزدحم البلدة، لذلك المواقع تقريبية.',
      back: 'العودة إلى الخريطة',
    },
    stars: {
      title: 'ثلاثة أماكن فقط في اللائحة تحمل خمس نجوم',
      subtitle:
        'نصف الرخص تقريباً من فئة نجمتين. كل شريط مؤلف من الرخص نفسها، نقطة لكل رخصة، ولونها بحسب النوع. اضغط على نوع في الأسفل لعرضه وحده.',
      back: 'العودة إلى كل النجوم',
    },
    landlords: {
      title: 'رخصة من كل سبع تقوم على عقار تابع لوقف أو كنيسة أو دير',
      subtitle:
        'يذكر عمود المالك أديرة ورعايا ومدارس دينية وأوقافاً إسلامية. اضغط على نوع في الأسفل لعرضه وحده.',
      back: 'العودة إلى كل المالكين',
    },
  },

  mapViews: {
    governorate: 'حسب المحافظة',
    district: 'حسب القضاء والبلدة',
  },

  stage: {
    noList: 'لا لائحة',
    ofTotal: 'من 663',
    licencesByYear: 'الرخص حسب السنة',
    peak: (year, count) => `الذروة ${year}: ${count}`,
    following: 'قيد التتبّع: ',
    stopFollowing: 'أوقف التتبّع',
  },

  card: {
    licence: 'رخصة',
    close: 'إغلاق',
    issued: 'التاريخ',
    starClass: 'التصنيف',
    letter: 'حرف الرخصة',
    town: 'البلدة',
    street: 'الشارع',
    investor: 'المستثمر',
    owner: 'مالك العقار',
    scanPage: 'صفحة المستند',
    seeAll: (count) => `عرض الكل (${count})`,
    hardToRead: 'صعب القراءة في المستند: ',
    follow: 'تتبّع هذه النقطة',
    another: 'رخصة عشوائية أخرى',
  },

  registry: {
    title: 'السجل الكامل',
    intro:
      'كل الرخص الواردة في المستند، بكل أعمدتها كما كُتبت. ابحث أو صفِّ أو رتّب، ثم افتح بطاقة أي سطر أو اعرض النتيجة نقاطاً.',
    filters: {
      query: 'ابحث في كل الأعمدة',
      kind: 'النوع',
      year: 'السنة',
      stars: 'النجوم',
      letter: 'حرف الرخصة',
      district: 'القضاء',
      landlord: 'مالك العقار',
      any: 'الكل',
    },
    sortBy: 'الترتيب',
    count: () => 'رخصة',
    clear: 'مسح التصفية',
    copy: 'نسخ كجدول',
    copied: 'تم النسخ',
    copyBlocked: 'تعذّر النسخ',
    showAsDots: 'اعرضها نقاطاً',
    empty: 'لا رخص تطابق هذه التصفية. امسح أحد الخيارات.',
    hardToRead: 'صعب القراءة',
    rows: (first, last, total) => `${first}–${last} من ${total}`,
    previousPage: 'الصفحة السابقة',
    nextPage: 'الصفحة التالية',
    columns: {
      number: 'رقم الاجازة',
      issuedOn: 'التاريخ',
      name: 'اسم المؤسسة',
      type: 'النوع',
      className: 'التصنيف',
      investor: 'المستثمر',
      owner: 'مالك العقار',
      town: 'المدينة',
      street: 'الشارع',
      scanPage: 'صفحة PDF',
      readingNote: 'ملاحظة قراءة',
    },
  },

  notes: {
    title: 'كيف تُقرأ هذه النقاط',
    items: [
      {
        title: 'المصدر',
        body: 'ردّ وزارة السياحة: 33 صفحة ممسوحة ضوئياً نُقلت إلى جدول. لا لائحة فيه لعامي 2020 و2024، فهما غير معروفين وليسا صفراً.',
      },
      {
        title: 'الأسماء والأنواع',
        body: 'الأسماء كما وردت. يُحتسب المكان بحسب أول كلمة نوع في اسمه. أحد عشر سجلاً صعب القراءة، وهذا مذكور في بطاقته.',
      },
      {
        title: 'تصنيفاتنا',
        body: 'الخريطة تتبع البلدة. وقد يختلف عنها الحرف في رقم الرخصة (ب بيروت، ج جبل لبنان، ط طرابلس، ص صيدا والجنوب): 134 من أصل 516 رخصة تحمل ج تقع في بلدات خارج جبل لبنان. الأقضية وأنواع المالكين هي قراءتنا لعمودي البلدة والمالك. وضعنا زبدين والكفور في النبطية، وقرأنا مراح العباس على أنها مراح الحباس في جزين، بعد مراجعة مصادر منشورة.',
      },
    ],
  },
};

export const translations = { en, ar };
