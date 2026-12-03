"use strict";
/**
 * Logo Design service — dynamic pricing v1.1 (spec).
 * Minimum package: TWO concepts. No one-concept package. No in-page rush fee.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.LOGO_DESIGN_FORM_V1 = exports.DEFAULT_LOGO_DESIGN_PRICING = exports.LOGO_DESIGN_PRICING_VERSION = exports.LOGO_DESIGN_SERVICE_ID = void 0;
exports.parseLogoDesignPricingConfig = parseLogoDesignPricingConfig;
exports.normalizeLogoDesignAnswers = normalizeLogoDesignAnswers;
exports.getLogoPackage = getLogoPackage;
exports.computeLogoDesignQuote = computeLogoDesignQuote;
exports.validateLogoDesignAnswers = validateLogoDesignAnswers;
exports.buildLogoDesignDeliveryMeta = buildLogoDesignDeliveryMeta;
exports.buildLogoDesignTermsSnapshot = buildLogoDesignTermsSnapshot;
exports.LOGO_DESIGN_SERVICE_ID = 'logo-design';
exports.LOGO_DESIGN_PRICING_VERSION = 'logo-design-v1.1';
exports.DEFAULT_LOGO_DESIGN_PRICING = {
    version: exports.LOGO_DESIGN_PRICING_VERSION,
    promotionEnabled: true,
    separateLanguageVersionsSAR: 150,
    miniLogoUsageGuideSAR: 149,
    defaultPackageId: 'logo_2_concepts',
    rushCalculatorPath: '/#calculatorSection',
    packages: {
        logo_2_concepts: {
            id: 'logo_2_concepts',
            labelAr: 'مفهومان مستقلان — شعار نهائي واحد',
            regularSAR: 899,
            launchSAR: 649,
            concepts: 2,
            includedRevisions: 3,
            extraRevisionSAR: 100,
            deliveryDaysAr: '6–8 أيام عمل',
        },
        logo_3_concepts: {
            id: 'logo_3_concepts',
            labelAr: 'ثلاثة مفاهيم مستقلة — شعار نهائي واحد',
            regularSAR: 1199,
            launchSAR: 899,
            concepts: 3,
            includedRevisions: 4,
            extraRevisionSAR: 125,
            deliveryDaysAr: '8–10 أيام عمل',
        },
    },
};
function asInt(v) {
    const n = typeof v === 'number' ? v : parseInt(String(v ?? ''), 10);
    return Number.isFinite(n) ? n : null;
}
function asMoney(v, fallback) {
    const n = typeof v === 'number' ? v : parseFloat(String(v ?? ''));
    return Number.isFinite(n) ? n : fallback;
}
function roundSAR(n) {
    return Math.round(n * 100) / 100;
}
function parseLogoDesignPricingConfig(raw) {
    if (!raw || typeof raw !== 'object')
        return structuredClone(exports.DEFAULT_LOGO_DESIGN_PRICING);
    const c = raw;
    const defaults = exports.DEFAULT_LOGO_DESIGN_PRICING;
    const packages = {
        logo_2_concepts: {
            ...defaults.packages.logo_2_concepts,
            ...(c.packages?.logo_2_concepts || {}),
            id: 'logo_2_concepts',
        },
        logo_3_concepts: {
            ...defaults.packages.logo_3_concepts,
            ...(c.packages?.logo_3_concepts || {}),
            id: 'logo_3_concepts',
        },
    };
    const defaultPackageId = c.defaultPackageId === 'logo_3_concepts' ? 'logo_3_concepts' : 'logo_2_concepts';
    return {
        version: String(c.version || defaults.version),
        promotionEnabled: typeof c.promotionEnabled === 'boolean' ? c.promotionEnabled : defaults.promotionEnabled,
        separateLanguageVersionsSAR: asMoney(c.separateLanguageVersionsSAR, defaults.separateLanguageVersionsSAR),
        miniLogoUsageGuideSAR: asMoney(c.miniLogoUsageGuideSAR, defaults.miniLogoUsageGuideSAR),
        packages,
        defaultPackageId,
        rushCalculatorPath: String(c.rushCalculatorPath || defaults.rushCalculatorPath),
    };
}
function normalizeLogoDesignAnswers(answers) {
    const out = { ...answers };
    if (!out.concept_package)
        out.concept_package = 'logo_2_concepts';
    if (String(out.concept_package) !== 'logo_2_concepts' && String(out.concept_package) !== 'logo_3_concepts') {
        out.concept_package = 'logo_2_concepts';
    }
    if (String(out.slogan_in_logo || '') !== 'yes') {
        out.slogan_text = '';
    }
    if (String(out.has_existing_logo || '') !== 'yes') {
        out.existing_logo_file = [];
        out.existing_logo_later = 'no';
        out.logo_project_type = 'new';
        out.retain_existing_elements = [];
        out.retain_existing_notes = '';
    }
    else if (!String(out.logo_project_type || '').trim()) {
        out.logo_project_type = 'refresh';
    }
    if (String(out.logo_project_type || '') !== 'refresh') {
        out.retain_existing_elements = [];
        out.retain_existing_notes = '';
    }
    const lang = String(out.logo_name_language || '');
    if (lang === 'ar')
        out.brand_name_en = out.brand_name_en || '';
    if (lang === 'en')
        out.brand_name_ar = out.brand_name_ar || '';
    if (String(out.separate_language_versions || '') !== 'yes') {
        // keep names; only the paid flag is off
    }
    if (String(out.rush_requested || '') === 'yes') {
        // no in-page fee; rush handled elsewhere
    }
    const presence = String(out.digital_presence_type || '');
    if (presence !== 'both' && presence !== 'website_only') {
        out.website_url = '';
        out.website_link_later = 'no';
    }
    if (presence !== 'both' && presence !== 'social_only') {
        out.social_media_urls = [];
        out.social_links_later = 'no';
    }
    return out;
}
function getLogoPackage(packageId, config) {
    if (packageId === 'logo_3_concepts')
        return config.packages.logo_3_concepts;
    return config.packages.logo_2_concepts;
}
function computeLogoDesignQuote(answersInput, configInput) {
    const answers = normalizeLogoDesignAnswers(answersInput || {});
    const config = parseLogoDesignPricingConfig(configInput);
    const packageId = String(answers.concept_package || config.defaultPackageId);
    if (packageId !== 'logo_2_concepts' && packageId !== 'logo_3_concepts') {
        return { ok: false, message: 'يرجى اختيار باقة المفاهيم (مفهومان أو ثلاثة)' };
    }
    const pkg = getLogoPackage(packageId, config);
    const wantsSeparate = String(answers.separate_language_versions || '');
    if (!['yes', 'no'].includes(wantsSeparate)) {
        return { ok: false, message: 'يرجى تحديد هل تحتاج نسختين منفصلتين عربي/إنجليزي' };
    }
    if (wantsSeparate === 'yes') {
        const ar = String(answers.brand_name_ar || '').trim();
        const en = String(answers.brand_name_en || '').trim();
        if (!ar || !en) {
            return {
                ok: false,
                message: 'النسختان المنفصلتان تتطلبان الاسم العربي والاسم الإنجليزي معاً',
            };
        }
    }
    const wantsGuide = String(answers.mini_logo_usage_guide || '');
    if (!['yes', 'no'].includes(wantsGuide)) {
        return { ok: false, message: 'يرجى تحديد هل تحتاج دليل استخدام مختصر للشعار' };
    }
    const rush = String(answers.rush_requested || '');
    if (!['yes', 'no'].includes(rush)) {
        return { ok: false, message: 'يرجى تحديد هل تحتاج تسليماً مستعجلاً' };
    }
    let expressFeeSAR = 0;
    let blockCheckout;
    if (rush === 'yes') {
        const trusted = answers.__expressQuote;
        const quote = trusted && typeof trusted === 'object' && !Array.isArray(trusted)
            ? trusted
            : null;
        const approved = quote && String(quote.status || '') === 'approved';
        const fee = quote && typeof quote.feeSAR === 'number' ? quote.feeSAR : null;
        const tier = quote ? String(quote.tier || '') : '';
        // Logo: Normal + Fast only — never accept very_fast
        if (!approved || fee == null || fee < 0 || tier === 'very_fast') {
            blockCheckout = `التسليم المستعجل عبر حاسبة الطلبات المستعجلة المنفصلة (${config.rushCalculatorPath}) — لا تُحتسب رسوم عاجلة هنا. أعد الاختيار إلى «لا» لإتمام الطلب القياسي، أو أكمل العرض من الحاسبة.`;
            expressFeeSAR = 0;
        }
        else {
            expressFeeSAR = fee;
        }
    }
    const baseStandardSAR = pkg.regularSAR;
    const baseActiveSAR = config.promotionEnabled ? pkg.launchSAR : pkg.regularSAR;
    const languageVersionsAddOnSAR = wantsSeparate === 'yes' ? config.separateLanguageVersionsSAR : 0;
    const miniGuideAddOnSAR = wantsGuide === 'yes' ? config.miniLogoUsageGuideSAR : 0;
    const pretaxSubtotalSAR = roundSAR(baseActiveSAR + languageVersionsAddOnSAR + miniGuideAddOnSAR);
    const pretaxTotalSAR = roundSAR(pretaxSubtotalSAR + expressFeeSAR);
    const lines = [];
    if (config.promotionEnabled) {
        lines.push({
            key: 'base_standard',
            label: 'السعر الأساسي (قبل العرض)',
            amountSAR: baseStandardSAR,
        });
        lines.push({
            key: 'promo_discount',
            label: 'خصم عرض الإطلاق',
            amountSAR: -(baseStandardSAR - baseActiveSAR),
        });
    }
    lines.push({
        key: 'base',
        label: `${pkg.labelAr} (${pkg.concepts} مفاهيم · ${pkg.includedRevisions} تعديلات)`,
        amountSAR: baseActiveSAR,
    });
    if (languageVersionsAddOnSAR) {
        lines.push({
            key: 'separate_language_versions',
            label: 'نسختان منفصلتان عربي/إنجليزي',
            amountSAR: languageVersionsAddOnSAR,
        });
    }
    if (miniGuideAddOnSAR) {
        lines.push({
            key: 'mini_logo_usage_guide',
            label: 'دليل استخدام مختصر للشعار',
            amountSAR: miniGuideAddOnSAR,
        });
    }
    if (expressFeeSAR) {
        lines.push({
            key: 'express',
            label: 'رسوم أولوية التنفيذ (معتمدة)',
            amountSAR: expressFeeSAR,
        });
    }
    lines.push({ key: 'preliminary_note', label: 'الاجمالي', amountSAR: 0 });
    return {
        ok: true,
        pricingRuleVersion: config.version,
        promotionEnabled: config.promotionEnabled,
        isPreliminary: true,
        packageId,
        concepts: pkg.concepts,
        includedRevisions: pkg.includedRevisions,
        extraRevisionSAR: pkg.extraRevisionSAR,
        deliveryDaysAr: pkg.deliveryDaysAr,
        baseStandardSAR,
        baseActiveSAR,
        languageVersionsAddOnSAR,
        miniGuideAddOnSAR,
        pretaxSubtotalSAR,
        pretaxTotalSAR,
        lines,
        blockCheckout,
    };
}
/** Extra form validation beyond generic schema required/showIf. */
function validateLogoDesignAnswers(answersInput) {
    const answers = normalizeLogoDesignAnswers(answersInput || {});
    const lang = String(answers.logo_name_language || '');
    if (!['ar', 'en', 'combined', 'designer_choice'].includes(lang)) {
        return 'يرجى اختيار لغة اسم العلامة في الشعار';
    }
    const ar = String(answers.brand_name_ar || '').trim();
    const en = String(answers.brand_name_en || '').trim();
    if (lang === 'ar' && !ar)
        return 'الاسم العربي مطلوب';
    if (lang === 'en' && !en)
        return 'الاسم الإنجليزي مطلوب';
    if (lang === 'combined' && (!ar || !en)) {
        return 'للاسم المزدوج في شعار واحد يلزم الاسم العربي والإنجليزي';
    }
    if (lang === 'designer_choice' && !ar && !en) {
        return 'عند ترك الاختيار للمصمم يجب تزويد اسم واحد على الأقل (عربي أو إنجليزي)';
    }
    if (String(answers.industry || '') === 'other' && !String(answers.industry_other || '').trim()) {
        return 'حدد القطاع عند اختيار «أخرى»';
    }
    if (String(answers.slogan_in_logo || '') === 'yes' && !String(answers.slogan_text || '').trim()) {
        return 'أدخل النص الدعائي الظاهر في الشعار';
    }
    if (String(answers.has_existing_logo || '') === 'yes') {
        const later = String(answers.existing_logo_later || '') === 'yes';
        const files = Array.isArray(answers.existing_logo_file) ? answers.existing_logo_file : [];
        const hasFile = files.some((f) => f && typeof f === 'object' && typeof f.id === 'string');
        if (!later && !hasFile)
            return 'ارفع الشعار الحالي أو اختر «لاحقاً»';
        const project = String(answers.logo_project_type || '');
        if (!['new', 'refresh'].includes(project)) {
            return 'حدد هل تريد شعاراً جديداً أم تحديثاً للشعار الحالي';
        }
        if (project === 'refresh') {
            const retained = Array.isArray(answers.retain_existing_elements)
                ? answers.retain_existing_elements
                : [];
            if (!retained.length)
                return 'حدد عناصر الشعار الحالي التي تود الاحتفاظ بها';
        }
    }
    if (String(answers.separate_language_versions || '') === 'yes' && (!ar || !en)) {
        return 'النسختان المنفصلتان تتطلبان الاسم العربي والإنجليزي';
    }
    if (String(answers.terms_ack || '') !== 'yes') {
        return 'يجب الموافقة على الشروط قبل المتابعة';
    }
    return null;
}
function buildLogoDesignDeliveryMeta(answers) {
    const pending = [];
    if (String(answers.has_existing_logo || '') === 'yes' &&
        String(answers.existing_logo_later || '') === 'yes') {
        pending.push('الشعار الحالي');
    }
    if (!pending.length)
        return null;
    return {
        status: 'awaiting_content',
        missingLabel: pending.join(' · '),
        productionEligible: false,
        productionStartedAt: null,
        updatedAt: new Date().toISOString(),
    };
}
function buildLogoDesignTermsSnapshot(answers, quote) {
    const wantsSeparate = String(answers.separate_language_versions || '') === 'yes';
    const wantsGuide = String(answers.mini_logo_usage_guide || '') === 'yes';
    const projectType = String(answers.has_existing_logo || '') === 'yes'
        ? String(answers.logo_project_type || '') === 'refresh'
            ? 'تحديث الشعار الحالي مع الاحتفاظ بالهوية الأساسية'
            : 'تصميم شعار جديد بالكامل'
        : 'تصميم شعار جديد بالكامل';
    const common = [
        `اسم العلامة: ${String(answers.customer_brand_name || answers.company_name || '—')}`,
        `نطاق المشروع: ${projectType}`,
        `المفاهيم: ${quote.concepts} · التعديلات المشمولة: ${quote.includedRevisions}`,
        `مدة التسليم التقديرية: ${quote.deliveryDaysAr}`,
        'التسليم النهائي: شعار معتمد واحد (وليس كل المفاهيم المعروضة).',
        'الملفات النهائية المشمولة: PNG شفاف، JPG، PDF متجه، SVG، وملف Illustrator (.ai) مع تنويعات اللون والأبيض/أسود والترتيبات المتفق عليها.',
        'أخطاء كوبالت تُصلح مجاناً ولا تُحسب من التعديلات المشمولة.',
    ];
    const clauses = [
        {
            title: '1. نطاق الخدمة والمفاهيم',
            body: `تشمل الخدمة إنشاء ${quote.concepts} مفاهيم تصميم شعار مستقلة بناءً على بياناتك. المفهوم اتجاه إبداعي مستقل وليس مجرد تغيير لون أو تخطيط. تختار مفهوماً واحداً للتطوير، والتسليم النهائي شعار معتمد واحد فقط.`,
        },
        {
            title: '2. التعديلات المشمولة',
            body: `تشمل الباقة ${quote.includedRevisions} تعديلات على المفهوم المختار. التعديل يعني مجموعة ملاحظات مجمّعة ضمن الاتجاه المعتمد (ألوان، مسافات، مواضع، خطوط، تفاصيل بصرية). لا تشمل التعديلات مفهوماً جديداً بالكامل أو تغييراً في النطاق المتفق عليه.`,
        },
        {
            title: '3. تعديلات إضافية وتغيير النطاق',
            body: `بعد استهلاك التعديلات المشمولة، كل تعديل إضافي ضمن النطاق يكلّف ${quote.extraRevisionSAR} ر.س، ولا يُنفَّذ قبل إبلاغك والموافقة. مفهوم جديد أو إعادة تصميم جذرية أو تغيير جوهري في المتطلبات يتطلب عرض سعر منفصلاً قبل البدء.`,
        },
        {
            title: '4. تصحيح أخطاء كوبالت',
            body: 'تُصلح أخطاء فريق كوبالت أو عدم مطابقة المواصفات المعتمدة مجاناً ودون خصم من التعديلات المشمولة، دون المساس بحقوقك النظامية.',
        },
        {
            title: '5. مدة التسليم القياسية',
            body: `النافذة التقديرية ${quote.deliveryDaysAr}. يبدأ العد بعد استلام المعلومات والملفات الأساسية وقبول الطلب للإنتاج — وليس عند الدفع فقط. وقت انتظار ملاحظاتك أو الملفات الناقصة مستثنى. التعديلات الإضافية أو تغيير النطاق قد يؤثران على الموعد. الاستعجال عبر حاسبة الطلبات المستعجلة المنفصلة وليس ضمن هذا النموذج.`,
        },
        {
            title: '6. الملفات النهائية المشمولة',
            body: 'بعد الاعتماد: PNG وJPG وSVG وPDF متجه وملف Illustrator (.ai) مع التنويعات المتفق عليها. ملفات العمل الداخلية والمفاهيم غير المختارة غير مشمولة. نظام هوية بصرية كامل ليس جزءاً من هذه الخدمة.',
        },
    ];
    if (wantsSeparate) {
        clauses.push({
            title: '7. نسختان منفصلتان عربي/إنجليزي',
            body: `تمت إضافة ${quote.languageVersionsAddOnSAR} ر.س لنسختين مستقلتين (عربي وإنجليزي). يجب تزويد النص المعتمد للاسم باللغتين. وضع الاسمين معاً داخل شعار واحد لا يُعد نسختين منفصلتين ولا يستوجب هذه الرسوم.`,
        });
    }
    if (wantsGuide) {
        clauses.push({
            title: wantsSeparate ? '8. دليل استخدام مختصر' : '7. دليل استخدام مختصر',
            body: `تمت إضافة ${quote.miniGuideAddOnSAR} ر.س لدليل استخدام مختصر (ألوان، مسافة أمان، حد أدنى للحجم، أمثلة استخدام). ليس دليلاً شاملاً للهوية البصرية.`,
        });
    }
    clauses.push({
        title: 'حقوق الاستخدام والملكية الفكرية',
        body: 'حقوق استخدام الشعار النهائي المعتمد وأي نقل للملكية الفكرية يخضعان لاتفاق الخدمة النهائي والأنظمة والتراخيص المعمول بها. حقوق المفاهيم غير المختارة وملفات العمل الداخلية لا تنتقل تلقائياً للعميل.',
    }, {
        title: 'العلامات التجارية وحقوق الغير',
        body: 'الخدمة لا تشمل بحثاً قانونياً عن علامات مشابهة أو تسجيل علامة تجارية، ولا تضمن أهلية التسجيل أو الخلو من تعارض محتمل مع حقوق الغير. يُنصح بإجراء الفحوصات القانونية المناسبة قبل التسجيل.',
    }, {
        title: 'دقة المواد المقدَّمة والاعتماد النهائي',
        body: 'العميل مسؤول عن دقة الأسماء والنصوص والصلاحية لاستخدام الملفات والمراجع. يجب مراجعة الشعار النهائي قبل الاعتماد؛ التغييرات بعد الاعتماد قد تُسعَّر منفصلاً إلا لتصحيح أخطاء كوبالت.',
    }, {
        title: 'حقوق المستهلك',
        body: 'لا تستبعد هذه الشروط أي حقوق إلزامية للعميل بموجب أنظمة المملكة العربية السعودية.',
    });
    return {
        common,
        clauses,
        generatedAt: new Date().toISOString(),
        packageId: quote.packageId,
        concepts: quote.concepts,
        includedRevisions: quote.includedRevisions,
        extraRevisionSAR: quote.extraRevisionSAR,
        deliveryDaysAr: quote.deliveryDaysAr,
    };
}
/** Arabic FormDefinition v1.1 — logo-design */
exports.LOGO_DESIGN_FORM_V1 = {
    version: 2,
    stepLabels: [
        'بيانات العميل',
        'تفاصيل العلامة',
        'تفضيلات الشعار والتسعير',
        'المراجعة والشروط',
    ],
    guaranteesTitle: 'ضمانات تصميم الشعار',
    guarantees: [
        {
            icon: '🎨',
            title: 'مفهومان كحد أدنى',
            desc: 'لا باقة بمفهوم واحد — اتجاهات إبداعية مستقلة ثم شعار نهائي واحد.',
        },
        {
            icon: '✏️',
            title: 'تعديلات ضمن الباقة',
            desc: '3 أو 4 تعديلات حسب الباقة؛ الإضافي برسوم واضحة بعد الموافقة.',
        },
        {
            icon: '📁',
            title: 'ملفات نهائية شاملة',
            desc: 'PNG وJPG وSVG وPDF وملف .ai مشمولة بعد الاعتماد — دون رسوم مصدر إضافية.',
        },
        {
            icon: '⏱️',
            title: 'مدد تسليم حسب الباقة',
            desc: 'يبدأ العد بعد اكتمال البيانات والملفات وقبول الإنتاج.',
        },
    ],
    sections: [
        {
            id: 'client-info',
            step: '01',
            icon: '🏢',
            title: 'بيانات العميل',
            desc: 'للتواصل بشأن الطلب',
            fields: [
                {
                    id: 'customer_brand_name',
                    type: 'text',
                    label: 'ما اسم شركتك أو علامتك التجارية؟',
                    outputKey: 'اسم العلامة',
                    required: true,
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
                    id: 'digital_presence_type',
                    type: 'radio',
                    label: 'هل تمتلك نشاطك موقعاً أو حسابات تواصل؟',
                    outputKey: 'الحضور الرقمي',
                    required: true,
                    options: [
                        { value: 'both', label: 'موقع وحسابات تواصل' },
                        { value: 'website_only', label: 'موقع فقط' },
                        { value: 'social_only', label: 'حسابات تواصل فقط' },
                        { value: 'none', label: 'لا يوجد حالياً' },
                    ],
                },
                {
                    id: 'website_url',
                    type: 'text',
                    label: 'رابط الموقع الإلكتروني',
                    outputKey: 'الموقع',
                    required: false,
                    placeholder: 'https://',
                    showIf: { field: 'digital_presence_type', equals: ['both', 'website_only'] },
                },
                {
                    id: 'website_link_later',
                    type: 'checkbox',
                    label: 'سأضيف رابط الموقع لاحقاً',
                    outputKey: 'الموقع لاحقاً',
                    required: false,
                    placeholder: 'سأضيف الرابط لاحقاً',
                    showIf: { field: 'digital_presence_type', equals: ['both', 'website_only'] },
                },
                {
                    id: 'social_media_urls',
                    type: 'url_list',
                    label: 'روابط حسابات التواصل',
                    outputKey: 'حسابات السوشيال',
                    required: false,
                    placeholder: 'https://',
                    addButtonLabel: 'إضافة رابط +',
                    showIf: { field: 'digital_presence_type', equals: ['both', 'social_only'] },
                },
                {
                    id: 'social_links_later',
                    type: 'checkbox',
                    label: 'سأضيف روابط التواصل لاحقاً',
                    outputKey: 'السوشيال لاحقاً',
                    required: false,
                    placeholder: 'سأضيف الروابط لاحقاً',
                    showIf: { field: 'digital_presence_type', equals: ['both', 'social_only'] },
                },
                {
                    id: 'preferred_contact',
                    type: 'select',
                    label: 'طريقة التواصل المفضلة بخصوص الطلب',
                    outputKey: 'طريقة التواصل',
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
                    label: 'رقم أو بريد للتواصل بشأن الطلب',
                    outputKey: 'بيانات التواصل',
                    required: true,
                    placeholder: 'رقم الجوال أو البريد الإلكتروني',
                },
            ],
        },
        {
            id: 'brand-details',
            step: '02',
            icon: '🏷️',
            title: 'تفاصيل العلامة',
            desc: 'الاسم والصناعة والجمهور والشعار الحالي إن وُجد',
            fields: [
                {
                    id: 'logo_name_language',
                    type: 'radio',
                    label: 'بأي لغة يظهر اسم العلامة في الشعار؟',
                    outputKey: 'لغة الاسم في الشعار',
                    required: true,
                    options: [
                        { value: 'ar', label: 'عربي فقط' },
                        { value: 'en', label: 'إنجليزي فقط' },
                        { value: 'combined', label: 'عربي وإنجليزي في شعار واحد' },
                        { value: 'designer_choice', label: 'يترك للمصمم' },
                    ],
                },
                {
                    id: 'brand_name_ar',
                    type: 'text',
                    label: 'الاسم العربي الظاهر في الشعار (نص دقيق)',
                    outputKey: 'الاسم العربي',
                    required: false,
                    showIf: {
                        field: 'logo_name_language',
                        equals: ['ar', 'combined', 'designer_choice'],
                    },
                },
                {
                    id: 'brand_name_en',
                    type: 'text',
                    label: 'الاسم الإنجليزي الظاهر في الشعار (نص دقيق)',
                    outputKey: 'الاسم الإنجليزي',
                    required: false,
                    showIf: {
                        field: 'logo_name_language',
                        equals: ['en', 'combined', 'designer_choice'],
                    },
                },
                {
                    id: 'brand_name_meaning',
                    type: 'textarea',
                    label: 'هل لاسم علامتك معنى أو قصة؟',
                    outputKey: 'معنى الاسم',
                    required: false,
                    rows: 3,
                },
                {
                    id: 'industry',
                    type: 'select',
                    label: 'في أي قطاع تعمل علامتك؟',
                    outputKey: 'القطاع',
                    required: true,
                    options: [
                        { value: 'tech', label: 'تقنية / برمجيات' },
                        { value: 'retail', label: 'تجارة / تجزئة' },
                        { value: 'food', label: 'أغذية ومشروبات' },
                        { value: 'health', label: 'صحة / طبي' },
                        { value: 'education', label: 'تعليم' },
                        { value: 'finance', label: 'مالية / استثمار' },
                        { value: 'real_estate', label: 'عقارات' },
                        { value: 'services', label: 'خدمات مهنية' },
                        { value: 'creative', label: 'إعلام / إبداع' },
                        { value: 'other', label: 'أخرى' },
                    ],
                },
                {
                    id: 'industry_other',
                    type: 'text',
                    label: 'حدد القطاع',
                    outputKey: 'قطاع آخر',
                    required: false,
                    showIf: { field: 'industry', equals: 'other' },
                },
                {
                    id: 'brand_offering',
                    type: 'textarea',
                    label: 'ما المنتجات أو الخدمات التي تقدمها علامتك؟',
                    outputKey: 'المنتجات/الخدمات',
                    required: true,
                    rows: 3,
                },
                {
                    id: 'target_audience',
                    type: 'multichip',
                    label: 'من الجمهور الأساسي لعلامتك؟',
                    outputKey: 'الجمهور المستهدف',
                    required: true,
                    options: [
                        { value: 'individuals', label: 'أفراد' },
                        { value: 'businesses', label: 'شركات' },
                        { value: 'government', label: 'جهات حكومية' },
                        { value: 'families', label: 'عائلات' },
                        { value: 'youth', label: 'شباب' },
                        { value: 'children', label: 'أطفال' },
                        { value: 'specialist', label: 'جمهور متخصص' },
                        { value: 'other', label: 'أخرى' },
                    ],
                },
                {
                    id: 'target_audience_detail',
                    type: 'text',
                    label: 'تفاصيل إضافية عن الجمهور (اختياري)',
                    outputKey: 'تفاصيل الجمهور',
                    required: false,
                },
                {
                    id: 'slogan_in_logo',
                    type: 'yesno',
                    label: 'هل تريد إدراج شعار نصي (سطر دعائي) داخل الشعار؟',
                    outputKey: 'سطر دعائي في الشعار',
                    required: true,
                },
                {
                    id: 'slogan_text',
                    type: 'text',
                    label: 'أدخل النص الدعائي الظاهر في الشعار',
                    outputKey: 'نص السطر الدعائي',
                    required: false,
                    showIf: { field: 'slogan_in_logo', equals: 'yes' },
                },
                {
                    id: 'has_existing_logo',
                    type: 'yesno',
                    label: 'هل لدى علامتك شعار حالي؟',
                    outputKey: 'يوجد شعار حالي',
                    required: true,
                },
                {
                    id: 'existing_logo_file',
                    type: 'file',
                    label: 'ارفع الشعار الحالي',
                    outputKey: 'ملف الشعار الحالي',
                    required: false,
                    multiple: true,
                    showIf: { field: 'has_existing_logo', equals: 'yes' },
                },
                {
                    id: 'existing_logo_later',
                    type: 'checkbox',
                    label: 'سأرفع الشعار الحالي لاحقاً',
                    outputKey: 'الشعار الحالي لاحقاً',
                    required: false,
                    placeholder: 'سأرفع الملف لاحقاً',
                    showIf: { field: 'has_existing_logo', equals: 'yes' },
                },
                {
                    id: 'logo_project_type',
                    type: 'radio',
                    label: 'ماذا تريد بخصوص الشعار الحالي؟',
                    outputKey: 'نوع مشروع الشعار',
                    required: false,
                    options: [
                        { value: 'new', label: 'تصميم شعار جديد بالكامل' },
                        { value: 'refresh', label: 'تحديث الشعار مع الاحتفاظ بالهوية الأساسية' },
                    ],
                    showIf: { field: 'has_existing_logo', equals: 'yes' },
                },
                {
                    id: 'retain_existing_elements',
                    type: 'multichip',
                    label: 'ما العناصر التي تود الاحتفاظ بها من الشعار الحالي؟',
                    outputKey: 'عناصر للاحتفاظ',
                    required: false,
                    options: [
                        { value: 'symbol', label: 'الرمز' },
                        { value: 'colors', label: 'الألوان' },
                        { value: 'typography', label: 'الخطوط' },
                        { value: 'basic_idea', label: 'الفكرة الأساسية' },
                        { value: 'other', label: 'أخرى' },
                    ],
                    showIf: { field: 'logo_project_type', equals: 'refresh' },
                },
                {
                    id: 'retain_existing_notes',
                    type: 'textarea',
                    label: 'ملاحظات حول العناصر المحتفظ بها',
                    outputKey: 'ملاحظات الاحتفاظ',
                    required: false,
                    rows: 2,
                    showIf: { field: 'logo_project_type', equals: 'refresh' },
                },
            ],
        },
        {
            id: 'logo-prefs-pricing',
            step: '03',
            icon: '💰',
            title: 'تفضيلات الشعار والتسعير',
            desc: 'اختر الباقة والإضافات — السعر يتحدث مباشرة',
            fields: [
                {
                    id: 'concept_package',
                    type: 'radio',
                    label: 'كم مفهوماً مستقلاً تريد استلامه؟',
                    outputKey: 'باقة المفاهيم',
                    required: true,
                    defaultValue: 'logo_2_concepts',
                    options: [
                        {
                            value: 'logo_2_concepts',
                            label: 'مفهومان مستقلان — 3 تعديلات · 6–8 أيام عمل (السعر يظهر في الملخص)',
                        },
                        {
                            value: 'logo_3_concepts',
                            label: 'ثلاثة مفاهيم مستقلة — 4 تعديلات · 8–10 أيام عمل (السعر يظهر في الملخص)',
                        },
                    ],
                },
                {
                    id: 'logo_style',
                    type: 'radio',
                    label: 'أي أسلوب شعار تفضّل؟',
                    outputKey: 'أسلوب الشعار',
                    required: true,
                    options: [
                        { value: 'wordmark', label: 'كلمة / ورْد مارك' },
                        { value: 'symbol', label: 'رمز' },
                        { value: 'monogram', label: 'مونوغرام' },
                        { value: 'combination', label: 'مزيج (رمز + اسم)' },
                        { value: 'designer_choice', label: 'يترك للمصمم' },
                    ],
                },
                {
                    id: 'brand_personality_primary',
                    type: 'radio',
                    label: 'الشخصية البصرية الأساسية',
                    outputKey: 'الشخصية الأساسية',
                    required: true,
                    options: [
                        { value: 'modern', label: 'حديث / بسيط' },
                        { value: 'luxury', label: 'فاخر / أنيق' },
                        { value: 'formal', label: 'رسمي / احترافي' },
                        { value: 'creative', label: 'إبداعي / جريء' },
                        { value: 'friendly', label: 'ودّي / مرح' },
                        { value: 'tech', label: 'تقني / مستقبلي' },
                        { value: 'designer_choice', label: 'يترك للمصمم' },
                    ],
                },
                {
                    id: 'brand_personality_secondary',
                    type: 'select',
                    label: 'شخصية ثانوية (اختياري — واحدة فقط)',
                    outputKey: 'الشخصية الثانوية',
                    required: false,
                    options: [
                        { value: '', label: 'بدون' },
                        { value: 'modern', label: 'حديث / بسيط' },
                        { value: 'luxury', label: 'فاخر / أنيق' },
                        { value: 'formal', label: 'رسمي / احترافي' },
                        { value: 'creative', label: 'إبداعي / جريء' },
                        { value: 'friendly', label: 'ودّي / مرح' },
                        { value: 'tech', label: 'تقني / مستقبلي' },
                    ],
                },
                {
                    id: 'preferred_colors',
                    type: 'text',
                    label: 'الألوان المفضلة (اختياري)',
                    outputKey: 'ألوان مفضلة',
                    required: false,
                },
                {
                    id: 'avoid_colors',
                    type: 'text',
                    label: 'ألوان يجب تجنبها (اختياري)',
                    outputKey: 'ألوان للتجنب',
                    required: false,
                },
                {
                    id: 'competitors',
                    type: 'textarea',
                    label: 'أبرز المنافسين (اختياري)',
                    outputKey: 'المنافسون',
                    required: false,
                    rows: 2,
                },
                {
                    id: 'reference_logo_urls',
                    type: 'url_list',
                    label: 'روابط شعارات مرجعية تعجبك (اختياري)',
                    outputKey: 'مراجع روابط',
                    required: false,
                    placeholder: 'https://',
                    addButtonLabel: 'إضافة مرجع +',
                },
                {
                    id: 'reference_files',
                    type: 'file',
                    label: 'رفع صور أو شعارات مرجعية (اختياري)',
                    outputKey: 'ملفات مرجعية',
                    required: false,
                    multiple: true,
                },
                {
                    id: 'avoid_elements',
                    type: 'textarea',
                    label: 'عناصر أو أساليب يجب تجنبها (اختياري)',
                    outputKey: 'عناصر للتجنب',
                    required: false,
                    rows: 2,
                },
                {
                    id: 'separate_language_versions',
                    type: 'yesno',
                    label: 'هل تحتاج نسختين منفصلتين للشعار (عربي مستقل + إنجليزي مستقل)؟ (+150 ر.س)',
                    outputKey: 'نسخ لغوية منفصلة',
                    required: true,
                    defaultValue: 'no',
                },
                {
                    id: 'mini_logo_usage_guide',
                    type: 'yesno',
                    label: 'هل تحتاج دليل استخدام مختصر للشعار؟ (+149 ر.س)',
                    outputKey: 'دليل استخدام مختصر',
                    required: true,
                    defaultValue: 'no',
                },
                {
                    id: 'rush_requested',
                    type: 'yesno',
                    label: 'هل تحتاج تسليماً مستعجلاً؟',
                    outputKey: 'طلب استعجال',
                    required: true,
                    defaultValue: 'no',
                },
                {
                    id: 'rush_note_banner',
                    type: 'text',
                    label: 'الاستعجال عبر حاسبة الطلبات المستعجلة في الموقع (/#calculatorSection) — لا تُحتسب رسوم عاجلة هنا ولا يُوعد بموعد مستعجل من هذا النموذج',
                    outputKey: 'ملاحظة الاستعجال',
                    required: false,
                    showIf: { field: 'rush_requested', equals: 'yes' },
                },
                {
                    id: 'design_notes',
                    type: 'textarea',
                    label: 'ملاحظات تصميم إضافية (اختياري)',
                    outputKey: 'ملاحظات التصميم',
                    required: false,
                    rows: 3,
                },
                {
                    id: 'deliverables_banner',
                    type: 'text',
                    label: 'بعد الاعتماد: PNG شفاف، JPG، SVG، PDF متجه، وملف Illustrator (.ai) — مشمولة دون رسوم إضافية',
                    outputKey: 'المخرجات المشمولة',
                    required: false,
                },
            ],
        },
        {
            id: 'review',
            step: '04',
            icon: '✅',
            title: 'المراجعة والشروط',
            desc: 'ملخص طلبك والشروط الخاصة بباقتك وإضافاتك فقط',
            fields: [
                {
                    id: 'logo_terms',
                    type: 'logo_terms',
                    label: 'شروط وأحكام تصميم الشعار لطلبك',
                    outputKey: 'ملخص الشروط',
                    required: false,
                },
                {
                    id: 'terms_ack',
                    type: 'checkbox',
                    label: 'أؤكد أنني راجعت تفاصيل طلب تصميم الشعار واطلعت على الشروط المنطبقة على الباقة والإضافات المختارة وأوافق عليها',
                    outputKey: 'الموافقة على الشروط',
                    required: true,
                    placeholder: 'أؤكد مراجعة الطلب والشروط المنطبقة على باقتي وإضافاتي وأوافق عليها',
                },
                {
                    id: 'review_ack',
                    type: 'yesno',
                    label: 'أقرّ بأن المبلغ المعروض «الاجمالي» وفق الخيارات المحددة',
                    outputKey: 'إقرار السعر الاجمالي',
                    required: true,
                },
            ],
        },
    ],
};
