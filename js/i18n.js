/**
 * i18n.js — complete Persian (fa, default, RTL) / English (en, LTR) dictionaries.
 *
 * Every visible string on the site has a key here; scripts/validate.mjs
 * fails if a key used in HTML is missing from either language.
 */

export const LANGS = ['fa', 'en'];

const fa = {
  'meta.title': 'Kazemiom | متحدیم برای ایرانی آزاد',
  'meta.desc':
    'کازمیوم سازمانی مستقل در حمایت از حقوق بشر، آزادی دیجیتال و دسترسی مردم ایران به اطلاعات بدون محدودیت است.',

  'a11y.skip': 'پرش به محتوای اصلی',
  'a11y.lang': 'انتخاب زبان',
  'a11y.menu': 'باز و بسته کردن منو',

  'nav.mission': 'مأموریت ما',
  'nav.rights': 'حقوق بشر',
  'nav.projects': 'پروژه‌ها',
  'nav.support': 'حمایت از ما',
  'nav.contact': 'تماس با ما',
  'nav.supportCta': 'حمایت کنید',

  'hero.eyebrow': 'سازمانی مستقل · کانادا',
  'hero.slogan': 'متحدیم برای ایرانی آزاد',
  'hero.sub': 'برای آزادی، کرامت انسانی و آینده‌ای که در آن صدای هیچ ایرانی خاموش نشود.',
  'hero.cta1': 'مأموریت ما را بشناسید',
  'hero.cta2': 'از ما حمایت کنید',
  'hero.flagAlt': 'پرچم تاریخی شیر و خورشید ایران',

  'mission.label': 'مأموریت ما',
  'mission.title': 'سازمانی مستقل در خدمت آزادی ایرانیان',
  'mission.p1':
    'کازمیوم یک سازمان مستقل است که از حقوق بشر، آزادی دیجیتال و حق مردم ایران در دسترسی به اطلاعات بدون محدودیت حمایت می‌کند. ما باور داریم دسترسی آزاد به اینترنت و آزادی بیان، جدایی‌ناپذیر از کرامت انسانی است.',
  'mission.p2':
    'مأموریت ما حمایت از آزادی، کرامت انسانی و آینده‌ای است که در آن صدای هیچ ایرانی خاموش نشود. نشان شیر و خورشید برای ما نماد هویت ملی و جستجوی پیوسته ایرانیان برای آزادی است.',
  'mission.pillar1Title': 'حقوق بشر',
  'mission.pillar1Text': 'پوشش و مستندسازی موضوعات حقوق بشری با نگاهی مستقل و مسئول.',
  'mission.pillar2Title': 'آزادی دیجیتال',
  'mission.pillar2Text': 'تلاش برای دسترسی پایدار مردم ایران به اینترنت آزاد و بی‌محدودیت.',
  'mission.pillar3Title': 'ایران آزاد',
  'mission.pillar3Text': 'حمایت از حق تعیین سرنوشت و آینده‌ای که مردم ایران خود بر می‌گزینند.',

  'rights.label': 'حقوق بشر',
  'rights.title': 'روایت‌هایی که نباید فراموش شوند',
  'rights.intro':
    'در این بخش موضوعاتی را که بر زندگی روزمره مردم ایران اثر می‌گذارند، با نگاهی تحلیلی و مستقل مرور می‌کنیم. هر مطلب به‌زودی با تاریخ انتشار، منابع معتبر و نام نویسنده تکمیل خواهد شد.',
  'stories.note':
    'یادداشت سردبیری: این مطالب موضوعی و توضیحی‌اند، نه گزارش‌های خبری تأییدشده؛ ادعاهای خاص تنها پس از استناد به منابع معتبر منتشر می‌شوند.',
  'stories.pending': 'به‌زودی',
  'stories.readMore': 'ادامه مطلب',

  'story.1.cat': 'حقوق بشر',
  'story.1.title': 'سرکوب مردم ایران و نقض حقوق بنیادین',
  'story.1.desc': 'گزارش‌ها و مستنداتی درباره نقض حقوق بشر، محدودیت علیه اعتراض مسالمت‌آمیز و برخورد با شهروندان ایرانی.',
  'story.1.alt': 'مردمی که در خیابانی در نور غروب در کنار یکدیگر گام برمی‌دارند',
  'story.2.cat': 'آزادی اینترنت',
  'story.2.title': 'قطع اینترنت؛ خاموش کردن صدای یک ملت',
  'story.2.desc': 'چگونه قطعی اینترنت، سانسور و محدودیت‌های دیجیتال بر ارتباطات، دسترسی به اطلاعات، آزادی بیان و زندگی روزمره در ایران اثر می‌گذارد.',
  'story.2.alt': 'نور آبی صفحه گوشی در تاریکی، چهره‌ای که تنها با نور صفحه روشن شده است',
  'story.3.cat': 'اقتصاد',
  'story.3.title': 'بحران اقتصادی و فشار بر زندگی مردم ایران',
  'story.3.desc': 'اثر بی‌ثباتی اقتصادی، تورم، افزایش هزینه‌های زندگی و تنگنای معیشتی بر خانواده‌های ایرانی.',
  'story.3.alt': 'راهروی سرپوشیده و خالی یک بازار قدیمی با نوری ملایم',
  'story.4.cat': 'میراث فرهنگی',
  'story.4.title': 'میراث ایران؛ حفاظت از تاریخ و هویت یک ملت',
  'story.4.desc': 'اهمیت حفاظت از بناهای تاریخی از جمله تخت جمشید و پاسداری از میراث فرهنگی شگفت‌انگیز ایران.',
  'story.4.alt': 'ستون‌های سنگی تخت جمشید در نور طلایی غروب',
  'story.5.cat': 'دموکراسی',
  'story.5.title': 'آینده‌ای آزاد؛ حق انتخاب برای مردم ایران',
  'story.5.desc': 'اهمیت کرامت انسانی، آزادی‌های فردی، اصول دموکراتیک و حق مردم در تعیین سرنوشت خود.',
  'story.5.alt': 'سیلوئت تک‌فردی بر فراز تپه در برابر آسمان طلوع آفتاب',

  'projects.label': 'پروژه‌ها',

  'hardvpn.title': 'دسترسی آزاد به اینترنت، بدون مرز',
  'hardvpn.desc':
    'HardVPN یکی از پروژه‌های اصلی Kazemiom است؛ سرویسی با هدف کمک به مردم ایران برای دسترسی به اینترنت آزاد و ارتباط بدون محدودیت. این پروژه با تمرکز بر دسترسی آسان و تجربه کاربری ساده توسعه یافته است.',
  'hardvpn.visit': 'مشاهده وب‌سایت HardVPN',
  'hardvpn.storeGet': 'دریافت از',
  'hardvpn.storePending': 'لینک‌های اپلیکیشن به‌زودی پس از تأیید لیست‌های رسمی فعال می‌شوند.',
  'hardvpn.statement': 'میلیون‌ها ایرانی هم‌اکنون از طریق HardVPN به اینترنت متصل می‌شوند.',
  'hardvpn.statUsers': 'کاربران فعال',
  'hardvpn.statUptime': 'آپ‌تایم شبکه',
  'hardvpn.statBandwidth': 'ترافیک ماهانه',
  'hardvpn.statsNote': 'آمار رسمی و تأییدشده به‌زودی در این بخش منتشر می‌شود.',
  'hardvpn.uiConnected': 'متصل',
  'hardvpn.uiTunnel': 'تونل امن برقرار است',
  'hardvpn.uiAuto': 'اتوماتیک',

  'support.label': 'حمایت از ما',
  'support.title': 'با حمایت شما، ارتباط ادامه پیدا می‌کند',
  'support.text':
    'حمایت مالی شما به تأمین هزینه‌های زیرساخت، نگهداری سرورها و توسعه دسترسی رایگان مردم ایران به اینترنت آزاد کمک می‌کند. با همراهی شما می‌توانیم این مسیر را ادامه دهیم.',
  'support.paypalDesc': 'کمک مالی امن و سریع از طریق PayPal، مستقیماً به پشتیبانی زیرساخت‌های پروژه.',
  'support.paypalBtn': 'حمایت از طریق PayPal',
  'support.cryptoTitle': 'ارز دیجیتال',
  'support.cryptoDesc': 'کمک با بیت‌کوین، اتریوم یا تتر (USDT). آدرس کیف‌پول‌ها پس از تأیید رسمی در همین بخش منتشر می‌شوند.',
  'support.addrPending': 'آدرس به‌زودی',
  'support.copy': 'کپی آدرس',
  'support.copied': 'کپی شد',
  'support.transparency':
    'شفافیت: تمامی کمک‌ها صرف زیرساخت، نگهداری سرورها و توسعه دسترسی رایگان مردم ایران به اینترنت آزاد می‌شود.',

  'contact.label': 'تماس با ما',
  'contact.title': 'با ما در ارتباط باشید',
  'contact.text': 'برای همکاری، درخواست‌های رسانه‌ای یا پرسش‌های عمومی، خوشحالیم از شما بشنویم.',
  'contact.emailLabel': 'رایانامه',
  'contact.emailPending': 'ایمیل رسمی به‌زودی',
  'contact.locationLabel': 'موقعیت',
  'contact.location': 'کانادا',
  'contact.registrationLabel': 'ثبت سازمان',
  'contact.registrationPending': 'اطلاعات ثبت به‌زودی',

  'footer.desc': 'ابتکاری مستقل در حمایت از حقوق بشر، آزادی دیجیتال و دسترسی به اطلاعات.',
  'footer.navTitle': 'پیوندها',
  'footer.socialTitle': 'ما را دنبال کنید',
  'footer.socialPending': 'لینک کانال‌های رسمی به‌زودی افزوده می‌شود.',
  'footer.rights': 'تمامی حقوق محفوظ است.',
  'footer.privacy': 'حریم خصوصی',
  'footer.terms': 'شرایط استفاده',

  'common.pending': 'لینک پرداخت به‌زودی فعال می‌شود',

  /* Legal pages */
  'legal.privacy.docTitle': 'Kazemiom | سیاست حریم خصوصی',
  'legal.privacy.docDesc': 'سیاست حریم خصوصی وب‌سایت کازمیوم؛ اطلاعاتی درباره داده‌هایی که جمع‌آوری نمی‌شوند، کوکی‌ها و پرداخت‌ها.',
  'legal.terms.docTitle': 'Kazemiom | شرایط استفاده',
  'legal.terms.docDesc': 'شرایط استفاده از وب‌سایت کازمیوم؛ قواعد محتوا، حمایت مالی و مسئوولیت‌ها.',
  'legal.privacy.title': 'سیاست حریم خصوصی',
  'legal.terms.title': 'شرایط استفاده',
  'legal.updated': 'نسخه پیش‌نویس — پیش از انتشار نهایی و بازبینی حقوقی تکمیل می‌شود.',
  'legal.draftNotice':
    'توجه: این سند یک پیش‌نویس الگو است و جزئیات حقوقی نظیر اطلاعات ثبت سازمان و راه‌های تماس رسمی پس از تأیید سازمان به آن افزوده خواهد شد.',
  'legal.privacy.s1t': 'اطلاعاتی که جمع‌آوری می‌کنیم',
  'legal.privacy.s1b':
    'این وب‌سایت به‌صورت پیش‌فرض بدون جمع‌آوری اطلاعات شخصی بازدیدکنندگان کار می‌کند. تنها داده‌ای که در دستگاه شما ذخیره می‌شود، انتخاب زبان (فارسی/انگلیسی) است که در حافظه مرورگر نگه داشته می‌شود.',
  'legal.privacy.s2t': 'کوکی‌ها و تحلیل',
  'legal.privacy.s2b':
    'در نسخه فعلی از کوکی‌های تبلیغاتی استفاده نمی‌شود. در صورت افزودن ابزارهای تحلیلی در آینده، پیش از فعال‌سازی، اطلاع‌رسانی شفاف در همین صفحه انجام خواهد شد.',
  'legal.privacy.s3t': 'پرداخت‌ها',
  'legal.privacy.s3b':
    'پرداخت‌های حمایتی از طریق ارائه‌دهندگان ثالث (مانند PayPal یا شبکه‌های ارز دیجیتال) انجام می‌شود و اطلاعات پرداخت شما مستقیماً در اختیار این وب‌سایت قرار نمی‌گیرد.',
  'legal.privacy.s4t': 'حقوق شما',
  'legal.privacy.s4b':
    'در صورت هرگونه پرسش درباره داده‌هایتان، می‌توانید از طریق راه‌های تماس رسمی سازمان با ما در میان بگذارید.',

  'legal.terms.s1t': 'پذیرش شرایط',
  'legal.terms.s1b':
    'با استفاده از این وب‌سایت، این شرایط استفاده را می‌پذیرید. در صورت موافق نبودن با هر بخش، لطفاً از استفاده از سایت خودداری کنید.',
  'legal.terms.s2t': 'محتوا و استناد',
  'legal.terms.s2b':
    'مطالب منتشرشده جنبه اطلاع‌رسانی و تحلیلی دارند. هر ادعای خاص پیش از انتشار به منابع معتبر استناد داده می‌شود و خوانندگان می‌توانند منابع هر مطلب را در صفحه اختصاصی آن مطالعه کنند.',
  'legal.terms.s3t': 'حمایت مالی',
  'legal.terms.s3b':
    'کمک‌های مالی صرف زیرساخت، نگهداری سرورها و توسعه دسترسی آزاد به اینترنت می‌شود. جزئیات شفافیت مالی پیش از فعال‌سازی درگاه‌های پرداخت، از طریق همین وب‌سایت اعلام خواهد شد.',
  'legal.terms.s4t': 'مسئولیت',
  'legal.terms.s4b':
    'این وب‌سایت و سازمان در قبال تصمیمات اتخاذشده بر پایه مطالب آن مسئولیتی ندارند. استفاده از خدمات پروژه‌ها (از جمله HardVPN) تابع شرایط خود آن خدمات است.',
  'legal.terms.s5t': 'تغییرات',
  'legal.terms.s5b':
    'این شرایط ممکن است به‌روز شود؛ تاریخ آخرین بازبینی در همین صفحه درج خواهد شد.',
};

