/* بازار خیاو — داده‌های پایه: محدوده فعالیت و آگهی‌های نمونه
   فهرست مکان‌ها همان فهرست تأییدشده در docs/service-area-fa.md است. */
(function () {
  "use strict";

  var DISTRICTS = {
    central: ["مرکزی — دشت (مشگین مرکزی)", "مرکزی — مشگین شرقی"],
    qasabeh: ["قصابه — شعبان (مشگین جنوبی)", "قصابه — مشگین غربی"],
    arshaq: ["ارشق — ارشق شمالی", "ارشق — ارشق مرکزی"],
    east: ["مشگین شرقی — قره‌سو", "مشگین شرقی — لاهرود", "مشگین شرقی — نقدی"],
    moradlu: ["مرادلو — ارشق غربی (مشگین شمالی)", "مرادلو — صلوات", "مرادلو — یافت"]
  };

  var MESHGIN_PLACES = [
    "کوی فرهنگیان", "کوی ولایت", "کوی امام رضا", "کوی شهرداری", "کلانترآباد",
    "نوشین‌دره", "دره حسنعلی", "توری‌یولی", "چای‌پارا", "پشت ترمینال",
    "قره‌درویش", "انتهای سازمان", "اطراف پارک جنگلی"
  ];
  var MESHGIN_VILLAGES = [
    "پریخان", "موئیل", "کوجنق", "دستگیر", "عربلو", "ولی‌آباد", "نصیرآباد",
    "قره‌گل", "ساری‌خانلو", "علی‌محمدلو", "آق‌درق", "باریس", "بیجق",
    "دولت‌آباد", "حاجیلو", "جعفرآباد", "ساربانلر", "تک‌دام"
  ];
  var QASABEH_VILLAGES = [
    "احمدبیگلو", "اندزق", "حیق", "مجنده", "میرکندی", "سچلو", "سیدکندی",
    "زیرزمین", "ساتی علیا", "ساتی سفلی", "ساتی وسطی", "خانکندی", "شعبانلو",
    "ینگیجه", "علمدار", "آتشگاه جدید"
  ];
  var LAHRUD_VILLAGES = [
    "اونار", "ارجق", "لحاق", "نقدی علیا", "پیرازمیان", "کنگرلو", "داش‌کسن",
    "گل‌چشمه", "جلایر", "لنج‌آباد", "قره‌قایه", "شاطرگنبدی"
  ];
  var ARSHAQ_VILLAGES = [
    "رحیم‌بیگلوی سفلی", "هفت‌چشمه", "قوشه علیا", "قوشه سفلی", "شورگل",
    "علی‌کهریزی", "اینچه", "گون‌پاپاق علیا"
  ];

  /* شهر ← بخش/دهستان‌ها و گزینه‌های سریع محله یا روستا */
  var LOCATIONS = [
    { city: "مشگین‌شهر", districts: DISTRICTS.central, places: MESHGIN_PLACES.concat(MESHGIN_VILLAGES) },
    { city: "لاهرود", districts: DISTRICTS.east, places: LAHRUD_VILLAGES },
    { city: "رضی", districts: DISTRICTS.arshaq, places: ARSHAQ_VILLAGES },
    { city: "مرادلو", districts: DISTRICTS.moradlu, places: ARSHAQ_VILLAGES },
    { city: "فخرآباد", districts: DISTRICTS.east, places: LAHRUD_VILLAGES },
    { city: "قصابه", districts: DISTRICTS.qasabeh, places: QASABEH_VILLAGES },
    { city: "آلنی", districts: DISTRICTS.central, places: MESHGIN_VILLAGES }
  ];

  var COVER = "https://commons.wikimedia.org/wiki/Special:FilePath/Arshoq_Castle_and_Sabalan.jpg?width=1200";

  /* شش آگهی نمونه، فقط برای نمایش چیدمان؛ با آگهی واقعی جایگزین می‌شوند. */
  var SAMPLE_LISTINGS = [
    {
      id: "sample-1", sample: true, type: "sale", kind: "آپارتمان",
      title: "آپارتمان دوخوابه در کوی فرهنگیان",
      city: "مشگین‌شهر", district: "مرکزی — دشت (مشگین مرکزی)", place: "کوی فرهنگیان",
      area: 105, rooms: 2, buildYear: 1398,
      description: "نورگیر، دارای پارکینگ و انباری، نزدیک مراکز خرید و مدرسه. (آگهی نمونه)",
      media: [], createdAt: "2026-12-20T09:00:00"
    },
    {
      id: "sample-2", sample: true, type: "sale", kind: "خانه ویلایی",
      title: "خانه حیاط‌دار در موئیل با چشم‌انداز ساوالان",
      city: "مشگین‌شهر", district: "مرکزی — دشت (مشگین مرکزی)", place: "موئیل",
      area: 220, rooms: 3, buildYear: 1395,
      description: "حیاط بزرگ و باغچه، مناسب سکونت دائم یا خانه دوم. (آگهی نمونه)",
      media: [{ type: "image", src: COVER }], createdAt: "2026-12-21T09:00:00"
    },
    {
      id: "sample-3", sample: true, type: "mortgage-rent", kind: "آپارتمان",
      title: "واحد تک‌خوابه برای رهن و اجاره در کوی ولایت",
      city: "مشگین‌شهر", district: "مرکزی — دشت (مشگین مرکزی)", place: "کوی ولایت",
      area: 68, rooms: 1, buildYear: 1400,
      description: "تمیز و آماده تحویل، طبقه دوم، دارای آسانسور. (آگهی نمونه)",
      media: [], createdAt: "2026-12-22T09:00:00"
    },
    {
      id: "sample-4", sample: true, type: "sale", kind: "زمین",
      title: "زمین مسکونی در لاهرود",
      city: "لاهرود", district: "مشگین شرقی — لاهرود", place: "اونار",
      area: 300, rooms: 0, buildYear: null,
      description: "دسترسی مناسب به جاده اصلی، سند آماده انتقال. (آگهی نمونه)",
      media: [], createdAt: "2026-12-23T09:00:00"
    },
    {
      id: "sample-5", sample: true, type: "rent", kind: "مغازه و تجاری",
      title: "مغازه در مرکز قصابه",
      city: "قصابه", district: "قصابه — شعبان (مشگین جنوبی)", place: "احمدبیگلو",
      area: 45, rooms: 0, buildYear: 1390,
      description: "بر خیابان اصلی، مناسب کسب‌وکار محلی. (آگهی نمونه)",
      media: [], createdAt: "2026-12-24T09:00:00"
    },
    {
      id: "sample-6", sample: true, type: "sale", kind: "باغ",
      title: "باغ میوه در رضی",
      city: "رضی", district: "ارشق — ارشق مرکزی", place: "هفت‌چشمه",
      area: 1500, rooms: 0, buildYear: null,
      description: "دارای آب و درختان بارده، چشم‌انداز کوهستان. (آگهی نمونه)",
      media: [{ type: "image", src: COVER }], createdAt: "2026-12-25T09:00:00"
    }
  ];

  var TYPE_LABELS = {
    "sale": "فروش",
    "mortgage": "رهن",
    "rent": "اجاره",
    "mortgage-rent": "رهن و اجاره"
  };

  window.BKData = {
    locations: LOCATIONS,
    sampleListings: SAMPLE_LISTINGS,
    typeLabels: TYPE_LABELS,
    aranPhoneDisplay: "۰۹۱۴۴۵۷۳۹۲۸",
    aranPhoneHref: "tel:+989144573928"
  };
})();
