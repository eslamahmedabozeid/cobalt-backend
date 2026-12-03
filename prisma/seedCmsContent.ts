/** Seed data for homepage / nav / footer CMS — extracted from frontend components */

export const CONTENT_SECTIONS = [
  {
    id: 'value-props',
    tag: '💎 الجودة والموثوقية العالية',
    title: 'لماذا يختار أصحاب الشركات متجر كوبالت؟',
    desc: 'نحن ندمج بين سرعة الشراء المباشر أونلاين وجودة العمل المصمم خصيصاً لهوية مشروعك بدون تعقيدات.',
  },
  {
    id: 'how-it-works',
    tag: '🚀 خطوات بسيطة ومباشرة',
    title: 'كيف تطلب خدمتك الرقمية عبر المتجر؟',
    desc: 'عملية طلب وإنجاز الخدمة في متجرنا مصممة لتكون أسهل وأسرع تجربة شراء رقمية.',
  },
  {
    id: 'process',
    tag: '⚙️ آلية الشراء والتسليم',
    title: 'كيف تعمل منصة كوبالت في 3 خطوات؟',
    desc: 'تجربة شراء مباشرة وفائقة السلاسة لتنفيذ خدماتك الرقمية واستلام ملفاتك بدون تعقيدات.',
  },
  {
    id: 'guarantees',
    tag: '🛡️ ضمانات الموثوقية',
    title: 'ضمانات كوبالت لخدمات الشركات والأعمال',
    desc: 'نحن لا نقدم مجرد خدمات بصرية، بل نضمن لك أقصى درجات الحماية والالتزام والاحترافية.',
  },
  {
    id: 'comparison',
    tag: '📊 المقارنة المباشرة',
    title: 'لماذا الشراء المباشر من كوبالت هو الخيار الأفضل؟',
    desc: 'اكتشف كيف توفر كوبالت وقتك ومالك بأسلوب شراء مباشر وموثوق مقارنة بالحلول التقليدية.',
  },
  {
    id: 'bundles',
    tag: '🔥 باقات التوفير المدمجة',
    title: 'باقات النمو الرقمي الشاملة',
    desc: 'تجمعات خدمات متكاملة توفر لك حضوراً تسويقياً ورقماً متكاملاً وتوفر حتى 35% من التكلفة.',
  },
  {
    id: 'works-showcase',
    tag: '🖼️ معرض الأعمال',
    title: 'نماذج رقمية نفخر بإنجازها',
    desc: 'تصفح الأعمال ببطاقة واحدة في المقدمة — اضغط السهم لفتح رابط المشروع.',
  },
  {
    id: 'portfolio',
    tag: '🖼️ معرض النماذج والأعمال',
    title: 'نماذج رقمية نفخر بإنجازها',
    desc: 'انقر على أي نموذج لمشاهدة تفاصيل المشروع الكاملة ونوع الباقة المنفذة.',
  },
  {
    id: 'reviews',
    tag: '💬 آراء وتقييمات العملاء',
    title: 'ماذا يقول عملاؤنا عن تجربة الشراء؟',
    desc: 'تقييمات حقيقية من أصحاب شركات ومتاجر أتموا طلباتهم عبر متجر كوبالت.',
  },
  {
    id: 'faq',
    tag: '❓ الأسئلة الشائعة',
    title: 'كل ما تحتاج معرفته قبل الشراء',
    desc: 'إجابات شفافة ومباشرة على استفسارات العملاء بخصوص التنفيذ والتسليم.',
  },
  {
    id: 'calculator',
    tag: 'خدمة التسليم المستعجل',
    title: 'محتاج تصميمك في وقت أسرع؟',
    desc: 'اختار الخدمة اللي تحتاجها، وحدد تفاصيل طلبك، وشوف مواعيد التسليم السريع المتاحة وتكلفتها بوضوح قبل إتمام الطلب. فريق كوبالت يتولى التنفيذ بجودة احترافية، حتى لما يكون وقتك ضيق.',
  },
  {
    id: 'catalog',
    tag: '📦 كتالوج الخدمات',
    title: 'كتالوج الخدمات الرقمية والتسويقية',
    desc: 'عنوان قسم كتالوج الخدمات في الصفحة الرئيسية.',
  },
];

