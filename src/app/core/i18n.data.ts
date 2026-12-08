export type Lang = 'en' | 'ar';
export type Dict = Record<string, string>;

export const DICT: Record<Lang, Dict> = {
  en: {
    brand: 'Saif Eldeen Ali',
    nav_about: 'About', nav_work: 'Work', nav_contact: 'Contact', nav_github: 'GitHub',
    sound_on: 'Sound on', sound_off: 'Sound off', lang_label: 'ع',
    eyebrow: 'Front-end developer (Angular) / Mansoura, Egypt',
    h1a: 'Saif', h1b: 'Eldeen', h1c: 'Ali',
    lede: 'I build responsive, interactive web interfaces — clean structure, real motion, and pages that stay light on a slow connection.',
    scroll: 'scroll', about_h: 'About', photo_tag: 'Mansoura, EG',
    k_name: 'Name', v_name: 'Saif Eldeen Ali',
    k_role: 'Role', v_role: 'Front-end developer (Angular)', v_role_s: 'Freelance, since 2026',
    k_based: 'Based', v_based: 'Mansoura, Egypt', v_based_s: 'Remote-friendly',
    k_edu: 'Education', v_edu: 'Misr Higher Institute of Commerce and Computers', v_edu_s: 'Management Information Systems, 2020–2024',
    k_stack: 'Stack', v_stack_s: 'Responsive layout, CSS animation, DOM and canvas work',
    k_status: 'Status', v_status: 'Open to work',
    work_h: 'Selected work', live: 'View live', source: 'Source',
    contact_h: 'Contact', contact_big: 'Got something that needs building?',
    soc_wa: 'WhatsApp', soc_fb: 'Facebook', soc_gh: 'GitHub', soc_li: 'LinkedIn',
    foot_l: 'Saif Eldeen Ali — 2026', foot_r: 'Built by hand',
    back_top: 'Back to top', signing: 'signing in'
  },
  ar: {
    brand: 'سيف الدين علي',
    nav_about: 'نبذة', nav_work: 'أعمالي', nav_contact: 'تواصل', nav_github: 'جيت هاب',
    sound_on: 'الصوت شغال', sound_off: 'الصوت مقفول', lang_label: 'EN',
    eyebrow: 'مطور واجهات أمامية (Angular) / المنصورة، مصر',
    h1a: 'سيف', h1b: 'الدين', h1c: 'علي',
    lede: 'أبني واجهات ويب سريعة الاستجابة وتفاعلية — كود منظم، حركة حقيقية، وصفحات خفيفة على أي اتصال.',
    scroll: 'انزل', about_h: 'نبذة', photo_tag: 'المنصورة، مصر',
    k_name: 'الاسم', v_name: 'سيف الدين علي',
    k_role: 'الدور', v_role: 'مطور واجهات أمامية (Angular)', v_role_s: 'عمل حر، من 2026',
    k_based: 'المكان', v_based: 'المنصورة، مصر', v_based_s: 'أعمل عن بعد',
    k_edu: 'التعليم', v_edu: 'معهد مصر العالي للتجارة والحاسبات', v_edu_s: 'نظم معلومات إدارية، 2020–2024',
    k_stack: 'التقنيات', v_stack_s: 'تصميم متجاوب، أنيميشن CSS، شغل DOM وcanvas',
    k_status: 'الحالة', v_status: 'متاح للعمل',
    work_h: 'أعمال مختارة', live: 'شوف الموقع', source: 'الكود',
    contact_h: 'تواصل', contact_big: 'عندك حاجة محتاجة تتبني؟',
    soc_wa: 'واتساب', soc_fb: 'فيسبوك', soc_gh: 'جيت هاب', soc_li: 'لينكد إن',
    foot_l: 'سيف الدين علي — 2026', foot_r: 'مبني بالإيد',
    back_top: 'ارجع لفوق', signing: 'جاري التوقيع'
  }
};

export interface Project {
  name: Record<Lang, string>;
  subtitle: Record<Lang, string>;
  description: Record<Lang, string>;
  stack: string;
  year: string;
  live: string;
  repo: string;
}

