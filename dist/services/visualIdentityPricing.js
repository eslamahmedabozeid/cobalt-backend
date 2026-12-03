"use strict";
/**
 * Visual Identity Design service — dynamic pricing v1.0 (spec).
 * NO launch promotion. Catalogue starts at SAR 1,990.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.VISUAL_IDENTITY_FORM_V1 = exports.VI_ADDON_IDS = exports.DEFAULT_VISUAL_IDENTITY_PRICING = exports.VISUAL_IDENTITY_PRICING_VERSION = exports.VISUAL_IDENTITY_SERVICE_ID = void 0;
exports.parseVisualIdentityPricingConfig = parseVisualIdentityPricingConfig;
exports.normalizeVisualIdentityAnswers = normalizeVisualIdentityAnswers;
exports.selectedViAddons = selectedViAddons;
exports.computeVisualIdentityQuote = computeVisualIdentityQuote;
exports.validateVisualIdentityAnswers = validateVisualIdentityAnswers;
exports.buildVisualIdentityDeliveryMeta = buildVisualIdentityDeliveryMeta;
exports.buildVisualIdentityTermsSnapshot = buildVisualIdentityTermsSnapshot;
exports.VISUAL_IDENTITY_SERVICE_ID = 'visual-identity';
exports.VISUAL_IDENTITY_PRICING_VERSION = 'visual-identity-v1.0';
exports.DEFAULT_VISUAL_IDENTITY_PRICING = {
    version: exports.VISUAL_IDENTITY_PRICING_VERSION,
    promotionEnabled: false,
    catalogueStartSAR: 1990,
    extraRevisionSAR: 150,
    thirdLogoConceptSAR: 250,
    rushCalculatorPath: '/#calculatorSection',
    bases: {
        approved_logo: {
            id: 'approved_logo',
            labelAr: 'هوية حول شعار معتمد جاهز',
            priceSAR: 1990,
            includedRevisions: 3,
            deliveryDaysAr: '7–10 أيام عمل',
            logoConcepts: 0,
        },
        new_logo: {
            id: 'new_logo',
            labelAr: 'شعار جديد + هوية بصرية',
            priceSAR: 2690,
            includedRevisions: 4,
            deliveryDaysAr: '12–16 أيام عمل',
            logoConcepts: 2,
        },
        refresh_logo: {
            id: 'refresh_logo',
            labelAr: 'تحديث شعار حالي + هوية بصرية',
            priceSAR: 2690,
            includedRevisions: 4,
            deliveryDaysAr: '12–16 أيام عمل',
            logoConcepts: 2,
        },
    },
    addons: {
        envelope: {
            id: 'envelope',
            labelAr: 'مظروف معلَّم',
            priceSAR: 119,
            scopeAr: 'تصميم مظروف قياسي واحد',
        },
        email_signature: {
            id: 'email_signature',
            labelAr: 'توقيع بريد إلكتروني',
            priceSAR: 79,
            scopeAr: 'توقيع واحد / شخص',
        },
        social_cover: {
            id: 'social_cover',
            labelAr: 'غلاف منصة اجتماعية',
            priceSAR: 99,
            scopeAr: 'غلاف واحد لمنصة واحدة',
        },
        social_post_template: {
            id: 'social_post_template',
            labelAr: 'قالب منشور سوشيال قابل لإعادة الاستخدام',
            priceSAR: 99,
            scopeAr: 'قالب/صيغة واحدة',
        },
        social_story_template: {
            id: 'social_story_template',
            labelAr: 'قالب ستوري سوشيال قابل لإعادة الاستخدام',
            priceSAR: 79,
            scopeAr: 'قالب/صيغة واحدة',
        },
        corporate_folder: {
            id: 'corporate_folder',
            labelAr: 'فولدر شركات',
            priceSAR: 229,
            scopeAr: 'تصميم فولدر قياسي واحد — يعتمد على دايلاين المطبعة',
        },
        employee_id: {
            id: 'employee_id',
            labelAr: 'بطاقة موظف',
            priceSAR: 119,
            scopeAr: 'تصميم بطاقة لشخص واحد',
        },
        presentation_template: {
            id: 'presentation_template',
            labelAr: 'قالب عرض تقديمي',
            priceSAR: 299,
            scopeAr: 'حتى 5 شرائح رئيسية/نماذج',
        },
        expanded_guide: {
            id: 'expanded_guide',
            labelAr: 'ترقية الدليل المختصر إلى دليل موسَّع',
            priceSAR: 399,
            scopeAr: 'يستبدل الدليل المختصر — ليس دليلاً ثانياً مكرراً',
        },
    },
};
exports.VI_ADDON_IDS = [
    'envelope',
    'email_signature',
    'social_cover',
    'social_post_template',
    'social_story_template',
    'corporate_folder',
    'employee_id',
    'presentation_template',
    'expanded_guide',
];
function asMoney(v, fallback) {
    const n = typeof v === 'number' ? v : parseFloat(String(v ?? ''));
    return Number.isFinite(n) ? n : fallback;
}
function roundSAR(n) {
    return Math.round(n * 100) / 100;
}
function addonFieldId(id) {
    return `addon_${id}`;
}
function parseVisualIdentityPricingConfig(raw) {
    if (!raw || typeof raw !== 'object')
        return structuredClone(exports.DEFAULT_VISUAL_IDENTITY_PRICING);
    const c = raw;
    const d = exports.DEFAULT_VISUAL_IDENTITY_PRICING;
    return {
        version: String(c.version || d.version),
        promotionEnabled: false,
        catalogueStartSAR: asMoney(c.catalogueStartSAR, d.catalogueStartSAR),
        extraRevisionSAR: asMoney(c.extraRevisionSAR, d.extraRevisionSAR),
        thirdLogoConceptSAR: asMoney(c.thirdLogoConceptSAR, d.thirdLogoConceptSAR),
        rushCalculatorPath: String(c.rushCalculatorPath || d.rushCalculatorPath),
        bases: {
            approved_logo: { ...d.bases.approved_logo, ...(c.bases?.approved_logo || {}), id: 'approved_logo' },
            new_logo: { ...d.bases.new_logo, ...(c.bases?.new_logo || {}), id: 'new_logo' },
            refresh_logo: { ...d.bases.refresh_logo, ...(c.bases?.refresh_logo || {}), id: 'refresh_logo' },
        },
        addons: {
            envelope: { ...d.addons.envelope, ...(c.addons?.envelope || {}), id: 'envelope' },
            email_signature: {
                ...d.addons.email_signature,
                ...(c.addons?.email_signature || {}),
                id: 'email_signature',
            },
            social_cover: { ...d.addons.social_cover, ...(c.addons?.social_cover || {}), id: 'social_cover' },
            social_post_template: {
                ...d.addons.social_post_template,
                ...(c.addons?.social_post_template || {}),
                id: 'social_post_template',
            },
            social_story_template: {
                ...d.addons.social_story_template,
                ...(c.addons?.social_story_template || {}),
                id: 'social_story_template',
            },
            corporate_folder: {
                ...d.addons.corporate_folder,
                ...(c.addons?.corporate_folder || {}),
                id: 'corporate_folder',
            },
            employee_id: { ...d.addons.employee_id, ...(c.addons?.employee_id || {}), id: 'employee_id' },
            presentation_template: {
                ...d.addons.presentation_template,
                ...(c.addons?.presentation_template || {}),
                id: 'presentation_template',
            },
            expanded_guide: {
                ...d.addons.expanded_guide,
                ...(c.addons?.expanded_guide || {}),
                id: 'expanded_guide',
            },
        },
    };
}
function normalizeVisualIdentityAnswers(answers) {
    const out = { ...answers };
    const status = String(out.logo_status || '');
    if (!['approved_logo', 'new_logo', 'refresh_logo'].includes(status)) {
        // leave empty until chosen
    }
    if (status === 'approved_logo') {
        out.third_logo_concept = 'no';
        out.preserve_logo_elements = [];
        out.preserve_logo_notes = '';
    }
    else if (status === 'new_logo') {
        out.preserve_logo_elements = [];
        out.preserve_logo_notes = '';
    }
    else if (status === 'refresh_logo') {
        if (!Array.isArray(out.preserve_logo_elements))
            out.preserve_logo_elements = [];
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
    if (String(out.has_tagline || '') !== 'yes') {
        out.tagline_text = '';
        out.include_tagline_in_identity = 'no';
    }
    if (String(out.rush_requested || '') !== 'yes') {
        // ok
    }
    // Clear third concept if somehow still yes on approved
    if (status === 'approved_logo')
        out.third_logo_concept = 'no';
    for (const id of exports.VI_ADDON_IDS) {
        const key = addonFieldId(id);
        if (!['yes', 'no'].includes(String(out[key] || '')))
            out[key] = 'no';
    }
    if (!['yes', 'no'].includes(String(out.third_logo_concept || ''))) {
        out.third_logo_concept = 'no';
    }
    return out;
}
function selectedViAddons(answers) {
    return exports.VI_ADDON_IDS.filter((id) => String(answers[addonFieldId(id)] || '') === 'yes');
}
function computeVisualIdentityQuote(answersInput, configInput) {
    const answers = normalizeVisualIdentityAnswers(answersInput || {});
    const config = parseVisualIdentityPricingConfig(configInput);
    const logoStatus = String(answers.logo_status || '');
    if (!['approved_logo', 'new_logo', 'refresh_logo'].includes(logoStatus)) {
        return { ok: false, message: 'يرجى تحديد حالة الشعار الحالية' };
    }
    const base = config.bases[logoStatus];
    let thirdConceptSelected = String(answers.third_logo_concept || '') === 'yes';
    if (logoStatus === 'approved_logo')
        thirdConceptSelected = false;
    const selectedAddonIds = selectedViAddons(answers);
    let addonsTotalSAR = 0;
    const lines = [];
    lines.push({
        key: 'base',
        label: `${base.labelAr} · ${base.includedRevisions} تعديلات · ${base.deliveryDaysAr}`,
        amountSAR: base.priceSAR,
    });
    for (const id of selectedAddonIds) {
        const addon = config.addons[id];
        addonsTotalSAR += addon.priceSAR;
        lines.push({
            key: `addon_${id}`,
            label: `${addon.labelAr} — ${addon.scopeAr}`,
            amountSAR: addon.priceSAR,
        });
    }
    const thirdConceptFeeSAR = thirdConceptSelected ? config.thirdLogoConceptSAR : 0;
    if (thirdConceptFeeSAR) {
        lines.push({
            key: 'third_logo_concept',
            label: 'مفهوم شعار ثالث مستقل',
            amountSAR: thirdConceptFeeSAR,
        });
    }
    const pretaxTotalSAR = roundSAR(base.priceSAR + addonsTotalSAR + thirdConceptFeeSAR);
    lines.push({ key: 'preliminary_note', label: 'الاجمالي', amountSAR: 0 });
    const pendingLogo = (logoStatus === 'approved_logo' || logoStatus === 'refresh_logo') &&
        String(answers.existing_logo_later || '') === 'yes';
    const pendingFolder = String(answers.addon_corporate_folder || '') === 'yes' &&
        String(answers.folder_dieline_later || '') === 'yes';
    const assetStatus = pendingLogo || pendingFolder ? 'awaiting_assets' : 'complete';
    let expressFeeSAR = 0;
    let blockCheckout;
    if (String(answers.rush_requested || '') === 'yes') {
        const trusted = answers.__expressQuote;
        const quote = trusted && typeof trusted === 'object' && !Array.isArray(trusted)
            ? trusted
            : null;
        const approved = quote && String(quote.status || '') === 'approved';
        const fee = quote && typeof quote.feeSAR === 'number' ? quote.feeSAR : null;
        const tier = quote ? String(quote.tier || '') : '';
        // Visual identity: Normal + Fast only — never accept very_fast
        if (!approved || fee == null || fee < 0 || tier === 'very_fast') {
            blockCheckout = `التسليم المستعجل عبر حاسبة الطلبات المستعجلة (${config.rushCalculatorPath}) — لا تُحتسب رسوم عاجلة هنا. أعد الاختيار إلى «لا» لإتمام الطلب القياسي.`;
            expressFeeSAR = 0;
        }
        else {
            expressFeeSAR = fee;
        }
    }
    const pretaxSubtotalSAR = pretaxTotalSAR;
    const pretaxWithRushSAR = roundSAR(pretaxSubtotalSAR + expressFeeSAR);
    if (expressFeeSAR) {
        lines.push({
            key: 'express',
            label: 'رسوم أولوية التنفيذ (معتمدة)',
            amountSAR: expressFeeSAR,
        });
    }
    return {
        ok: true,
        pricingRuleVersion: config.version,
        promotionEnabled: false,
        isPreliminary: true,
        logoStatus,
        includedRevisions: base.includedRevisions,
        extraRevisionSAR: config.extraRevisionSAR,
        deliveryDaysAr: base.deliveryDaysAr,
        logoConcepts: thirdConceptSelected ? Math.max(base.logoConcepts, 3) : base.logoConcepts,
        thirdConceptSelected,
        selectedAddonIds,
        baseStandardSAR: base.priceSAR,
        baseActiveSAR: base.priceSAR,
        addonsTotalSAR: roundSAR(addonsTotalSAR),
        thirdConceptFeeSAR,
        pretaxSubtotalSAR,
        pretaxTotalSAR: pretaxWithRushSAR,
        lines,
        assetStatus,
        blockCheckout,
    };
}
function validateVisualIdentityAnswers(answersInput) {
    const answers = normalizeVisualIdentityAnswers(answersInput || {});
    const status = String(answers.logo_status || '');
    if (!['approved_logo', 'new_logo', 'refresh_logo'].includes(status)) {
        return 'يرجى تحديد حالة الشعار';
    }
    const lang = String(answers.brand_name_language || '');
    if (!['ar', 'en', 'both'].includes(lang))
        return 'يرجى اختيار لغة اسم العلامة';
    const ar = String(answers.brand_name_ar || '').trim();
    const en = String(answers.brand_name_en || '').trim();
    if ((lang === 'ar' || lang === 'both') && !ar)
        return 'الاسم العربي مطلوب';
    if ((lang === 'en' || lang === 'both') && !en)
        return 'الاسم الإنجليزي مطلوب';
    if (String(answers.industry || '') === 'other' && !String(answers.industry_other || '').trim()) {
        return 'حدد القطاع عند اختيار «أخرى»';
    }
    if (status === 'approved_logo' || status === 'refresh_logo') {
        const later = String(answers.existing_logo_later || '') === 'yes';
        const files = Array.isArray(answers.existing_logo_file) ? answers.existing_logo_file : [];
        const has = files.some((f) => f && typeof f === 'object' && typeof f.id === 'string');
        if (!later && !has)
            return 'ارفع الشعار الحالي أو اختر «لاحقاً»';
    }
    if (status === 'refresh_logo') {
        const retained = Array.isArray(answers.preserve_logo_elements)
            ? answers.preserve_logo_elements
            : [];
        if (!retained.length)
            return 'حدد عناصر الشعار التي يجب المحافظة عليها';
    }
    if (String(answers.has_tagline || '') === 'yes' && !String(answers.tagline_text || '').trim()) {
        return 'أدخل نص الشعار النصي المعتمد';
    }
    // Included business card / letterhead details
    if (!String(answers.card_person_name || '').trim()) {
        return 'اسم الشخص على كرت الأعمال المشمول مطلوب';
    }
    if (!String(answers.card_contact_on_print || '').trim()) {
        return 'وسيلة تواصل واحدة على الأقل على كرت الأعمال مطلوبة';
    }
    if (!String(answers.letterhead_company_name || '').trim()) {
        return 'الاسم الرسمي على ورق المراسلات مطلوب';
    }
    if (String(answers.addon_envelope || '') === 'yes') {
        if (!String(answers.envelope_sender_preference || '').trim()) {
            return 'حدد تفاصيل المظروف أو تفضيل إخفاء بعضها';
        }
    }
    if (String(answers.addon_email_signature || '') === 'yes') {
        if (!String(answers.email_sig_name || '').trim() || !String(answers.email_sig_email || '').trim()) {
            return 'اسم وبريد توقيع الإيميل مطلوبان';
        }
    }
    if (String(answers.addon_social_cover || '') === 'yes') {
        if (!String(answers.social_cover_platform || '').trim()) {
            return 'حدد منصة غلاف السوشيال';
        }
    }
    if (String(answers.addon_corporate_folder || '') === 'yes') {
        if (!String(answers.folder_purpose || '').trim())
            return 'حدد غرض الفولدر';
        const dieline = String(answers.folder_dieline_status || '');
        if (!['now', 'later', 'none'].includes(dieline)) {
            return 'حدد حالة دايلاين الفولدر';
        }
    }
    if (String(answers.addon_employee_id || '') === 'yes') {
        if (!String(answers.employee_id_name || '').trim())
            return 'اسم بطاقة الموظف مطلوب';
    }
    if (String(answers.addon_presentation_template || '') === 'yes') {
        if (!String(answers.presentation_use || '').trim()) {
            return 'حدد استخدام قالب العرض التقديمي';
        }
    }
    if (String(answers.terms_ack || '') !== 'yes') {
        return 'يجب الموافقة على الشروط قبل المتابعة';
    }
    return null;
}
function buildVisualIdentityDeliveryMeta(answers) {
    const pending = [];
    const status = String(answers.logo_status || '');
    if ((status === 'approved_logo' || status === 'refresh_logo') &&
        String(answers.existing_logo_later || '') === 'yes') {
        pending.push('ملف الشعار الحالي');
    }
    if (String(answers.addon_corporate_folder || '') === 'yes' &&
        String(answers.folder_dieline_later || '') === 'yes') {
        pending.push('دايلاين الفولدر');
    }
    if (!pending.length)
        return null;
    return {
        status: 'awaiting_content',
        missingLabel: pending.join(' · '),
        productionEligible: false,
        productionStartedAt: null,
        updatedAt: new Date().toISOString(),
        assetStatus: 'awaiting_assets',
    };
}
function buildVisualIdentityTermsSnapshot(answers, quote, configInput) {
    const config = parseVisualIdentityPricingConfig(configInput);
    const company = String(answers.company_name || '—');
    const clauses = [];
    clauses.push({
        title: '1. نطاق خدمة الهوية البصرية',
        body: `تشمل الخدمة نظام هوية بصرية متسقاً مع المخرجات المحددة: ألوان أساسية وثانوية، توصيات خطوط عربي/إنجليزي (وفق الترخيص)، عناصر جرافيكية أو نمط علامة، تنويعات الشعار المعتمد وصيغ التصدير المناسبة، دليل استخدام مختصر PDF، تصميم كرت أعمال لشخص واحد، وتصميم ورق مراسلات واحد. الطباعة الورقية والتطوير البرمجي والإعلانات المدفوعة وتسجيل العلامة غير مشمولة.`,
    });
    if (quote.logoStatus === 'approved_logo') {
        clauses.push({
            title: '2. باقة الشعار المعتمد',
            body: 'لا يشمل إنشاء أو إعادة تصميم الشعار. يُستخدم الشعار المعتمد كما هو ضمن نظام الهوية، وتتطلب ملفات شعار صالحة قابلة للإنتاج.',
        });
    }
    else if (quote.logoStatus === 'new_logo') {
        clauses.push({
            title: '2. باقة شعار جديد',
            body: `تشمل ${quote.logoConcepts} مفاهيم شعار مستقلة، ثم تطوير مفهوم واحد مختار إلى شعار نهائي معتمد. المفاهيم غير المختارة ليست شعارات نهائية إضافية.`,
        });
    }
    else {
        clauses.push({
            title: '2. باقة تحديث الشعار',
            body: `تشمل ${quote.logoConcepts} مقترحات تحديث مع المحافظة على العناصر المحددة، ثم شعار محدَّث نهائي واحد.`,
        });
    }
    if (quote.thirdConceptSelected) {
        clauses.push({
            title: '3. مفهوم ثالث',
            body: `تم شراء مفهوم شعار ثالث مستقل (+${quote.thirdConceptFeeSAR} ر.س). يصبح العدد الإجمالي للمفاهيم ثلاثة قبل اختيار واحد للتطوير.`,
        });
    }
    clauses.push({
        title: 'التعديلات ومدة التسليم',
        body: `التعديلات المشمولة: ${quote.includedRevisions}. كل تعديل إضافي ضمن الاتجاه المعتمد: ${quote.extraRevisionSAR} ر.س بعد الموافقة. مدة التسليم التقديرية: ${quote.deliveryDaysAr} — يبدأ العد بعد اكتمال الملفات/البيانات وقبول الإنتاج. أخطاء كوبالت تُصلح مجاناً ولا تُحسب من التعديلات.`,
    });
    clauses.push({
        title: 'المشمول دائماً',
        body: 'كرت أعمال (تصميم لشخص واحد) وورق مراسلات مشمولان دون رسوم مكررة. الملفات المتفق عليها تشمل PNG وJPG وSVG وPDF متجه وملفات Illustrator (.ai) حيث ينطبق.',
    });
    for (const id of quote.selectedAddonIds) {
        const addon = config.addons[id];
        clauses.push({
            title: `إضافة: ${addon.labelAr}`,
            body: `تم اختيار هذه الإضافة (+${addon.priceSAR} ر.س). النطاق: ${addon.scopeAr}.`,
        });
    }
    if (quote.assetStatus === 'awaiting_assets') {
        clauses.push({
            title: 'ملفات معلّقة',
            body: 'يوجد ملف/متطلب إنتاج معلّق. الإنتاج وعداد أيام التسليم يتوقفان حتى استلام المتطلبات وتأكيدها.',
        });
    }
    clauses.push({
        title: 'الحقوق والترخيص',
        body: 'حقوق العمل النهائي المعتمد تخضع لاتفاق الخدمة والأنظمة المعمول بها بعد استيفاء الشروط. المفاهيم غير المختارة وملفات العمل الداخلية لا تنتقل تلقائياً. أهلية/تسجيل العلامة التجارية غير مضمونة.',
    }, {
        title: 'تغيير النطاق',
        body: 'التغييرات الجوهرية أو الاتجاهات الجديدة بالكامل تتطلب عرض سعر وموافقة جديدة. أخطاء كوبالت تُصلح دون رسوم.',
    }, {
        title: 'مسؤولية المحتوى',
        body: `العميل (${company}) مسؤول عن دقة الأسماء والبيانات والصلاحية لاستخدام الملفات والمراجع.`,
    });
    const common = [
        `العلامة: ${company}`,
        `حالة الشعار: ${config.bases[quote.logoStatus].labelAr}`,
        `التعديلات المشمولة: ${quote.includedRevisions} · إضافي: ${quote.extraRevisionSAR} ر.س`,
        `مدة التسليم: ${quote.deliveryDaysAr}`,
        quote.logoConcepts
            ? `مفاهيم الشعار: ${quote.logoConcepts}`
            : 'بدون مفاهيم شعار جديدة (شعار معتمد)',
        `الاجمالي التقديري: ${quote.pretaxTotalSAR} ر.س قبل الضريبة وقسائم السلة`,
    ];
    return {
        common,
        clauses,
        generatedAt: new Date().toISOString(),
        logoStatus: quote.logoStatus,
        selectedAddonIds: quote.selectedAddonIds,
        assetStatus: quote.assetStatus,
    };
}
function addonYesNoField(id, label, price, scope) {
    return {
        id: addonFieldId(id),
        type: 'yesno',
        label: `${label} (+${price} ر.س) — ${scope}`,
        outputKey: label,
        required: true,
        defaultValue: 'no',
    };
}
/** Arabic FormDefinition v1.0 — visual-identity */
exports.VISUAL_IDENTITY_FORM_V1 = {
    version: 2,
    stepLabels: [
        'بيانات العميل والتواصل',
        'معلومات العلامة وحالة الشعار',
        'أسلوب الهوية والمخرجات والتسعير',
        'المراجعة والشروط',
    ],
    guaranteesTitle: 'ضمانات الهوية البصرية',
    guarantees: [
        {
            icon: '🎨',
            title: 'نظام هوية متسق',
            desc: 'ألوان وخطوط وعناصر وتطبيقات متفق عليها — ليست أصولاً تسويقية بلا حدود.',
        },
        {
            icon: '💳',
            title: 'كرت وورق مراسلات مشمولان',
            desc: 'تصميم كرت لشخص واحد وورق مراسلات ضمن الباقة الأساسية.',
        },
        {
            icon: '✏️',
            title: 'تعديلات حسب حالة الشعار',
            desc: '3 أو 4 تعديلات مشمولة؛ الإضافي 150 ر.س بعد الموافقة.',
        },
        {
            icon: '📁',
            title: 'ملفات مصدر .ai',
            desc: 'ملفات قابلة للتحرير للتطبيقات المتفق عليها ضمن النطاق.',
        },
    ],
    sections: [
        {
            id: 'client-contact',
            step: '01',
            icon: '🏢',
            title: 'بيانات العميل والتواصل',
            desc: 'للتواصل بشأن الطلب — منفصلة عن بيانات الطباعة على التطبيقات',
            fields: [
                {
                    id: 'company_name',
                    type: 'text',
                    label: 'ما اسم شركتك أو علامتك التجارية؟',
                    outputKey: 'اسم الشركة',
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
                    label: 'هل تمتلك شركتك موقعاً أو حسابات تواصل؟',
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
            id: 'brand-logo-status',
            step: '02',
            icon: '🏷️',
            title: 'معلومات العلامة وحالة الشعار',
            desc: 'حالة الشعار تحدد السعر الأساسي وعدد التعديلات',
            fields: [
                {
                    id: 'brand_name_language',
                    type: 'radio',
                    label: 'بأي لغة/لغات يظهر اسم العلامة؟',
                    outputKey: 'لغة الاسم',
                    required: true,
                    options: [
                        { value: 'ar', label: 'عربي' },
                        { value: 'en', label: 'إنجليزي' },
                        { value: 'both', label: 'العربية والإنجليزية' },
                    ],
                },
                {
                    id: 'brand_name_ar',
                    type: 'text',
                    label: 'اسم العلامة بالعربية',
                    outputKey: 'الاسم العربي',
                    required: false,
                    showIf: { field: 'brand_name_language', equals: ['ar', 'both'] },
                },
                {
                    id: 'brand_name_en',
                    type: 'text',
                    label: 'اسم العلامة بالإنجليزية',
                    outputKey: 'الاسم الإنجليزي',
                    required: false,
                    showIf: { field: 'brand_name_language', equals: ['en', 'both'] },
                },
                {
                    id: 'industry',
                    type: 'select',
                    label: 'قطاع العمل',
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
                    label: 'الجمهور الأساسي',
                    outputKey: 'الجمهور',
                    required: true,
                    options: [
                        { value: 'individuals', label: 'أفراد' },
                        { value: 'businesses', label: 'شركات' },
                        { value: 'government', label: 'جهات حكومية' },
                        { value: 'families', label: 'عائلات' },
                        { value: 'youth', label: 'شباب' },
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
                    id: 'differentiator',
                    type: 'textarea',
                    label: 'ما الذي يميّز علامتك عن المنافسين؟',
                    outputKey: 'نقطة التميز',
                    required: true,
                    rows: 3,
                    placeholder: 'مثال: سرعة الخدمة، جودة المواد، تخصص دقيق…',
                },
                {
                    id: 'brand_personality',
                    type: 'multichip',
                    label: 'الصفات التي يجب أن تعكسها العلامة',
                    outputKey: 'شخصية العلامة',
                    required: true,
                    options: [
                        { value: 'modern', label: 'حديثة' },
                        { value: 'premium', label: 'فاخرة' },
                        { value: 'formal', label: 'رسمية' },
                        { value: 'friendly', label: 'ودّية' },
                        { value: 'youthful', label: 'شبابية' },
                        { value: 'technical', label: 'تقنية' },
                    ],
                },
                {
                    id: 'logo_status',
                    type: 'radio',
                    label: 'ما حالة شعارك الحالية؟ (تحدد السعر الأساسي)',
                    outputKey: 'حالة الشعار',
                    required: true,
                    options: [
                        {
                            value: 'approved_logo',
                            label: 'لدي شعار معتمد جاهز — ابنِ الهوية حوله (1,990 ر.س · 3 تعديلات · 7–10 أيام)',
                        },
                        {
                            value: 'new_logo',
                            label: 'أحتاج شعاراً جديداً + الهوية (2,690 ر.س · مفهومان · 4 تعديلات · 12–16 يوماً)',
                        },
                        {
                            value: 'refresh_logo',
                            label: 'أحتاج تحديث شعاري + الهوية (2,690 ر.س · مفهومان · 4 تعديلات · 12–16 يوماً)',
                        },
                    ],
                },
                {
                    id: 'existing_logo_file',
                    type: 'file',
                    label: 'ارفع الشعار الحالي (يفضَّل AI / SVG / PDF متجه)',
                    outputKey: 'ملف الشعار الحالي',
                    required: false,
                    multiple: true,
                    showIf: { field: 'logo_status', equals: ['approved_logo', 'refresh_logo'] },
                },
                {
                    id: 'existing_logo_later',
                    type: 'checkbox',
                    label: 'سأرفع الشعار لاحقاً (يتوقف بدء الإنتاج حتى الاستلام)',
                    outputKey: 'الشعار لاحقاً',
                    required: false,
                    placeholder: 'سأرفع الملف لاحقاً',
                    showIf: { field: 'logo_status', equals: ['approved_logo', 'refresh_logo'] },
                },
                {
                    id: 'preserve_logo_elements',
                    type: 'multichip',
                    label: 'ما العناصر التي يجب المحافظة عليها من الشعار الحالي؟',
                    outputKey: 'عناصر للمحافظة',
                    required: false,
                    options: [
                        { value: 'symbol', label: 'الرمز' },
                        { value: 'colors', label: 'الألوان' },
                        { value: 'typography', label: 'الخطوط' },
                        { value: 'concept', label: 'الفكرة/المفهوم' },
                        { value: 'other', label: 'أخرى' },
                    ],
                    showIf: { field: 'logo_status', equals: 'refresh_logo' },
                },
                {
                    id: 'preserve_logo_notes',
                    type: 'textarea',
                    label: 'ملاحظات حول العناصر المحتفظ بها',
                    outputKey: 'ملاحظات المحافظة',
                    required: false,
                    rows: 2,
                    showIf: { field: 'logo_status', equals: 'refresh_logo' },
                },
                {
                    id: 'has_tagline',
                    type: 'yesno',
                    label: 'هل لديك شعار نصي (سطر دعائي) معتمد؟',
                    outputKey: 'يوجد سطر دعائي',
                    required: true,
                    defaultValue: 'no',
                },
                {
                    id: 'tagline_text',
                    type: 'text',
                    label: 'نص السطر الدعائي',
                    outputKey: 'نص السطر الدعائي',
                    required: false,
                    showIf: { field: 'has_tagline', equals: 'yes' },
                },
                {
                    id: 'include_tagline_in_identity',
                    type: 'yesno',
                    label: 'هل تريد إدراجه ضمن تطبيقات الهوية؟',
                    outputKey: 'إدراج السطر الدعائي',
                    required: false,
                    defaultValue: 'yes',
                    showIf: { field: 'has_tagline', equals: 'yes' },
                },
                {
                    id: 'competitors',
                    type: 'textarea',
                    label: 'منافسون أو مراجع يجب مراعاتها (اختياري)',
                    outputKey: 'المنافسون/المراجع',
                    required: false,
                    rows: 2,
                },
            ],
        },
        {
            id: 'style-addons-pricing',
            step: '03',
            icon: '💰',
            title: 'أسلوب الهوية والمخرجات والتسعير',
            desc: 'قنوات الاستخدام إرشادية فقط — لا تشتري خدماتاً إضافية تلقائياً',
            fields: [
                {
                    id: 'style',
                    type: 'multichip',
                    label: 'الأسلوب البصري المفضل (اختر المحدود لتجنب التناقض)',
                    outputKey: 'الأسلوب',
                    required: true,
                    options: [
                        { value: 'luxurious', label: 'فاخر' },
                        { value: 'modern', label: 'حديث' },
                        { value: 'minimal', label: 'بسيط' },
                        { value: 'formal', label: 'رسمي' },
                        { value: 'youthful', label: 'شبابي' },
                        { value: 'technical', label: 'تقني' },
                        { value: 'playful', label: 'مرح' },
                    ],
                },
                {
                    id: 'preferred_colors',
                    type: 'text',
                    label: 'ألوان مفضلة (اختياري)',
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
                    id: 'usage_channels',
                    type: 'multichip',
                    label: 'أين تتوقع استخدام الهوية؟ (إرشاد إبداعي فقط — لا يغيّر السعر)',
                    outputKey: 'قنوات الاستخدام',
                    required: true,
                    options: [
                        { value: 'social', label: 'سوشيال' },
                        { value: 'website', label: 'موقع' },
                        { value: 'store', label: 'متجر' },
                        { value: 'print', label: 'مطبوعات' },
                        { value: 'packaging', label: 'تغليف' },
                        { value: 'signage', label: 'لافتات' },
                        { value: 'app', label: 'تطبيق' },
                        { value: 'other', label: 'أخرى' },
                    ],
                },
                {
                    id: 'usage_channels_note_banner',
                    type: 'text',
                    label: 'اختيار «موقع / تغليف / تطبيق» هنا لا يعني شراء تصميم تلك القنوات — فقط يوجّه الأسلوب البصري',
                    outputKey: 'ملاحظة القنوات',
                    required: false,
                },
                {
                    id: 'visual_references',
                    type: 'url_list',
                    label: 'روابط هويات بصرية تعجبك (اختياري)',
                    outputKey: 'مراجع روابط',
                    required: false,
                    placeholder: 'https://',
                    addButtonLabel: 'إضافة مرجع +',
                },
                {
                    id: 'reference_files',
                    type: 'file',
                    label: 'رفع أمثلة مرجعية (اختياري)',
                    outputKey: 'ملفات مرجعية',
                    required: false,
                    multiple: true,
                },
                {
                    id: 'avoid_elements',
                    type: 'textarea',
                    label: 'ما الذي لا تريده في التصميم؟ (اختياري)',
                    outputKey: 'عناصر للتجنب',
                    required: false,
                    rows: 2,
                },
                {
                    id: 'design_notes',
                    type: 'textarea',
                    label: 'ملاحظات تصميم إضافية (اختياري)',
                    outputKey: 'ملاحظات التصميم',
                    required: false,
                    rows: 2,
                },
                {
                    id: 'included_apps_banner',
                    type: 'text',
                    label: 'مشمول في كل باقة: كرت أعمال لشخص واحد + ورق مراسلات + دليل استخدام مختصر PDF + ملفات الشعار المتفق عليها',
                    outputKey: 'المشمول دائماً',
                    required: false,
                },
                {
                    id: 'card_person_name',
                    type: 'text',
                    label: 'اسم الشخص على كرت الأعمال المشمول',
                    outputKey: 'اسم كرت الأعمال',
                    required: true,
                },
                {
                    id: 'card_job_title',
                    type: 'text',
                    label: 'المسمى الوظيفي على الكرت (اختياري)',
                    outputKey: 'مسمى الكرت',
                    required: false,
                },
                {
                    id: 'card_contact_on_print',
                    type: 'text',
                    label: 'وسيلة تواصل واحدة على الأقل تظهر على الكرت',
                    outputKey: 'تواصل الكرت',
                    required: true,
                },
                {
                    id: 'letterhead_company_name',
                    type: 'text',
                    label: 'الاسم الرسمي على ورق المراسلات',
                    outputKey: 'اسم ورق المراسلات',
                    required: true,
                },
                {
                    id: 'letterhead_details',
                    type: 'textarea',
                    label: 'تفاصيل رأس/تذييل/تواصل لورق المراسلات (اختياري)',
                    outputKey: 'تفاصيل ورق المراسلات',
                    required: false,
                    rows: 2,
                },
                {
                    id: 'addons_intro_banner',
                    type: 'text',
                    label: 'أي تطبيقات إضافية تريد تصميمها وتسليمها؟ (اختيارية — تُسعَّر بوضوح)',
                    outputKey: 'مقدمة الإضافات',
                    required: false,
                },
                addonYesNoField('envelope', 'مظروف معلَّم', 119, 'تصميم مظروف قياسي واحد'),
                {
                    id: 'envelope_sender_preference',
                    type: 'textarea',
                    label: 'اسم/عنوان المرسل أو تفضيل إخفاء بعض التفاصيل',
                    outputKey: 'تفاصيل المظروف',
                    required: false,
                    rows: 2,
                    showIf: { field: 'addon_envelope', equals: 'yes' },
                },
                addonYesNoField('email_signature', 'توقيع بريد', 79, 'توقيع واحد / شخص'),
                {
                    id: 'email_sig_name',
                    type: 'text',
                    label: 'الاسم في توقيع الإيميل',
                    outputKey: 'اسم التوقيع',
                    required: false,
                    showIf: { field: 'addon_email_signature', equals: 'yes' },
                },
                {
                    id: 'email_sig_email',
                    type: 'text',
                    label: 'البريد في التوقيع',
                    outputKey: 'بريد التوقيع',
                    required: false,
                    showIf: { field: 'addon_email_signature', equals: 'yes' },
                },
                addonYesNoField('social_cover', 'غلاف سوشيال', 99, 'غلاف واحد لمنصة واحدة'),
                {
                    id: 'social_cover_platform',
                    type: 'text',
                    label: 'المنصة واسم الحساب (اختياري: نص الغلاف)',
                    outputKey: 'منصة الغلاف',
                    required: false,
                    showIf: { field: 'addon_social_cover', equals: 'yes' },
                },
                addonYesNoField('social_post_template', 'قالب منشور', 99, 'قالب/صيغة واحدة'),
                {
                    id: 'social_post_use',
                    type: 'text',
                    label: 'المنصة والاستخدام/نوع المحتوى (اختياري)',
                    outputKey: 'استخدام قالب المنشور',
                    required: false,
                    showIf: { field: 'addon_social_post_template', equals: 'yes' },
                },
                addonYesNoField('social_story_template', 'قالب ستوري', 79, 'قالب/صيغة واحدة'),
                {
                    id: 'social_story_use',
                    type: 'text',
                    label: 'المنصة والاستخدام (اختياري)',
                    outputKey: 'استخدام قالب الستوري',
                    required: false,
                    showIf: { field: 'addon_social_story_template', equals: 'yes' },
                },
                addonYesNoField('corporate_folder', 'فولدر شركات', 229, 'تصميم قياسي — يعتمد على دايلاين المطبعة'),
                {
                    id: 'folder_purpose',
                    type: 'text',
                    label: 'غرض الفولدر والنصوص المطلوبة',
                    outputKey: 'غرض الفولدر',
                    required: false,
                    showIf: { field: 'addon_corporate_folder', equals: 'yes' },
                },
                {
                    id: 'folder_dieline_status',
                    type: 'radio',
                    label: 'حالة دايلاين المطبعة',
                    outputKey: 'دايلاين الفولدر',
                    required: false,
                    options: [
                        { value: 'now', label: 'سأرفعه الآن' },
                        { value: 'later', label: 'لاحقاً (يتوقف الإنتاج)' },
                        { value: 'none', label: 'غير متوفر حالياً' },
                    ],
                    showIf: { field: 'addon_corporate_folder', equals: 'yes' },
                },
                {
                    id: 'folder_dieline_file',
                    type: 'file',
                    label: 'رفع دايلاين الفولدر',
                    outputKey: 'ملف دايلاين الفولدر',
                    required: false,
                    multiple: true,
                    showIf: { field: 'folder_dieline_status', equals: 'now' },
                },
                {
                    id: 'folder_dieline_later',
                    type: 'checkbox',
                    label: 'سأزوّد الدايلاين لاحقاً',
                    outputKey: 'دايلاين لاحقاً',
                    required: false,
                    placeholder: 'لاحقاً',
                    showIf: { field: 'folder_dieline_status', equals: 'later' },
                },
                addonYesNoField('employee_id', 'بطاقة موظف', 119, 'تصميم لشخص واحد'),
                {
                    id: 'employee_id_name',
                    type: 'text',
                    label: 'الاسم والتفاصيل الظاهرة على البطاقة',
                    outputKey: 'تفاصيل بطاقة الموظف',
                    required: false,
                    showIf: { field: 'addon_employee_id', equals: 'yes' },
                },
                addonYesNoField('presentation_template', 'قالب عرض تقديمي', 299, 'حتى 5 شرائح'),
                {
                    id: 'presentation_use',
                    type: 'textarea',
                    label: 'الاستخدام وأنواع الأقسام/محتوى نموذجي',
                    outputKey: 'تفاصيل العرض',
                    required: false,
                    rows: 2,
                    showIf: { field: 'addon_presentation_template', equals: 'yes' },
                },
                addonYesNoField('expanded_guide', 'دليل موسَّع', 399, 'يستبدل الدليل المختصر'),
                {
                    id: 'third_logo_concept',
                    type: 'yesno',
                    label: 'هل تريد مفهوماً ثالثاً مستقلاً للشعار؟ (+250 ر.س)',
                    outputKey: 'مفهوم شعار ثالث',
                    required: true,
                    defaultValue: 'no',
                    showIf: { field: 'logo_status', equals: ['new_logo', 'refresh_logo'] },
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
                    label: 'الاستعجال عبر حاسبة الطلبات المستعجلة (/#calculatorSection) — لا رسوم عاجلة في هذه الصفحة',
                    outputKey: 'ملاحظة الاستعجال',
                    required: false,
                    showIf: { field: 'rush_requested', equals: 'yes' },
                },
            ],
        },
        {
            id: 'review',
            step: '04',
            icon: '✅',
            title: 'المراجعة والشروط',
            desc: 'ملخص السعر والنطاق والشروط الخاصة باختيارك فقط',
            fields: [
                {
                    id: 'visual_identity_terms',
                    type: 'visual_identity_terms',
                    label: 'شروط وأحكام الهوية البصرية لطلبك',
                    outputKey: 'ملخص الشروط',
                    required: false,
                },
                {
                    id: 'terms_ack',
                    type: 'checkbox',
                    label: 'أؤكد أنني راجعت تفاصيل الطلب واطلعت على الشروط المنطبقة على الباقة والإضافات المختارة وأوافق عليها',
                    outputKey: 'الموافقة على الشروط',
                    required: true,
                    placeholder: 'أوافق على الشروط المنطبقة على اختياري',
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