export const FEATURE_BADGES = [
  { id: 'fb-1', icon: '🎯', title: 'طلب مرن', desc: 'اختر الخدمة التي تحتاجها تحديداً وخصصها بضغطة زر', sortOrder: 1 },
  { id: 'fb-2', icon: '⚡', title: 'تسليم سريع', desc: 'مواعيد تنفيذ دقيقة مع خيار التسليم العاجل', sortOrder: 2 },
  { id: 'fb-3', icon: '🛡️', title: 'ملكية كاملة', desc: 'استلام كافة الملفات المفتوحة والمصدرية فور الاعتماد', sortOrder: 3 },
];

export const TRUST_STATS = [
  { id: 'ts-1', value: '+500', label: 'شركة ومؤسسة تم تجهيزها', sortOrder: 1 },
  { id: 'ts-2', value: '4.9', label: 'تقييم حقيقي من المشترين (★)', sortOrder: 2 },
  { id: 'ts-3', value: '100%', label: 'التزام بمواعيد التسليم', sortOrder: 3 },
  { id: 'ts-4', value: '24/7', label: 'دعم استشاري عبر الواتساب', sortOrder: 4 },
];

export const VALUE_PROP_CARDS = [
  { id: 'vp-1', icon: '🛡️', title: 'ضمان رضا 100%', desc: 'تعديلات مفتوحة ومتابعة دقيقة حتى نصل للنتيجة التي تبهرك وتناسب طموحاتك.', sortOrder: 1 },
  { id: 'vp-2', icon: '⚡', title: 'تسليم عاجل ودقيق', desc: 'جدول زمني واضح للتسليم مع خيار التسليم الفوري السريع خلال 24 إلى 48 ساعة.', sortOrder: 2 },
  { id: 'vp-3', icon: '📁', title: 'ملفات المصدر بالكامل', desc: 'تسليم جميع الملفات الجاهزة للطباعة والتعديل المستقبلي بجميع الصيغ (AI, PSD, PDF, SVG).', sortOrder: 3 },
  { id: 'vp-4', icon: '💬', title: 'مدير حساب مخصص', desc: 'تواصل مباشر وسهل عبر الواتساب فور إتمام الطلب لمراجعة كافة المرفقات والملاحظات.', sortOrder: 4 },
];

export const HOW_IT_WORKS = [
  { id: 'hiw-1', icon: '🛒', title: 'اختر الخدمة والباقة', desc: 'تصفح الكتالوج واختر نوع الخدمة والباقة أو الإضافات المناسبة لمشروعك.', sortOrder: 1 },
  { id: 'hiw-2', icon: '📁', title: 'أرفق متطلباتك', desc: 'ارفع الشعار، معلومات المحتوى، واكتب ملاحظاتك ورؤيتك عبر شاشة التخصيص.', sortOrder: 2 },
  { id: 'hiw-3', icon: '💳', title: 'أكمل الدفع الآمن', desc: 'استخدم طريقة الدفع المفضلة لديك (مدى، Apple Pay، فيزا) بأمان تام.', sortOrder: 3 },
  { id: 'hiw-4', icon: '✨', title: 'استلم عملك الاحترافي', desc: 'يباشر الفريق العمل فوراً ونسلمك النتيجة في الموعد المحدد مع المتابعة.', sortOrder: 4 },
];

export const PROCESS_STEPS = [
  { id: 'ps-1', badge: '01', icon: '🛍️', title: 'تحديد الخدمة والتخصيص', desc: 'اختر الخدمة المطلوبة، حدد الخيارات الإضافية، وارفع ملفات ومعلومات مشروعك مباشرة.', sortOrder: 1 },
  { id: 'ps-2', badge: '02', icon: '💳', title: 'الدفع الفوري وحجز الفريق', desc: 'أتمم الطلب وسدد فوراً عبر السلة الآمنة ليتم حجز فريق العمل المخصص لمشروعك خلال دقائق.', sortOrder: 2 },
  { id: 'ps-3', badge: '03', icon: '📁', title: 'الاستلام والملكية الكاملة', desc: 'استلم ملفات مشروعك المفتوحة (AI, PSD, Figma) بالكامل مع دعم التعديلات المجانية حتى الاعتماد النهائي.', sortOrder: 3 },
];