export const WORK: Project[] = [
  { name: { en: 'FreshCart', ar: 'فريش كارت' }, subtitle: { en: 'E-commerce app', ar: 'متجر إلكتروني' },
    description: { en: 'A full e-commerce storefront in Angular: home and shop pages, categories, brands and search, product details, a cart and wishlist behind login, and a checkout flow, all on a live REST API with lazy-loaded routes.',
                   ar: 'متجر إلكتروني كامل بـAngular: الرئيسية والمتجر، الفئات والبراندات والبحث، صفحة المنتج، سلة ومفضلة بعد تسجيل الدخول، وخطوات الشراء، كله على REST API حقيقي مع تحميل الصفحات بشكل متأخر.' },
    stack: 'Angular · Tailwind', year: '2026', live: 'https://saif-freshcart.vercel.app', repo: 'https://github.com/Saifaly12/freshcart-store' },

  { name: { en: '3adasaa — عدسة', ar: 'عدسة' }, subtitle: { en: 'Photography platform', ar: 'موقع تصوير' },
    description: { en: 'A photography site built in TypeScript: gallery browsing, lightbox viewing and a layout that holds up on small screens.',
                   ar: 'موقع تصوير مبني بـTypeScript: تصفح معرض الصور، عرض لايت بوكس، وتصميم ثابت على الشاشات الصغيرة.' },
    stack: 'TypeScript', year: '2026', live: 'https://3adasaa.vercel.app', repo: 'https://github.com/Saifaly12/3adasaa' },

  { name: { en: 'HONOR Authorized Partner', ar: 'هونر — الموزع المعتمد' }, subtitle: { en: 'Regional partner portal', ar: 'بوابة الموزع الإقليمي' },
    description: { en: 'A portal for the authorised HONOR phone distributor: product lines, warranty information and dealer contact in one page.',
                   ar: 'بوابة الموزع المعتمد لهواتف هونر: خطوط المنتجات، معلومات الضمان، وتواصل الموزعين في صفحة واحدة.' },
    stack: 'HTML · CSS', year: '2026', live: 'https://honor-beta.vercel.app', repo: 'https://github.com/Saifaly12/Honor' },

  { name: { en: 'Motor skills platform', ar: 'منصة المهارات الحركية' }, subtitle: { en: 'Interactive learning environment', ar: 'بيئة تعليمية تفاعلية' },
    description: { en: 'An interactive learning environment for motor skills: structured lessons, exercises and assessment in one flow.',
                   ar: 'بيئة تعليمية تفاعلية للمهارات الحركية: دروس مرتبة، تمارين، وتقييم في مسار واحد.' },
    stack: 'HTML · CSS', year: '2026', live: 'https://two-phi-66.vercel.app', repo: 'https://github.com/Saifaly12/-' },

  { name: { en: 'Taraf', ar: 'طرف' }, subtitle: { en: 'Brand site', ar: 'موقع علامة' },
    description: { en: 'A single-page brand site built around a strong typographic layout and a scrolling narrative.',
                   ar: 'موقع علامة تجارية في صفحة واحدة، مبني على تنسيق طباعي قوي وسرد مع التمرير.' },
    stack: 'HTML · CSS', year: '2026', live: 'https://taraf-rho.vercel.app', repo: 'https://github.com/Saifaly12/TARAF' },

  { name: { en: 'Social', ar: 'سوشيال' }, subtitle: { en: 'Social app interface', ar: 'واجهة تطبيق اجتماعي' },
    description: { en: 'An interface study for a social product: feed layout, cards and interaction states, built without a framework.',
                   ar: 'دراسة واجهة لمنتج اجتماعي: تخطيط الفيد، الكروت وحالات التفاعل، من غير أي فريمورك.' },
    stack: 'HTML · CSS', year: '2026', live: 'https://social-drab-one.vercel.app', repo: 'https://github.com/Saifaly12/social' },

  { name: { en: 'Mudabbir', ar: 'مدبّر' }, subtitle: { en: 'Personal finance', ar: 'إدارة مصاريف' },
    description: { en: 'A personal money manager: income and expense tracking, category breakdowns and a monthly summary.',
                   ar: 'مدير مصاريف شخصي: تتبع الدخل والمصروفات، تقسيم الفئات، وملخص شهري.' },
    stack: 'CSS · JS', year: '2026', live: 'https://saifaly12.github.io/Mudabbir/', repo: 'https://github.com/Saifaly12/Mudabbir' },

  { name: { en: 'COSMOS', ar: 'كوزموس' }, subtitle: { en: 'Space dashboard', ar: 'لوحة بيانات فضائية' },
    description: { en: 'A dashboard-style layout for space data: dense cards, tables and a dark theme built on a strict grid.',
                   ar: 'لوحة بيانات بستايل فضائي: كروت كثيفة، جداول، وثيم غامق على شبكة صارمة.' },
    stack: 'HTML · CSS', year: '2026', live: 'https://saifaly12.github.io/Space-Dashboard/', repo: 'https://github.com/Saifaly12/Space-Dashboard' }
];

export type SocialIcon = 'wa' | 'fb' | 'li' | 'gh';
export interface Social { key: string; icon: SocialIcon; href: string; }
export const SOCIALS: Social[] = [
  { key: 'soc_wa', icon: 'wa', href: 'https://wa.me/201096222952' },
  { key: 'soc_fb', icon: 'fb', href: 'https://www.facebook.com/share/1ZUmoK8S4G/' },
  { key: 'soc_li', icon: 'li', href: 'https://www.linkedin.com/in/saif-ali-software' },
  { key: 'soc_gh', icon: 'gh', href: 'https://github.com/Saifaly12' }
];

export const TERMINAL_LINES: string[][] = [
  ['$', 'name', 'saif eldeen ali'],
  ['$', 'role', 'front-end developer'],
  ['$', 'stack', 'html · css · js · ts · angular'],
  ['$', 'location', 'mansoura, egypt'],
  ['$', 'status', 'open to work — remote or onsite']
];
