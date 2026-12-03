"use strict";
/**
 * Company Profile service — dynamic pricing v1.1 (spec).
 * Money: integer SAR with Math.round half-up for fractional intermediate results.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.COMPANY_PROFILE_FORM_V11 = exports.OPTIONAL_BRIEF_COLLAPSIBLE_IDS = exports.WRITE_PATH_REQUIRED_BRIEF_IDS = exports.CONTENT_PREP_WRITE = exports.CONTENT_PREP_REWRITE = exports.CONTENT_PREP_READY = exports.DEFAULT_COMPANY_PROFILE_PRICING = exports.PRICING_RULE_VERSION = exports.COMPANY_PROFILE_SERVICE_ID = void 0;
exports.parsePricingConfig = parsePricingConfig;
exports.standardBaseForPages = standardBaseForPages;
exports.getActiveContentPreparation = getActiveContentPreparation;
exports.getContentFlowKind = getContentFlowKind;
exports.buildContentDeliveryMeta = buildContentDeliveryMeta;
exports.normalizeCompanyProfileAnswers = normalizeCompanyProfileAnswers;
exports.computeCompanyProfileQuote = computeCompanyProfileQuote;
exports.COMPANY_PROFILE_SERVICE_ID = 'company-profile';
exports.PRICING_RULE_VERSION = 'company-profile-v1.1';
exports.DEFAULT_COMPANY_PROFILE_PRICING = {
    version: exports.PRICING_RULE_VERSION,
    promotionEnabled: true,
    promotionDiscountSAR: 140,
    tiers: [
        { id: '1-4', label: '1–4', min: 1, max: 4, standardBaseSAR: 490 },
        { id: '5-8', label: '5–8', min: 5, max: 8, standardBaseSAR: 790 },
        { id: '9-12', label: '9–12', min: 9, max: 12, standardBaseSAR: 1090 },
        { id: '13-16', label: '13–16', min: 13, max: 16, standardBaseSAR: 1390 },
        { id: '17+', label: '17+', min: 17, max: null, standardBaseSAR: 1390 },
    ],
    overage: { fromPage: 17, baseStandardSAR: 1390, perPageSAR: 75 },
    rates: {
        rewriteOnePerPage: 25,
        writeOnePerPage: 45,
        translatePerPage: 35,
        rewriteBothPerPage: 50,
        writeBothPerPage: 90,
        bilingualDesignPercent: 50,
        identityBasicSAR: 150,
        editableAiSAR: 150,
    },
};
function asInt(v) {
    if (v === undefined || v === null || v === '')
        return null;
    const n = typeof v === 'number' ? v : Number(String(v).trim());
    if (!Number.isFinite(n))
        return null;
    return Math.trunc(n);
}
function roundSAR(n) {
    return Math.round(n);
}
function parsePricingConfig(raw) {
    if (!raw || typeof raw !== 'object')
        return { ...exports.DEFAULT_COMPANY_PROFILE_PRICING };
    const c = raw;
    return {
        ...exports.DEFAULT_COMPANY_PROFILE_PRICING,
        ...c,
        tiers: Array.isArray(c.tiers) && c.tiers.length ? c.tiers : exports.DEFAULT_COMPANY_PROFILE_PRICING.tiers,
        overage: { ...exports.DEFAULT_COMPANY_PROFILE_PRICING.overage, ...(c.overage || {}) },
        rates: { ...exports.DEFAULT_COMPANY_PROFILE_PRICING.rates, ...(c.rates || {}) },
        promotionEnabled: typeof c.promotionEnabled === 'boolean'
            ? c.promotionEnabled
            : exports.DEFAULT_COMPANY_PROFILE_PRICING.promotionEnabled,
    };
}
function standardBaseForPages(pages, config) {
    if (pages >= config.overage.fromPage) {
        return config.overage.baseStandardSAR + config.overage.perPageSAR * (pages - 16);
    }
    const tier = config.tiers.find((t) => t.max != null && pages >= t.min && pages <= t.max);
    if (!tier)
        throw new Error('لا يمكن تحديد شريحة الصفحات');
    return tier.standardBaseSAR;
}
/** Active Step 02 content-prep value (language-scoped). Used by showIf alias `content_preparation`. */
function getActiveContentPreparation(answers) {
    const language = String(answers.language || '');
    if (language === 'both')
        return String(answers.content_preparation_both || '');
    if (language === 'ar' || language === 'en') {
        return String(answers.content_preparation_one || '');
    }
    return '';
}
exports.CONTENT_PREP_READY = [
    'ready_one',
    'ready_both',
    'ready_one_translate',
];
exports.CONTENT_PREP_REWRITE = ['rewrite_one', 'rewrite_both'];
exports.CONTENT_PREP_WRITE = ['write_one', 'write_both'];
function getContentFlowKind(answers) {
    const prep = getActiveContentPreparation(answers);
    if (exports.CONTENT_PREP_READY.includes(prep))
        return 'ready';
    if (exports.CONTENT_PREP_REWRITE.includes(prep))
        return 'rewrite';
    if (exports.CONTENT_PREP_WRITE.includes(prep))
        return 'write';
    return '';
}
/** Brief fields required only on the write-new-content path (matches live Admin write workflow). */
exports.WRITE_PATH_REQUIRED_BRIEF_IDS = [
    'company_overview',
    'offerings',
    'vision',
    'mission',
    'values',
    'differentiators',
    'clients_partners',
    'profile_goal',
    'target_audience',
];
exports.OPTIONAL_BRIEF_COLLAPSIBLE_IDS = [
    'company_overview',
    'offerings',
    'vision',
    'mission',
    'values',
    'differentiators',
    'portfolio_summary',
    'clients_partners',
    'certifications',
    'profile_goal',
    'target_audience',
];
function buildContentDeliveryMeta(answers) {
    if (String(answers.content_file_later || '') !== 'yes')
        return null;
    const flow = getContentFlowKind(answers);
    if (flow !== 'ready' && flow !== 'rewrite')
        return null;
    const language = String(answers.language || '');
    const kind = flow === 'rewrite' ? 'draft' : 'final';
    const langLabel = language === 'both'
        ? 'العربية والإنجليزية'
        : language === 'en'
            ? 'الإنجليزية'
            : language === 'ar'
                ? 'العربية'
                : language || 'غير محدد';
    const missingLabel = kind === 'draft'
        ? `مسودة المحتوى (${langLabel})`
        : `المحتوى النهائي (${langLabel})`;
    const sourceLanguage = getActiveContentPreparation(answers) === 'ready_one_translate'
        ? String(answers.source_language || '') || undefined
        : undefined;
    return {
        status: 'awaiting_content',
        kind,
        language,
        ...(sourceLanguage ? { sourceLanguage } : {}),
        missingLabel,
        productionStartedAt: null,
        productionEligible: false,
        updatedAt: new Date().toISOString(),
    };
}
/**
 * Drop incompatible / hidden content fields so ar and en quote identically
 * for the same visible options, and bilingual leftovers cannot affect pricing.
 */