const en = {
  'meta.title': 'Kazemiom | United for a Free Iran',
  'meta.desc':
    'Kazemiom is an independent organization supporting human rights, digital freedom, and unrestricted access to information for the people of Iran.',

  'a11y.skip': 'Skip to main content',
  'a11y.lang': 'Choose language',
  'a11y.menu': 'Toggle menu',

  'nav.mission': 'Our Mission',
  'nav.rights': 'Human Rights',
  'nav.projects': 'Projects',
  'nav.support': 'Support Us',
  'nav.contact': 'Contact',
  'nav.supportCta': 'Support Us',

  'hero.eyebrow': 'An independent organization · Canada',
  'hero.slogan': 'United for a Free Iran',
  'hero.sub': 'For freedom, human dignity, and a future where no Iranian voice is silenced.',
  'hero.cta1': 'Explore Our Mission',
  'hero.cta2': 'Support Our Work',
  'hero.flagAlt': 'The historical Lion and Sun flag of Iran',

  'mission.label': 'Our Mission',
  'mission.title': 'An Independent Organization for a Free Iran',
  'mission.p1':
    'Kazemiom is an independent organization that supports human rights, digital freedom, and the Iranian people’s right to unrestricted access to information. We believe free access to the internet and freedom of expression are inseparable from human dignity.',
  'mission.p2':
    'Our mission is to stand for freedom, human dignity, and a future where no Iranian voice is silenced. For us, the Lion and Sun emblem is a symbol of national identity and of the Iranian people’s enduring pursuit of freedom.',
  'mission.pillar1Title': 'Human Rights',
  'mission.pillar1Text': 'Covering and documenting human rights issues with an independent, responsible perspective.',
  'mission.pillar2Title': 'Digital Freedom',
  'mission.pillar2Text': 'Working toward the Iranian people’s reliable access to a free, unrestricted internet.',
  'mission.pillar3Title': 'A Free Iran',
  'mission.pillar3Text': 'Supporting self-determination and a future the people of Iran choose for themselves.',

  'rights.label': 'Human Rights',
  'rights.title': 'Stories That Must Not Be Forgotten',
  'rights.intro':
    'Here we examine, with an independent and analytical eye, the issues that shape the everyday lives of people in Iran. Each piece will soon be completed with a publication date, reliable sources, and author attribution.',
  'stories.note':
    'Editorial note: these pieces are topical and explanatory, not verified news reports; specific claims are published only when supported by reliable sources.',
  'stories.pending': 'Coming soon',
  'stories.readMore': 'Read more',

  'story.1.cat': 'Human Rights',
  'story.1.title': 'The Suppression of the Iranian People and Fundamental Human Rights',
  'story.1.desc': 'Reports and documentation concerning human rights violations, restrictions on peaceful protest, and the treatment of Iranian citizens.',
  'story.1.alt': 'People walking together along a street in the light of dusk',
  'story.2.cat': 'Internet Freedom',
  'story.2.title': 'Internet Restrictions: Silencing the Voice of a Nation',
  'story.2.desc': 'How internet shutdowns, censorship, and digital restrictions affect communication, access to information, freedom of expression, and everyday life in Iran.',
  'story.2.alt': 'The blue glow of a phone screen lighting a face in the dark',
  'story.3.cat': 'Economy',
  'story.3.title': 'Economic Crisis and the Pressure on Everyday Iranian Life',
  'story.3.desc': 'The impact of economic instability, inflation, rising living costs, and economic hardship on Iranian families.',
  'story.3.alt': 'The empty, covered arcade of an old bazaar in soft light',
  'story.4.cat': 'Cultural Heritage',
  'story.4.title': 'Persian Heritage: Protecting the History and Identity of a Nation',
  'story.4.desc': 'The importance of protecting historical landmarks, including Persepolis, and preserving Iran’s extraordinary cultural heritage.',
  'story.4.alt': 'The stone columns of Persepolis in golden evening light',
  'story.5.cat': 'Democracy',
  'story.5.title': 'A Free Future: The Right of Iranians to Choose Their Future',
  'story.5.desc': 'The importance of human dignity, individual freedoms, democratic principles, and the right of people to determine their own future.',
  'story.5.alt': 'A lone figure on a hilltop against a sunrise sky',

  'projects.label': 'Projects',

  'hardvpn.title': 'Freedom to Connect. No Borders.',
  'hardvpn.desc':
    'HardVPN is one of Kazemiom’s core digital freedom projects, designed to help people in Iran access the open internet and stay connected. The service focuses on accessibility, ease of use, and a simple user experience.',
  'hardvpn.visit': 'Visit HardVPN Website',
  'hardvpn.storeGet': 'Get it on',
  'hardvpn.storePending': 'App store links will be activated once the official listings are confirmed.',
  'hardvpn.statement': 'Millions of Iranians currently connect to the internet through HardVPN.',
  'hardvpn.statUsers': 'Active users',
  'hardvpn.statUptime': 'Network uptime',
  'hardvpn.statBandwidth': 'Monthly traffic',
  'hardvpn.statsNote': 'Verified, official analytics will be published in this section soon.',
  'hardvpn.uiConnected': 'Connected',
  'hardvpn.uiTunnel': 'Secure tunnel active',
  'hardvpn.uiAuto': 'Automatic',

  'support.label': 'Support Us',
  'support.title': 'Your Support Keeps People Connected',
  'support.text':
    'Your support helps fund infrastructure, server maintenance, and the continued development of free internet access for people in Iran. Together, we can keep this connection alive.',
  'support.paypalDesc': 'A fast, secure contribution through PayPal, directed straight to the project’s infrastructure.',
  'support.paypalBtn': 'Support via PayPal',
  'support.cryptoTitle': 'Cryptocurrency',
  'support.cryptoDesc': 'Donate with Bitcoin, Ethereum, or USDT. Wallet addresses will be published here once officially verified.',
  'support.addrPending': 'Address coming soon',
  'support.copy': 'Copy address',
  'support.copied': 'Copied',
  'support.transparency':
    'Transparency: all donations go toward infrastructure, server maintenance, and expanding free internet access for the people of Iran.',

  'contact.label': 'Contact',
  'contact.title': 'Get in Touch',
  'contact.text': 'We would love to hear from you — for partnerships, media requests, or general questions.',
  'contact.emailLabel': 'Email',
  'contact.emailPending': 'Official email coming soon',
  'contact.locationLabel': 'Location',
  'contact.location': 'Canada',
  'contact.registrationLabel': 'Registration',
  'contact.registrationPending': 'Registration details coming soon',

  'footer.desc': 'An independent initiative supporting human rights, digital freedom, and access to information.',
  'footer.navTitle': 'Explore',
  'footer.socialTitle': 'Follow Us',
  'footer.socialPending': 'Official channel links coming soon.',
  'footer.rights': 'All rights reserved.',
  'footer.privacy': 'Privacy Policy',
  'footer.terms': 'Terms of Use',

  'common.pending': 'Payment link coming soon',

  /* Legal pages */
  'legal.privacy.docTitle': 'Kazemiom | Privacy Policy',
  'legal.privacy.docDesc': 'Privacy policy of the Kazemiom website: the data we do not collect, cookies, and payments.',
  'legal.terms.docTitle': 'Kazemiom | Terms of Use',
  'legal.terms.docDesc': 'Terms of use of the Kazemiom website: content rules, donations, and liability.',
  'legal.privacy.title': 'Privacy Policy',
  'legal.terms.title': 'Terms of Use',
  'legal.updated': 'Draft version — being finalized and legally reviewed before publication.',
  'legal.draftNotice':
    'Note: this document is a template draft. Legal details such as the organization’s registration information and official contact channels will be added once approved.',
  'legal.privacy.s1t': 'Information We Collect',
  'legal.privacy.s1b':
    'This website operates without collecting visitors’ personal information by default. The only data stored on your device is your language preference (Persian/English), kept in your browser’s storage.',
  'legal.privacy.s2t': 'Cookies & Analytics',
  'legal.privacy.s2b':
    'The current version of the site uses no advertising cookies. If analytics tools are added in the future, you will be clearly informed on this page before they are enabled.',
  'legal.privacy.s3t': 'Payments',
  'legal.privacy.s3b':
    'Support contributions are processed by third-party providers (such as PayPal or cryptocurrency networks); payment details are not shared directly with this website.',
  'legal.privacy.s4t': 'Your Rights',
  'legal.privacy.s4b':
    'If you have any questions about your data, you can reach us through the organization’s official contact channels.',

  'legal.terms.s1t': 'Acceptance of Terms',
  'legal.terms.s1b':
    'By using this website you accept these terms of use. If you do not agree with any part of them, please refrain from using the site.',
  'legal.terms.s2t': 'Content & Citations',
  'legal.terms.s2b':
    'Published material is for information and analysis. Any specific claim is referenced to reliable sources before publication, and readers can review the sources of each piece on its dedicated page.',
  'legal.terms.s3t': 'Donations',
  'legal.terms.s3b':
    'Contributions fund infrastructure, server maintenance, and the development of free internet access. Financial transparency details will be published on this site before payment channels are activated.',
  'legal.terms.s4t': 'Liability',
  'legal.terms.s4b':
    'This website and the organization are not responsible for decisions made on the basis of its content. Use of project services (including HardVPN) is governed by the terms of those services.',
  'legal.terms.s5t': 'Changes',
  'legal.terms.s5b':
    'These terms may be updated; the date of the latest revision will be posted on this page.',
};

export const dictionaries = { fa, en };

/** Apply a language to the live document (no page reload). */
export function applyI18n(lang) {
  const dict = dictionaries[lang];
  if (!dict) return;

  const root = document.documentElement;
  root.lang = lang;
  root.dir = lang === 'fa' ? 'rtl' : 'ltr';

  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = dict[el.dataset.i18n];
    if (value != null) el.textContent = value;
  });

  root.querySelectorAll('[data-i18n-alt]').forEach((el) => {
    const value = dict[el.dataset.i18nAlt];
    if (value != null) el.setAttribute('alt', value);
  });

  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const value = dict[el.dataset.i18nAria];
    if (value != null) el.setAttribute('aria-label', value);
  });

  root.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
  });

  const body = document.body;
  const titleKey = (body && body.dataset.docTitle) || 'meta.title';
  const descKey = (body && body.dataset.docDesc) || 'meta.desc';
  if (dict[titleKey]) document.title = dict[titleKey];
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && dict[descKey]) metaDesc.setAttribute('content', dict[descKey]);
}