export const GUARANTEES = [
  { id: 'g-1', icon: '📁', title: 'ملكية كاملة 100% للملفات', desc: 'تنتقل كافة حقوق الملكية الفكرية والملفات المصدرية المفتوحة (AI, PSD, Figma) إليك مباشرة فور الاعتماد.', sortOrder: 1 },
  { id: 'g-2', icon: '⏱️', title: 'الالتزام التام بجدول التسليم', desc: 'نلتزم بالموعد الزمني المحدد للتسليم بدقة متناهية، وفي حال التأخير نتحمل كامل المسئولية الاستردادية.', sortOrder: 2 },
  { id: 'g-3', icon: '🔄', title: 'تعديلات شاملة حتى الرضا التام', desc: 'نضمن لك تطبيق كافة التعديلات والتوجيهات على تصاميمك حتى نصل للنتيجة المطابقة لتطلعاتك تماماً.', sortOrder: 3 },
  { id: 'g-4', icon: '💬', title: 'مدير حساب ومستشار مخصص', desc: 'يتم تعيين مدير حساب واستشاري متابع لمشروعك عبر الواتساب والمكالمات لضمان التواصل المستمر.', sortOrder: 4 },
];

export const COMPARISON_COLUMNS = [
  {
    id: 'comp-agencies',
    icon: '🏢',
    title: 'الوكالات الإعلانية التقليدية',
    sub: 'الأسلوب التقليدي والبطيء',
    featured: false,
    sortOrder: 1,
    items: [
      { id: 'ci-a1', tone: 'negative', label: 'زمن التسليم', text: 'أسابيع طويلة من الاجتماعات والمقابلات المعقدة', sortOrder: 1 },
      { id: 'ci-a2', tone: 'negative', label: 'التكلفة', text: 'ميزانيات مفتوحة ومصاريف إدارية خفية وعالية', sortOrder: 2 },
      { id: 'ci-a3', tone: 'negative', label: 'الملكية الفكرية', text: 'رسوم إضافية وشروط معقدة لاستلام الملفات', sortOrder: 3 },
      { id: 'ci-a4', tone: 'negative', label: 'الضمان والجودة', text: 'عقود معقدة وشروط تعديل محدودة للغاية', sortOrder: 4 },
      { id: 'ci-a5', tone: 'negative', label: 'التواصل', text: 'متابعة بطيئة عبر البريد والرد خلال أيام', sortOrder: 5 },
    ],
  },
  {
    id: 'comp-cobalt',
    icon: '⚡',
    title: 'متجر كوبالت للخدمات الرقمية',
    sub: 'شراء مباشر • تسليم فوري • ملكية كاملة',
    featured: true,
    featuredBadge: '✨ الخيار الأكثر نمواً وموثوقية',
    ctaHref: '#catalogSection',
    ctaLabel: '🛍️ ابدأ طلبك المباشر مع كوبالت الآن',
    sortOrder: 2,
    items: [
      { id: 'ci-c1', tone: 'positive', label: 'تسليم فوري قياسي', text: 'تنفيذ وتسليم خلال 24 - 48 ساعة فقط', sortOrder: 1 },
      { id: 'ci-c2', tone: 'positive', label: 'أسعار مقطوعة وشفافة', text: 'محددة بالسلة بدون أي مصاريف خفية', sortOrder: 2 },
      { id: 'ci-c3', tone: 'positive', label: 'ملكية كاملة للملفات', text: 'تسليم الملفات المفتوحة 100% (AI, PSD, Figma)', sortOrder: 3 },
      { id: 'ci-c4', tone: 'positive', label: 'ضمان مؤسسي شامل', text: 'تعديلات مجانية متواصلة حتى الرضا التام', sortOrder: 4 },
      { id: 'ci-c5', tone: 'positive', label: 'دعم ومتابعة مباشرة', text: 'مدير حساب واستشاري مخصص عبر الواتساب 24/7', sortOrder: 5 },
    ],
  },
  {
    id: 'comp-freelance',
    icon: '👤',
    title: 'التوظيف والمنصات الفردية',
    sub: 'مخاطرة الفرد الواحد',
    featured: false,
    sortOrder: 3,
    items: [
      { id: 'ci-f1', tone: 'negative', label: 'زمن التسليم', text: 'مخاطرة تأخير ومواعيد غير مضمونة للتسليم', sortOrder: 1 },
      { id: 'ci-f2', tone: 'negative', label: 'التكلفة', text: 'تكاليف متغيرة وحساب بالساعات أو المشروع', sortOrder: 2 },
      { id: 'ci-f3', tone: 'negative', label: 'الملكية الفكرية', text: 'تفاوت كبير في الالتزام بتسليم الملفات المفتوحة', sortOrder: 3 },
      { id: 'ci-f4', tone: 'negative', label: 'الضمان والجودة', text: 'تباين المستوى وانعدام الضمان بعد التسليم', sortOrder: 4 },
      { id: 'ci-f5', tone: 'negative', label: 'التواصل', text: 'ضعف المتابعة أو احتمال الانقطاع المفاجئ', sortOrder: 5 },
    ],
  },
];