function normalizeCompanyProfileAnswers(answers) {
    const language = String(answers.language || '');
    const out = { ...answers };
    // Ambiguous legacy key must never override the language-scoped fields
    delete out.content_preparation;
    // Exact page count removed — ignore any stale client/hidden value
    delete out.exact_pages;
    delete out.express_approval_status;
    delete out.express_fee_sar;
    delete out.express_fee;
    delete out.expressFeeSAR;
    const trustedExpress = out.__expressQuote;
    const hasApprovedExpress = trustedExpress &&
        typeof trustedExpress === 'object' &&
        !Array.isArray(trustedExpress) &&
        String(trustedExpress.status || '') === 'approved';
    if (!hasApprovedExpress) {
        delete out.__expressQuote;
    }
    if (language === 'both') {
        out.content_preparation_one = '';
        if (String(out.content_preparation_both || '') !== 'ready_one_translate') {
            out.source_language = '';
        }
    }
    else if (language === 'ar' || language === 'en') {
        out.content_preparation_both = '';
        out.source_language = '';
    }
    else {
        out.content_preparation_one = '';
        out.content_preparation_both = '';
        out.source_language = '';
    }
    const flow = getContentFlowKind(out);
    if (flow === 'write' || !flow) {
        out.content_file_later = 'no';
    }
    return out;
}
function computeCompanyProfileQuote(answersInput, configInput) {
    const answers = normalizeCompanyProfileAnswers(answersInput || {});
    const config = parsePricingConfig(configInput);
    const tierId = String(answers.page_tier || '');
    const tier = config.tiers.find((t) => t.id === tierId);
    if (!tier)
        return { ok: false, message: 'يرجى اختيار شريحة عدد الصفحات' };
    // Preliminary content pages = tier minimum only (ignore any client exact_pages)
    const pages = tier.min;
    const language = String(answers.language || '');
    if (!['ar', 'en', 'both'].includes(language)) {
        return { ok: false, message: 'يرجى اختيار لغة البروفايل' };
    }
    // Language-scoped only — never mix one-language and bilingual content paths
    const contentPrep = String(language === 'both' ? answers.content_preparation_both || '' : answers.content_preparation_one || '');
    const singleOpts = ['ready_one', 'rewrite_one', 'write_one'];
    const bothOpts = ['ready_both', 'ready_one_translate', 'rewrite_both', 'write_both'];
    if (language === 'both') {
        if (!bothOpts.includes(contentPrep)) {
            return { ok: false, message: 'يرجى اختيار طريقة إعداد المحتوى للنسختين' };
        }
    }
    else if (!singleOpts.includes(contentPrep)) {
        return { ok: false, message: 'يرجى اختيار طريقة إعداد المحتوى' };
    }
    if (contentPrep === 'ready_one_translate') {
        const src = String(answers.source_language || '');
        if (!['ar', 'en'].includes(src)) {
            return { ok: false, message: 'يرجى تحديد لغة المحتوى الأصلي للترجمة' };
        }
    }
    const identity = String(answers.visual_identity || '');
    if (!['ready', 'basic', 'full_brand'].includes(identity)) {
        return { ok: false, message: 'يرجى تحديد حالة الهوية البصرية' };
    }
    const deliverables = String(answers.deliverables || '');
    if (!['pdf', 'editable'].includes(deliverables)) {
        return { ok: false, message: 'يرجى اختيار ملفات التسليم النهائية' };
    }
    const delivery = String(answers.delivery_speed || '');
    if (!['standard', 'rush'].includes(delivery)) {
        return { ok: false, message: 'يرجى اختيار سرعة التسليم' };
    }
    // Express fee/approval must NEVER come from customer answers.
    // Only a future server-side approved quote (answers.__expressQuote from trusted merge) may apply.
    let expressFeeSAR = 0;
    let blockCheckout;
    // full_brand: no automatic identity fee; profile/other charges stay; answer is saved with the order.
    if (delivery === 'rush') {
        const trusted = answers.__expressQuote;
        const quote = trusted && typeof trusted === 'object' && !Array.isArray(trusted)
            ? trusted
            : null;
        const approved = quote && String(quote.status || '') === 'approved';
        const fee = quote ? asInt(quote.feeSAR) : null;
        if (!approved || fee == null || fee < 0) {
            blockCheckout =
                'التسليم العاجل يتطلب عرض سعر معتمداً من حاسبة الطلبات المستعجلة مع موافقة الفريق. لا يمكن إتمام الدفع حتى الاعتماد.';
            expressFeeSAR = 0;
        }
        else {
            expressFeeSAR = fee;
        }
    }
    // Tier design price unchanged; 17+ uses formula at tier minimum
    const baseStandardSAR = standardBaseForPages(pages, config);
    const baseActiveSAR = config.promotionEnabled
        ? Math.max(0, baseStandardSAR - config.promotionDiscountSAR)
        : baseStandardSAR;
    const bilingualDesignSAR = language === 'both'
        ? roundSAR((baseActiveSAR * config.rates.bilingualDesignPercent) / 100)
        : 0;
    let contentSAR = 0;
    let translationDisplaySAR = 0;
    const r = config.rates;
    switch (contentPrep) {
        case 'ready_one':
        case 'ready_both':
            contentSAR = 0;
            break;
        case 'rewrite_one':
            contentSAR = r.rewriteOnePerPage * pages;
            break;
        case 'write_one':
            contentSAR = r.writeOnePerPage * pages;
            break;
        case 'ready_one_translate':
            contentSAR = r.translatePerPage * pages;
            translationDisplaySAR = contentSAR;
            break;
        case 'rewrite_both':
            contentSAR = r.rewriteBothPerPage * pages;
            break;
        case 'write_both':
            contentSAR = r.writeBothPerPage * pages;
            break;
    }
    const identitySAR = identity === 'basic' ? r.identityBasicSAR : 0;
    const deliverableSAR = deliverables === 'editable' ? r.editableAiSAR : 0;
    const pretaxSubtotalSAR = baseActiveSAR + bilingualDesignSAR + contentSAR + identitySAR + deliverableSAR;
    const pretaxTotalSAR = pretaxSubtotalSAR + expressFeeSAR;
    const lines = [
        {
            key: 'base',
            label: config.promotionEnabled
                ? `تصميم أساسي تقديري (عرض الإطلاق — شريحة ${tier.label})`
                : `تصميم أساسي تقديري (شريحة ${tier.label})`,
            amountSAR: baseActiveSAR,
        },
    ];
    if (config.promotionEnabled) {
        lines.push({
            key: 'base_standard',
            label: 'السعر الأساسي القياسي (قبل العرض)',
            amountSAR: baseStandardSAR,
        });
        lines.push({
            key: 'promo_discount',
            label: 'خصم عرض الإطلاق',
            amountSAR: -(baseStandardSAR - baseActiveSAR),
        });
    }
    if (bilingualDesignSAR) {
        lines.push({
            key: 'bilingual_design',
            label: 'تصميم النسخة الثانية من اللغة (+50%) — تقديري',
            amountSAR: bilingualDesignSAR,
        });
    }
    if (contentSAR) {
        lines.push({
            key: 'content',
            label: contentPrep === 'ready_one_translate'
                ? `ترجمة المحتوى (تقديري × ${pages} صفحات حد أدنى للشريحة)`
                : `إعداد/كتابة المحتوى (تقديري × ${pages} صفحات حد أدنى للشريحة)`,
            amountSAR: contentSAR,
        });
    }
    if (identitySAR) {
        lines.push({ key: 'identity', label: 'تنسيق الألوان والخطوط مع الشعار', amountSAR: identitySAR });
    }
    if (deliverableSAR) {
        lines.push({
            key: 'editable_ai',
            label: 'ملف مصدر Adobe Illustrator (.ai)',
            amountSAR: deliverableSAR,
        });
    }
    if (expressFeeSAR) {
        lines.push({ key: 'express', label: 'رسوم التسليم العاجل (معتمدة)', amountSAR: expressFeeSAR });
    }
    lines.push({
        key: 'preliminary_note',
        label: 'يبدأ من',
        amountSAR: 0,
    });
    return {
        ok: true,
        pricingRuleVersion: config.version,
        promotionEnabled: config.promotionEnabled,
        preliminaryPages: pages,
        exactPages: pages,
        pageTierId: tierId,
        pageTierLabel: tier.label,
        isPreliminary: true,
        baseStandardSAR,
        baseActiveSAR,
        bilingualDesignSAR,
        contentSAR,
        translationDisplaySAR,
        identitySAR,
        deliverableSAR,
        expressFeeSAR,
        pretaxSubtotalSAR,
        pretaxTotalSAR,
        lines,
        blockCheckout,
    };
}
/** Arabic FormDefinition v1.1 for company-profile */
exports.COMPANY_PROFILE_FORM_V11 = {
    version: 2,
    stepLabels: [
        'بيانات الشركة والتواصل',
        'إعداد البروفايل والتسعير',
        'محتوى البروفايل',
        'الملفات والمراجع',
        'المراجعة والسلة',
    ],
    guaranteesTitle: 'ضمانات تصميم بروفايل الشركة',
    guarantees: [
        {
            icon: '🔄',
            title: 'جولتان من التعديلات التصميمية',
            desc: 'مشمول ضمن النطاق الأساسي؛ أي جولات إضافية أو تغيير نطاق يُسعَّر بشكل منفصل.',
        },
        {
            icon: '⏱️',
            title: 'تسليم قياسي 3–5 أيام عمل',
            desc: 'يبدأ العدّ من يوم العمل التالي بعد اعتماد النطاق النهائي والدفع واستلام المحتوى/الأصول الصالحة.',
        },
        {
            icon: '📋',
            title: 'تسعير يبدأ من',
            desc: 'الأسعار المعروضة «تبدأ من» حسب شريحة الصفحات.',
        },
        {
            icon: '📁',
            title: 'PDF عالي الجودة ضمن الباقة',
            desc: 'ملف المصدر .ai اختياري برسوم إضافية واضحة — وليس مجاناً دائماً.',
        },
    ],
    sections: [
        {
            id: 'company-contact',
            step: '01',
            icon: '🏢',
            title: 'بيانات الشركة والتواصل',
            desc: 'معلومات أساسية بدون تأثير على السعر',
            fields: [
                {
                    id: 'company_name',
                    type: 'text',
                    label: 'ما اسم شركتك أو علامتك التجارية؟',
                    outputKey: 'اسم الشركة / البراند',
                    required: true,
                    icon: '🏷️',
                },
                {
                    id: 'country',
                    type: 'select',
                    label: 'في أي دولة يقع مقر شركتك؟',
                    outputKey: 'الدولة',
                    required: true,
                    options: [
                        { value: 'السعودية', label: 'السعودية' },
                        { value: 'الإمارات', label: 'الإمارات' },
                        { value: 'مصر', label: 'مصر' },
                        { value: 'الكويت', label: 'الكويت' },
                        { value: 'قطر', label: 'قطر' },
                        { value: 'البحرين', label: 'البحرين' },
                        { value: 'عمان', label: 'عمان' },
                        { value: 'الأردن', label: 'الأردن' },
                        { value: 'أخرى', label: 'أخرى' },
                    ],
                },
                {
                    id: 'company_name_ar',
                    type: 'text',
                    label: 'اسم الشركة بالعربية (إن وجد)',
                    outputKey: 'اسم الشركة بالعربي',
                    required: false,
                },
                {
                    id: 'company_name_en',
                    type: 'text',
                    label: 'اسم الشركة بالإنجليزية (إن وجد)',
                    outputKey: 'اسم الشركة بالإنجليزي',
                    required: false,
                },
                {
                    id: 'industry',
                    type: 'text',
                    label: 'ما مجال نشاط شركتك؟',
                    outputKey: 'مجال النشاط',
                    required: true,
                },
                {
                    id: 'founded_year',
                    type: 'text',
                    label: 'سنة تأسيس الشركة',
                    outputKey: 'سنة التأسيس',
                    required: false,
                    placeholder: 'مثال: 2019',
                },
                {
                    id: 'city',
                    type: 'text',
                    label: 'مدينة المقر الرئيسي',
                    outputKey: 'المدينة',
                    required: false,
                },
                {
                    id: 'digital_presence_type',
                    type: 'radio',
                    label: 'هل تمتلك شركتك موقعًا إلكترونيًا أو حسابات على وسائل التواصل الاجتماعي؟',
                    outputKey: 'الحضور الرقمي',
                    required: true,
                    options: [
                        {
                            value: 'both',
                            label: 'نعم، لدي موقع إلكتروني وحسابات تواصل اجتماعي',
                        },
                        { value: 'website_only', label: 'لدي موقع إلكتروني فقط' },
                        { value: 'social_only', label: 'لدي حسابات تواصل اجتماعي فقط' },
                        { value: 'none', label: 'لا، ليس لدي أي منهما حاليًا' },
                    ],
                },
                {
                    id: 'website_link_later',
                    type: 'checkbox',
                    label: 'تأجيل رابط الموقع',
                    outputKey: 'رابط الموقع لاحقًا',
                    required: false,
                    placeholder: 'سأضيف الرابط لاحقًا',
                    showIf: { field: 'digital_presence_type', equals: ['both', 'website_only'] },
                },
                {
                    id: 'website_url',
                    type: 'text',
                    label: 'رابط الموقع الإلكتروني',
                    outputKey: 'الموقع الإلكتروني',
                    required: false,
                    placeholder: 'https://',
                    showIf: { field: 'digital_presence_type', equals: ['both', 'website_only'] },
                },
                {
                    id: 'social_links_later',
                    type: 'checkbox',
                    label: 'تأجيل روابط التواصل',
                    outputKey: 'روابط التواصل لاحقًا',
                    required: false,
                    placeholder: 'سأضيف الرابط لاحقًا',
                    showIf: { field: 'digital_presence_type', equals: ['both', 'social_only'] },
                },
                {
                    id: 'social_media_urls',
                    type: 'url_list',
                    label: 'روابط حسابات التواصل الاجتماعي',
                    outputKey: 'حسابات السوشيال',
                    required: false,
                    placeholder: 'https://',
                    addButtonLabel: 'إضافة رابط +',
                    showIf: { field: 'digital_presence_type', equals: ['both', 'social_only'] },
                },
                {
                    id: 'preferred_contact',
                    type: 'select',
                    label: 'طريقة التواصل المفضلة',
                    outputKey: 'طريقة التواصل المفضلة',
                    required: true,
                    defaultValue: 'واتساب',
                    options: [
                        { value: 'واتساب', label: 'واتساب' },
                        { value: 'هاتف', label: 'هاتف' },
                        { value: 'بريد إلكتروني', label: 'بريد إلكتروني' },
                    ],
                },
                {
                    id: 'contact_details',
                    type: 'text',
                    label: 'بيانات التواصل لطريقة التواصل المختارة',
                    outputKey: 'بيانات التواصل',
                    required: true,
                    placeholder: 'رقم الجوال أو البريد الإلكتروني',
                },
            ],
        },
        {
            id: 'config-pricing',
            step: '02',
            icon: '💰',
            title: 'إعداد البروفايل والتسعير التقديري',
            desc: 'الأسعار المعروضة «تبدأ من» وفق الحد الأدنى لشريحة الصفحات',
            fields: [
                {
                    id: 'page_tier',
                    type: 'select',
                    label: 'ما نطاق عدد الصفحات المتوقع لبروفايل الشركة؟ (يشمل الغلاف والصفحة الخلفية)',
                    outputKey: 'شريحة الصفحات',
                    required: true,
                    options: [
                        { value: '1-4', label: '1–4 صفحات' },
                        { value: '5-8', label: '5–8 صفحات' },
                        { value: '9-12', label: '9–12 صفحات' },
                        { value: '13-16', label: '13–16 صفحات' },
                        { value: '17+', label: '17 صفحة فأكثر' },
                    ],
                },
                {
                    id: 'language',
                    type: 'select',
                    label: 'بأي لغة تريد تصميم البروفايل؟',
                    outputKey: 'لغة البروفايل',
                    required: true,
                    options: [
                        { value: 'ar', label: 'العربية فقط' },
                        { value: 'en', label: 'الإنجليزية فقط' },
                        { value: 'both', label: 'العربية والإنجليزية (نسختان منفصلتان)' },
                    ],
                },
                {
                    id: 'content_preparation_one',
                    type: 'select',
                    label: 'كيف سيتم إعداد محتوى البروفايل؟',
                    outputKey: 'إعداد المحتوى (لغة واحدة)',
                    required: true,
                    showIf: { field: 'language', equals: ['ar', 'en'] },
                    options: [
                        {
                            value: 'ready_one',
                            label: 'سأوفّر محتوى نهائياً باللغة المختارة (بدون رسوم محتوى)',
                        },
                        {
                            value: 'rewrite_one',
                            label: 'لدي مسودة؛ أريد إعادة صياغة وتنظيم (من 25 ر.س × الحد الأدنى لشريحة الصفحات)',
                        },
                        {
                            value: 'write_one',
                            label: 'أريد كتابة المحتوى من معلومات الشركة (من 45 ر.س × الحد الأدنى لشريحة الصفحات)',
                        },
                    ],
                },
                {
                    id: 'content_preparation_both',
                    type: 'select',
                    label: 'من سيوفّر محتوى النسختين (عربي + إنجليزي)؟',
                    outputKey: 'إعداد المحتوى (لغتان)',
                    required: true,
                    showIf: { field: 'language', equals: 'both' },
                    options: [
                        {
                            value: 'ready_both',
                            label: 'سأوفّر محتوى نهائياً بالعربي والإنجليزي (بدون رسوم محتوى/ترجمة)',
                        },
                        {
                            value: 'ready_one_translate',
                            label: 'لدي محتوى نهائي بلغة واحدة؛ كوبالت تترجم للأخرى (من 35 ر.س × الحد الأدنى للشريحة)',
                        },
                        {
                            value: 'rewrite_both',
                            label: 'لدي مسودات باللغتين؛ كوبالت تعيد الصياغة (من 50 ر.س × الحد الأدنى للشريحة)',
                        },
                        {
                            value: 'write_both',
                            label: 'كوبالت تكتب المحتوى بالعربي والإنجليزي (من 90 ر.س × الحد الأدنى للشريحة)',
                        },
                    ],
                },
                {
                    id: 'source_language',
                    type: 'select',
                    label: 'ما لغة المحتوى النهائي الأصلي المطلوب ترجمته؟',
                    outputKey: 'لغة المصدر للترجمة',
                    required: true,
                    showIf: { field: 'content_preparation_both', equals: 'ready_one_translate' },
                    options: [
                        { value: 'ar', label: 'عربي — تُترجم إلى الإنجليزي' },
                        { value: 'en', label: 'إنجليزي — تُترجم إلى العربي' },
                    ],
                },
                {
                    id: 'visual_identity',
                    type: 'select',
                    label: 'هل لديك هوية بصرية جاهزة لاستخدامها في البروفايل؟',
                    outputKey: 'حالة الهوية البصرية',
                    required: true,
                    options: [
                        { value: 'ready', label: 'نعم — شعار وألوان وخطوط معتمدة (بدون رسوم إضافية)' },
                        {
                            value: 'basic',
                            label: 'لدي شعار وأحتاج تنسيق ألوان وخطوط للبروفايل (+150 ر.س)',
                        },
                        {
                            value: 'full_brand',
                            label: 'أحتاج هوية بصرية كاملة (خدمة منفصلة — لا تُسعَّر تلقائياً هنا)',
                        },
                    ],
                },
                {
                    id: 'brand_assets',
                    type: 'file',
                    label: 'ارفع ملفات الهوية البصرية إن وُجدت',
                    outputKey: 'ملفات الهوية',
                    multiple: true,
                    required: false,
                    showIf: { field: 'visual_identity', equals: 'ready' },
                },
                {
                    id: 'deliverables',
                    type: 'select',
                    label: 'ما الملفات النهائية التي تريد استلامها؟',
                    outputKey: 'ملفات التسليم',
                    required: true,
                    options: [
                        { value: 'pdf', label: 'ملفات PDF عالية الجودة للعرض والطباعة (مشمولة)' },
                        {
                            value: 'editable',
                            label: 'PDF + ملف مصدر Adobe Illustrator (.ai) فقط (+150 ر.س)',
                        },
                    ],
                },
                {
                    id: 'delivery_speed',
                    type: 'select',
                    label: 'متى تحتاج استلام البروفايل؟',
                    outputKey: 'سرعة التسليم',
                    required: true,
                    defaultValue: 'standard',
                    options: [
                        {
                            value: 'standard',
                            label: 'تسليم قياسي — 3 إلى 5 أيام عمل (بدون رسوم إضافية)',
                        },
                        // rush temporarily hidden until express approval flow is available
                    ],
                },
            ],
        },
        {
            id: 'profile-content',
            step: '03',
            icon: '📝',
            title: 'محتوى البروفايل',
            desc: 'حسب اختيار إعداد المحتوى في الخطوة 2 — لا يغيّر السعر مباشرة',
            fields: [
                {
                    id: 'final_copy_file',
                    type: 'file',
                    label: 'أرفق ملف المحتوى',
                    outputKey: 'ملف المحتوى',
                    multiple: true,
                    required: false,
                    showIf: {
                        field: 'content_preparation',
                        equals: [
                            'ready_one',
                            'ready_both',
                            'ready_one_translate',
                            'rewrite_one',
                            'rewrite_both',
                            'write_one',
                            'write_both',
                        ],
                    },
                },
                {
                    id: 'content_file_later',
                    type: 'checkbox',
                    label: 'سأوفر الملف لاحقًا',
                    outputKey: 'تأجيل ملف المحتوى',
                    required: false,
                    placeholder: 'سأوفر الملف لاحقًا',
                    showIf: {
                        field: 'content_preparation',
                        equals: [
                            'ready_one',
                            'ready_both',
                            'ready_one_translate',
                            'rewrite_one',
                            'rewrite_both',
                        ],
                    },
                },
                {
                    id: 'content_instructions',
                    type: 'textarea',
                    label: 'تعليمات إضافية (اختياري)',
                    outputKey: 'تعليمات المحتوى',
                    required: false,
                    rows: 3,
                    showIf: {
                        field: 'content_preparation',
                        equals: [
                            'ready_one',
                            'ready_both',
                            'ready_one_translate',
                            'rewrite_one',
                            'rewrite_both',
                        ],
                    },
                },
                {
                    id: 'company_overview',
                    type: 'textarea',
                    label: 'قدّم نبذة مختصرة عن شركتك',
                    outputKey: 'نبذة عن الشركة',
                    required: false,
                    rows: 3,
                },
                {
                    id: 'offerings',
                    type: 'textarea',
                    label: 'ما الخدمات أو المنتجات التي تقدمها شركتك؟',
                    outputKey: 'الخدمات / المنتجات',
                    required: false,
                    rows: 3,
                },
                {
                    id: 'vision',
                    type: 'text',
                    label: 'ما رؤية شركتك؟',
                    outputKey: 'الرؤية',
                    required: false,
                },
                {
                    id: 'mission',
                    type: 'text',
                    label: 'ما رسالة شركتك؟',
                    outputKey: 'الرسالة',
                    required: false,
                },
                {
                    id: 'values',
                    type: 'text',
                    label: 'ما القيم الأساسية لشركتك؟',
                    outputKey: 'القيم',
                    required: false,
                },
                {
                    id: 'differentiators',
                    type: 'textarea',
                    label: 'لماذا يختار العملاء شركتك دون المنافسين؟',
                    outputKey: 'لماذا يختارونكم',
                    required: false,
                    rows: 3,
                },
                {
                    id: 'portfolio_summary',
                    type: 'textarea',
                    label: 'أبرز المشاريع أو الأعمال السابقة التي تود إبرازها',
                    outputKey: 'أبرز المشاريع',
                    required: false,
                    rows: 3,
                },
                {
                    id: 'clients_partners',
                    type: 'text',
                    label: 'أبرز العملاء أو الشركاء',
                    outputKey: 'العملاء / الشركاء',
                    required: false,
                },
                {
                    id: 'certifications',
                    type: 'text',
                    label: 'شهادات أو اعتمادات تود إبرازها',
                    outputKey: 'الشهادات',
                    required: false,
                },
                {
                    id: 'profile_goal',
                    type: 'select',
                    label: 'ما الهدف الرئيسي من بروفايل الشركة؟',
                    outputKey: 'هدف البروفايل',
                    required: false,
                    options: [
                        { value: 'تعريف بالشركة', label: 'تعريف بالشركة' },
                        { value: 'جذب عملاء جدد', label: 'جذب عملاء جدد' },
                        { value: 'تقديم مناقصات', label: 'تقديم مناقصات' },
                        { value: 'جذب شركاء أو مستثمرين', label: 'جذب شركاء أو مستثمرين' },
                        { value: 'أخرى', label: 'أخرى' },
                    ],
                },
                {
                    id: 'target_audience',
                    type: 'multichip',
                    label: 'من الجمهور المستهدف؟',
                    outputKey: 'الجمهور المستهدف',
                    required: false,
                    options: [
                        { value: 'شركات', label: 'شركات' },
                        { value: 'أفراد', label: 'أفراد' },
                        { value: 'جهات حكومية', label: 'جهات حكومية' },
                        { value: 'مستثمرون', label: 'مستثمرون' },
                        { value: 'شركاء', label: 'شركاء' },
                        { value: 'أخرى', label: 'أخرى' },
                    ],
                },
            ],
        },
        {
            id: 'files-refs',
            step: '04',
            icon: '📁',
            title: 'الملفات والمراجع الإبداعية',
            desc: 'الصور والملفات الاختيارية لا تمنع إتمام الطلب؛ ملف المحتوى يُرفع في الخطوة 3',
            fields: [
                {
                    id: 'logo_file',
                    type: 'file',
                    label: 'ارفع شعار الشركة',
                    outputKey: 'الشعار',
                    multiple: true,
                    required: false,
                    showIf: { field: 'visual_identity', equals: ['ready', 'basic'] },
                },
                {
                    id: 'company_images',
                    type: 'file',
                    label: 'صور الشركة / المشاريع / المنتجات',
                    outputKey: 'صور الشركة',
                    multiple: true,
                    required: false,
                },
                {
                    id: 'portfolio_files',
                    type: 'file',
                    label: 'أمثلة من مشاريع سابقة',
                    outputKey: 'ملفات المشاريع',
                    multiple: true,
                    required: false,
                },
                {
                    id: 'client_logos',
                    type: 'file',
                    label: 'شعارات العملاء أو الشركاء',
                    outputKey: 'شعارات العملاء',
                    multiple: true,
                    required: false,
                },
                {
                    id: 'certificate_files',
                    type: 'file',
                    label: 'ملفات الشهادات والاعتمادات',
                    outputKey: 'ملفات الشهادات',
                    multiple: true,
                    required: false,
                },
                {
                    id: 'existing_profile',
                    type: 'yesno',
                    label: 'هل لديك بروفايل سابق يمكن استخدامه كمرجع؟',
                    outputKey: 'يوجد بروفايل سابق',
                    required: false,
                },
                {
                    id: 'existing_profile_file',
                    type: 'file',
                    label: 'ارفع البروفايل السابق',
                    outputKey: 'ملف البروفايل السابق',
                    multiple: true,
                    required: false,
                    showIf: { field: 'existing_profile', equals: 'yes' },
                },
                {
                    id: 'design_references',
                    type: 'url_list',
                    label: 'روابط لتصاميم بروفايل تعجبك',
                    outputKey: 'مراجع تصميم',
                    required: false,
                    placeholder: 'https://',
                },
                {
                    id: 'design_notes',
                    type: 'textarea',
                    label: 'ملاحظات أو تفضيلات تصميم إضافية',
                    outputKey: 'ملاحظات التصميم',
                    required: false,
                    rows: 3,
                },
            ],
        },
        {
            id: 'review',
            step: '05',
            icon: '✅',
            title: 'المراجعة وإضافة للسلة',
            desc: 'راجع الملخص ثم أضف الطلب للسلة.',
            fields: [
                {
                    id: 'review_ack',
                    type: 'yesno',
                    label: 'أقرّ بأن المبلغ المعروض «الاجمالي» وفق الخيارات المحددة',
                    outputKey: 'إقرار أن السعر يبدأ من',
                    required: true,
                },
            ],
        },
    ],
};
