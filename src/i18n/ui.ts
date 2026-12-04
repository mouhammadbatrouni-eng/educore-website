import type { Lang } from './lang';

const en = {
  skip: 'Skip to content',
  menu: 'Menu',
  getQuote: 'Get a Quote',
  setupSchool: 'Setup School',
  signIn: 'Sign In',
  schoolSignIn: 'School Sign-in',
  schoolSignInSub: 'Staff & administrators',
  parentSignIn: 'Parent / Student Sign-in',
  parentSignInSub: 'Families & learners',
  allModules: 'All Modules',
  allModulesSub: 'Explore the full Educore suite',
  switchLang: 'العربية',
  backToTop: 'Back to top',
  whatsapp: 'Chat on WhatsApp',
  usefulLinks: 'Useful Links',
  contactUs: 'Contact Us',
  phone: 'Phone',
  address: 'Office 703, Wing B, DSO Headquarters Building, Dubai Silicon Oasis, Dubai, United Arab Emirates.',
  footerAbout:
    'Educore is an educational management system that serves as a core system for nurseries, early learning centers, primary schools and early intervention centers. Flexible enough to cater for any setting, easy to use and backed up by a great team of professionals who fully understand the childcare industry.',
  rights: 'Educore Systems and Technologies FZE. All rights reserved.',
  readMore: 'Read more',
  explore: 'Explore',
  talkToTeam: 'Talk to our team',
  playVideo: 'Play video',
  watchVideo: 'Watch video',
  ctaTitle: 'Join the Educore Revolution!',
  home: 'Home',
  learnMore: 'Learn more',
  modules: 'Modules',
  onThisPage: 'On this page',
  more: 'More',
  ctaText: 'Simplify, enhance, and transform your school management today with Educore’s all-encompassing platform.',
};

export type UIKey = keyof typeof en;

const ar: Record<UIKey, string> = {
  skip: 'تخطَّ إلى المحتوى',
  menu: 'القائمة',
  getQuote: 'اطلب عرض سعر',
  setupSchool: 'سجّل مدرستك',
  signIn: 'تسجيل الدخول',
  schoolSignIn: 'دخول المدرسة',
  schoolSignInSub: 'للموظفين والإداريين',
  parentSignIn: 'دخول أولياء الأمور والطلاب',
  parentSignInSub: 'للعائلات والمتعلمين',
  allModules: 'جميع الوحدات',
  allModulesSub: 'استكشف منظومة إديوكور كاملة',
  switchLang: 'English',
  backToTop: 'العودة إلى الأعلى',
  whatsapp: 'تواصل معنا عبر واتساب',
  usefulLinks: 'روابط مفيدة',
  contactUs: 'تواصل معنا',
  phone: 'الهاتف',
  address: 'مكتب 703، الجناح B، مبنى المقر الرئيسي لواحة دبي للسيليكون، دبي، الإمارات العربية المتحدة.',
  footerAbout:
    'إديوكور نظام لإدارة التعليم يشكّل المنظومة الأساسية لدور الحضانة ومراكز التعلّم المبكر والمدارس الابتدائية ومراكز التدخّل المبكر. مرن بما يكفي ليناسب أي بيئة تعليمية، سهل الاستخدام، ويقف خلفه فريق من المتخصصين الذين يفهمون قطاع رعاية الطفولة فهماً عميقاً.',
  rights: 'إديوكور للأنظمة والتقنيات م.م.ح. جميع الحقوق محفوظة.',
  readMore: 'اقرأ المزيد',
  explore: 'استكشف',
  talkToTeam: 'تحدّث إلى فريقنا',
  playVideo: 'تشغيل الفيديو',
  watchVideo: 'شاهد الفيديو',
  ctaTitle: 'انضم إلى ثورة إديوكور!',
  home: 'الرئيسية',
  learnMore: 'اعرف المزيد',
  modules: 'الوحدات',
  onThisPage: 'في هذه الصفحة',
  more: 'المزيد',
  ctaText: 'بسّط إدارة مدرستك وطوّرها وانقلها إلى مستوى جديد اليوم مع منصة إديوكور المتكاملة.',
};

export const ui: Record<Lang, Record<UIKey, string>> = { en, ar };

export const t = (lang: Lang, key: UIKey): string => ui[lang][key];