export const INQUIRIES_CTA = {
  id: 'default',
  badge: '✨ عرض حصري لعملاء اليوم',
  title: 'جاهز لنقل حضورك الرقمي وتسويق مشروعك للقمة؟',
  descPrefix: 'اختر خدمتك الرقمية أو التسويقية المنفردة الآن، واستفد من خصم 20% فوري باستخدام كود:',
  couponCode: 'COBALT20',
  primaryCtaHref: '/#catalogSection',
  primaryCtaLabel: '🛍️ اطلب خدمتك الآن',
  whatsappCtaLabel: '💬 استشارة فورية عبر الواتساب',
  whatsappPrefillText: 'مرحباً كوبالت، أرغب باستشارة فورية.',
  active: true,
};

export const NAV_ITEMS = [
  { id: 'nav-1', href: '/', label: 'الرئيسية', mobileLabel: '🏠 الرئيسية', sortOrder: 1 },
  { id: 'nav-2', href: '/services', label: 'الخدمات', mobileLabel: '🛍️ الخدمات الرقمية', sortOrder: 2 },
  { id: 'nav-3', href: '/#calculatorSection', label: 'حاسبة التسليم المستعجل', mobileLabel: '⚡ حاسبة التسليم المستعجل', sortOrder: 3 },
  { id: 'nav-4', href: '/#bundlesSection', label: 'الباقات', mobileLabel: '💎 الباقات المتكاملة', sortOrder: 4 },
  { id: 'nav-5', href: '/#worksShowcaseSection', label: 'معرض الأعمال', mobileLabel: '🎨 معرض أعمالنا', sortOrder: 5 },
  { id: 'nav-6', href: '/#reviewsSection', label: 'الآراء والتقييمات', mobileLabel: '⭐ آراء العملاء والتقييمات', sortOrder: 6 },
  { id: 'nav-7', href: '/faq', label: 'الأسئلة الشائعة', mobileLabel: '❓ الأسئلة الشائعة', sortOrder: 7 },
];

export const TOP_BAR = {
  id: 'default',
  badge: 'عرض حصري',
  couponCode: 'COBALT20',
  message: '🎁 كود الخصم: {code} يمنحك 20% خصم فوري عند الشراء!',
  active: true,
};

export const FOOTER_LINKS = [
  { id: 'fl-1', href: '/', label: 'الرئيسية', sortOrder: 1 },
  { id: 'fl-2', href: '/#catalogSection', label: 'جميع الخدمات', sortOrder: 2 },
  { id: 'fl-3', href: '/#calculatorSection', label: 'حاسبة التسليم المستعجل', sortOrder: 3 },
  { id: 'fl-4', href: '/#bundlesSection', label: 'الباقات الترويجية', sortOrder: 4 },
  { id: 'fl-5', href: '/#worksShowcaseSection', label: 'معرض الأعمال', sortOrder: 5 },
  { id: 'fl-6', href: '/faq', label: 'الأسئلة الشائعة', sortOrder: 6 },
];

export const CATEGORIES = [
  { id: 'social', name: 'السوشيال ميديا', icon: '📱', sortOrder: 1 },
  { id: 'web', name: 'تصميم موقع إلكتروني', icon: '💻', sortOrder: 2 },
  { id: 'store', name: 'المتجر الإلكتروني', icon: '🛍️', sortOrder: 3 },
  { id: 'motion', name: 'موشن جرافيك / فيديو', icon: '🎬', sortOrder: 4 },
  { id: 'marketing', name: 'التسويق والإعلانات', icon: '📈', sortOrder: 5 },
  { id: 'branding', name: 'الهوية البصرية', icon: '🎨', sortOrder: 6 },
];

export const FOOTER_DESC =
  'كوبالت هو متجرك الرقمي المتكامل لتصميم وتطوير المواقع والمتاجر الإلكترونية، إدارة حملات السوشيال ميديا والتسويق الرقمي، وصناعة فيديوهات الموشن جرافيك بأعلى معايير الجودة والاحترافية.';

export const SUPPORT_BLURB =
  'فريق خدمة العملاء متواجد على مدار الساعة للرد على استفساراتكم ومتابعة طلباتكم بكل شغف.';
