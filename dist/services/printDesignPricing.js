"use strict";
/**
 * Print Design service — dynamic multi-item pricing v1.0 (spec).
 * Design/digital files only — no physical printing or shipping.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PRINT_DESIGN_FORM_V1 = exports.PRINT_TYPE_OPTIONS = exports.DEFAULT_PRINT_DESIGN_PRICING = exports.PRINT_DESIGN_PRICING_VERSION = exports.PRINT_DESIGN_SERVICE_ID = void 0;
exports.isWritingEligible = isWritingEligible;
exports.parsePrintDesignPricingConfig = parsePrintDesignPricingConfig;
exports.normalizePrintDesignAnswers = normalizePrintDesignAnswers;
exports.emptyPrintItem = emptyPrintItem;
exports.sizeOptionsForType = sizeOptionsForType;
exports.revisionsForType = revisionsForType;
exports.leadTimeForType = leadTimeForType;
exports.computePrintItemSubtotal = computePrintItemSubtotal;
exports.computePrintDesignQuote = computePrintDesignQuote;
exports.validatePrintItemsConfig = validatePrintItemsConfig;
exports.validatePrintDesignItems = validatePrintDesignItems;
exports.buildPrintDesignDeliveryMeta = buildPrintDesignDeliveryMeta;
exports.buildPrintDesignTermsSnapshot = buildPrintDesignTermsSnapshot;
exports.PRINT_DESIGN_SERVICE_ID = 'print-design';
exports.PRINT_DESIGN_PRICING_VERSION = 'print-design-v1.0';
exports.DEFAULT_PRINT_DESIGN_PRICING = {
    version: exports.PRINT_DESIGN_PRICING_VERSION,
    promotionEnabled: true,
    editableAiSAR: 75,
    types: {
        flyer: { regularSAR: 249, launchSAR: 149, labelAr: 'فلاير' },
        brochure: { regularSAR: 449, launchSAR: 299, labelAr: 'بروشور' },
        roll_up: { regularSAR: 299, launchSAR: 199, labelAr: 'رول أب' },
        letterhead: { regularSAR: 199, launchSAR: 129, labelAr: 'ورق مراسلات' },
        envelope: { regularSAR: 179, launchSAR: 119, labelAr: 'مظروف' },
        menu: { regularSAR: 399, launchSAR: 249, labelAr: 'قائمة طعام' },
        price_list: { regularSAR: 249, launchSAR: 149, labelAr: 'قائمة أسعار' },
        folder: { regularSAR: 349, launchSAR: 229, labelAr: 'ملف / فولدر' },
        packaging: { regularSAR: 499, launchSAR: 349, labelAr: 'تغليف' },
    },
};
exports.PRINT_TYPE_OPTIONS = [
    { value: 'flyer', label: 'فلاير' },
    { value: 'brochure', label: 'بروشور' },
    { value: 'roll_up', label: 'رول أب' },
    { value: 'letterhead', label: 'ورق مراسلات' },
    { value: 'envelope', label: 'مظروف' },
    { value: 'menu', label: 'قائمة طعام' },
    { value: 'price_list', label: 'قائمة أسعار' },
    { value: 'folder', label: 'ملف / فولدر' },
    { value: 'packaging', label: 'تغليف' },
    { value: 'other', label: 'أخرى (عرض سعر يدوي)' },
];
const WRITING_ELIGIBLE = ['flyer', 'brochure', 'roll_up'];
function isWritingEligible(type) {
    return WRITING_ELIGIBLE.includes(type);
}
function asInt(v) {
    const n = typeof v === 'number' ? v : parseInt(String(v ?? ''), 10);
    return Number.isFinite(n) ? n : null;
}
function roundSAR(n) {
    return Math.round(n * 100) / 100;
}
function parsePrintDesignPricingConfig(raw) {
    if (!raw || typeof raw !== 'object')
        return structuredClone(exports.DEFAULT_PRINT_DESIGN_PRICING);
    const c = raw;
    return {
        ...exports.DEFAULT_PRINT_DESIGN_PRICING,
        ...c,
        version: String(c.version || exports.DEFAULT_PRINT_DESIGN_PRICING.version),
        promotionEnabled: typeof c.promotionEnabled === 'boolean'
            ? c.promotionEnabled
            : exports.DEFAULT_PRINT_DESIGN_PRICING.promotionEnabled,
        editableAiSAR: asInt(c.editableAiSAR) ?? exports.DEFAULT_PRINT_DESIGN_PRICING.editableAiSAR,
        types: {
            ...exports.DEFAULT_PRINT_DESIGN_PRICING.types,
            ...(c.types || {}),
        },
    };
}
function normalizePrintDesignAnswers(answers) {
    const out = { ...answers };
    if (!Array.isArray(out.print_items) || out.print_items.length === 0) {
        out.print_items = [emptyPrintItem()];
    }
    return out;
}
function emptyPrintItem() {
    return {
        print_type: '',
        size_option: '',
        sides: 'one',
        page_count: '1',
        language: 'ar',
        separate_lang_version: 'no',
        content_mode: '',
        content_intake: 'upload',
        content_text: '',
        content_file: [],
        wants_print_ready: 'yes',
        wants_ai: 'no',
        dieline_status: '',
        dieline_file: [],
        brief: {},
        quote_only: false,
    };
}
/** Size / structure add-ons and defaults per type */
function sizeOptionsForType(type) {
    switch (type) {
        case 'flyer':
            return [
                { value: 'a6_one', label: 'A6 — وجه واحد', addOnSAR: 0 },
                { value: 'a5_one', label: 'A5 — وجه واحد (افتراضي)', addOnSAR: 0, default: true },
                { value: 'a5_two', label: 'A5 — وجهان', addOnSAR: 50 },
                { value: 'a4_one', label: 'A4 — وجه واحد', addOnSAR: 40 },
                { value: 'a4_two', label: 'A4 — وجهان', addOnSAR: 90 },
            ];
        case 'brochure':
            return [
                {
                    value: 'a4_trifold',
                    label: 'A4 ثلاثي الطي (6 ألواح) — افتراضي',
                    addOnSAR: 0,
                    default: true,
                },
                { value: 'a4_bifold', label: 'A4 ثنائي الطي (4 ألواح)', addOnSAR: 0 },
                { value: 'a5_booklet_8', label: 'كتيّب A5 حتى 8 صفحات', addOnSAR: 200 },
            ];
        case 'roll_up':
            return [
                { value: '80x200', label: '80×200 سم', addOnSAR: 0 },
                { value: '85x200', label: '85×200 سم (افتراضي)', addOnSAR: 0, default: true },
                { value: '100x200', label: '100×200 سم', addOnSAR: 40 },
                { value: '120x200', label: '120×200 سم', addOnSAR: 80 },
            ];
        case 'letterhead':
            return [
                { value: 'a4', label: 'A4 (افتراضي)', addOnSAR: 0, default: true },
                { value: 'a5', label: 'A5', addOnSAR: 0 },
            ];
        case 'envelope':
            return [
                { value: 'dl', label: 'DL (افتراضي)', addOnSAR: 0, default: true },
                { value: 'c5', label: 'C5', addOnSAR: 20 },
                { value: 'c4', label: 'C4', addOnSAR: 40 },
            ];
        case 'menu':
            return [
                { value: 'a5_2', label: 'A5 — صفحتان', addOnSAR: 0 },
                { value: 'a4_2', label: 'A4 — صفحتان (افتراضي)', addOnSAR: 0, default: true },
                { value: 'a3_2', label: 'A3 — صفحتان', addOnSAR: 40 },
                { value: '10x21_2', label: '10×21 سم — صفحتان', addOnSAR: 0 },
            ];
        case 'price_list':
            return [
                { value: 'a5_1', label: 'A5 — صفحة واحدة', addOnSAR: 0 },
                { value: 'a4_1', label: 'A4 — صفحة واحدة (افتراضي)', addOnSAR: 0, default: true },
                { value: 'a3_1', label: 'A3 — صفحة واحدة', addOnSAR: 40 },
            ];
        case 'folder':
            return [
                {
                    value: 'a4_one_pocket',
                    label: 'A4 جيب واحد (افتراضي)',
                    addOnSAR: 0,
                    default: true,
                },
                { value: 'a4_two_pocket', label: 'A4 جيبان', addOnSAR: 60 },
                { value: 'custom_dieline', label: 'قالب قص معتمد من المطبعة', addOnSAR: 0 },
            ];
        case 'packaging':
            return [
                { value: 'box', label: 'علبة — على دايلاين المورد', addOnSAR: 0, default: true },
                { value: 'bag', label: 'كيس ورقي — على دايلاين المورد', addOnSAR: 0 },
                { value: 'label', label: 'ملصق منتج — على دايلاين المورد', addOnSAR: 0 },
                { value: 'sleeve', label: 'غلاف/سليف — على دايلاين المورد', addOnSAR: 0 },
            ];
        default:
            return [{ value: 'custom', label: 'حسب العرض', addOnSAR: 0, default: true }];
    }
}
function contentAddOnSAR(type, size, mode) {
    if (!isWritingEligible(type))
        return 0;
    if (mode === 'ready' || !mode)
        return 0;
    if (type === 'flyer')
        return mode === 'rewrite' ? 40 : mode === 'write' ? 80 : 0;
    if (type === 'roll_up')
        return mode === 'rewrite' ? 30 : mode === 'write' ? 60 : 0;
    if (type === 'brochure') {
        const booklet = size === 'a5_booklet_8';
        if (mode === 'rewrite')
            return booklet ? 160 : 90;
        if (mode === 'write')
            return booklet ? 320 : 180;
    }
    return 0;
}
function menuExtraPagesAddOn(size, pageCount) {
    // Base includes 2 pages; each beyond +70. A3 already has +40 in size.
    const basePages = 2;
    return Math.max(0, pageCount - basePages) * 70;
}
function priceListExtraPagesAddOn(pageCount) {
    return Math.max(0, pageCount - 1) * 60;
}
function revisionsForType(type, size) {
    switch (type) {
        case 'flyer':
            return { included: 2, extraSAR: 40 };
        case 'brochure':
            return size === 'a5_booklet_8'
                ? { included: 3, extraSAR: 120 }
                : { included: 3, extraSAR: 75 };
        case 'roll_up':
            return { included: 2, extraSAR: 50 };
        case 'letterhead':
        case 'envelope':
            return { included: 2, extraSAR: 30 };
        case 'menu':
            return { included: 3, extraSAR: 60 };
        case 'price_list':
            return { included: 2, extraSAR: 40 };
        case 'folder':
            return { included: 3, extraSAR: 60 };
        case 'packaging':
            return { included: 3, extraSAR: 100 };
        default:
            return { included: 0, extraSAR: 0 };
    }
}
function leadTimeForType(type, size) {
    switch (type) {
        case 'flyer':
            return '3–5 أيام عمل';
        case 'brochure':
            return size === 'a5_booklet_8' ? '7–10 أيام عمل' : '5–7 أيام عمل';
        case 'roll_up':
            return '3–5 أيام عمل';
        case 'letterhead':
        case 'envelope':
            return '2–4 أيام عمل';
        case 'menu':
            return '5–7 أيام عمل';
        case 'price_list':
            return '3–5 أيام عمل';
        case 'folder':
            return '5–7 أيام عمل';
        case 'packaging':
            return '7–10 أيام عمل';
        default:
            return 'يُحدَّد في عرض السعر';
    }
}
function sizeAddOn(type, size) {
    const opt = sizeOptionsForType(type).find((o) => o.value === size);
    return opt?.addOnSAR ?? 0;
}
function sizeLabel(type, size) {
    return sizeOptionsForType(type).find((o) => o.value === size)?.label || size || '—';
}
function typeLabel(type, config) {
    if (type === 'other')
        return 'أخرى';
    return config.types[type]?.labelAr || type;
}
function itemAwaiting(item) {
    const pending = [];
    if (isWritingEligible(String(item.print_type || ''))) {
        if (item.content_mode === 'ready' || item.content_mode === 'rewrite') {
            if (item.content_intake === 'later')
                pending.push('محتوى التصميم');
        }
    }
    if ((item.print_type === 'folder' || item.print_type === 'packaging') &&
        item.dieline_status === 'later') {
        pending.push('قالب القص / الدايلاين');
    }
    return pending;
}
function computePrintItemSubtotal(item, config) {
    const type = String(item.print_type || '');
    if (!type)
        return { ok: false, message: 'يرجى اختيار نوع المطبوع' };
    if (type === 'other') {
        return { ok: true, subtotalSAR: 0, quoteOnly: true, lines: [] };
    }
    const meta = config.types[type];
    if (!meta)
        return { ok: false, message: 'نوع مطبوع غير صالح' };
    const size = String(item.size_option || '');
    if (!size)
        return { ok: false, message: `يرجى اختيار المقاس لـ ${meta.labelAr}` };
    let sub = config.promotionEnabled ? meta.launchSAR : meta.regularSAR;
    const lines = [
        {
            key: `base_${type}`,
            label: `${meta.labelAr} — أساسي`,
            amountSAR: sub,
        },
    ];
    const sizeExtra = sizeAddOn(type, size);
    if (sizeExtra) {
        sub += sizeExtra;
        lines.push({ key: `size_${type}`, label: `مقاس/هيكل — ${sizeLabel(type, size)}`, amountSAR: sizeExtra });
    }
    // Extra pages for menu/price list via page_count
    const pages = Math.max(1, asInt(item.page_count) || (type === 'menu' ? 2 : 1));
    if (type === 'menu') {
        const extra = menuExtraPagesAddOn(size, pages);
        if (extra) {
            sub += extra;
            lines.push({ key: 'menu_pages', label: `صفحات إضافية (${pages - 2})`, amountSAR: extra });
        }
    }
    if (type === 'price_list') {
        const extra = priceListExtraPagesAddOn(pages);
        if (extra) {
            sub += extra;
            lines.push({ key: 'plist_pages', label: `صفحات إضافية (${pages - 1})`, amountSAR: extra });
        }
    }
    // Letterhead second language version
    if (type === 'letterhead' && String(item.separate_lang_version || '') === 'yes') {
        sub += 40;
        lines.push({ key: 'letterhead_lang', label: 'نسخة لغة إضافية لورق المراسلات', amountSAR: 40 });
    }
    else if (type !== 'letterhead' &&
        String(item.separate_lang_version || '') === 'yes' &&
        String(item.language || '') === 'both') {
        // Spec: other separate-language versions without approved price → manual quote
        return {
            ok: false,
            message: `النسخة اللغوية المنفصلة لـ ${meta.labelAr} تتطلب عرض سعر يدوي`,
        };
    }
    const contentMode = String(item.content_mode || '');
    if (isWritingEligible(type)) {
        if (!['ready', 'rewrite', 'write'].includes(contentMode)) {
            return { ok: false, message: `يرجى اختيار حالة المحتوى لـ ${meta.labelAr}` };
        }
        const cAdd = contentAddOnSAR(type, size, contentMode);
        if (cAdd) {
            sub += cAdd;
            lines.push({
                key: `content_${type}`,
                label: contentMode === 'rewrite'
                    ? 'إعادة صياغة المحتوى'
                    : 'كتابة محتوى تسويقي',
                amountSAR: cAdd,
            });
        }
    }
    if (String(item.wants_ai || '') === 'yes') {
        sub += config.editableAiSAR;
        lines.push({
            key: `ai_${type}`,
            label: 'ملف مصدر Illustrator (.ai)',
            amountSAR: config.editableAiSAR,
        });
    }
    return { ok: true, subtotalSAR: roundSAR(sub), quoteOnly: false, lines };
}
function computePrintDesignQuote(answersInput, configInput) {
    const answers = normalizePrintDesignAnswers(answersInput || {});
    const config = parsePrintDesignPricingConfig(configInput);
    const items = Array.isArray(answers.print_items)
        ? answers.print_items
        : [];
    if (!items.length)
        return { ok: false, message: 'أضف مطبوعة واحدة على الأقل' };
    const lines = [];
    const itemSummaries = [];
    let pretax = 0;
    let hasQuoteOnly = false;
    let catalogStartRegular = config.types.envelope.regularSAR;
    let catalogStartLaunch = config.types.envelope.launchSAR;
    for (let i = 0; i < items.length; i++) {
        const item = items[i] || {};
        const type = String(item.print_type || '');
        const size = String(item.size_option || '');
        const computed = computePrintItemSubtotal(item, config);
        if (!computed.ok)
            return { ok: false, message: computed.message };
        if (computed.quoteOnly) {
            hasQuoteOnly = true;
            itemSummaries.push({
                index: i,
                type,
                labelAr: 'أخرى',
                sizeLabel: size || '—',
                subtotalSAR: 0,
                revisionsIncluded: 0,
                revisionExtraSAR: 0,
                leadTimeAr: leadTimeForType('other', ''),
                contentMode: '',
                awaiting: itemAwaiting(item),
                quoteOnly: true,
            });
            continue;
        }
        pretax += computed.subtotalSAR;
        for (const ln of computed.lines) {
            lines.push({
                ...ln,
                key: `item${i}_${ln.key}`,
                label: `بند ${i + 1}: ${ln.label}`,
            });
        }
        const rev = revisionsForType(type, size);
        itemSummaries.push({
            index: i,
            type,
            labelAr: typeLabel(type, config),
            sizeLabel: sizeLabel(type, size),
            subtotalSAR: computed.subtotalSAR,
            revisionsIncluded: rev.included,
            revisionExtraSAR: rev.extraSAR,
            leadTimeAr: leadTimeForType(type, size),
            contentMode: String(item.content_mode || ''),
            awaiting: itemAwaiting(item),
            quoteOnly: false,
        });
    }
    const pretaxSubtotalSAR = roundSAR(pretax);
    let expressFeeSAR = 0;
    const trusted = answers.__expressQuote;
    const quote = trusted && typeof trusted === 'object' && !Array.isArray(trusted)
        ? trusted
        : null;
    if (quote && String(quote.status || '') === 'approved' && typeof quote.feeSAR === 'number' && quote.feeSAR >= 0) {
        expressFeeSAR = quote.feeSAR;
    }
    const pretaxTotalSAR = roundSAR(pretaxSubtotalSAR + expressFeeSAR);
    let blockCheckout;
    if (hasQuoteOnly && items.every((it) => String(it.print_type || '') === 'other')) {
        blockCheckout =
            'هذا الطلب للعرض اليدوي فقط — تواصل معنا لتأكيد السعر قبل الإضافة للسلة.';
    }
    else if (hasQuoteOnly) {
        blockCheckout =
            'أحد البنود من نوع «أخرى» ويتطلب عرض سعر يدوي. أزلْه أو استبدله بنوع مسعّر تلقائياً.';
    }
    if (expressFeeSAR) {
        lines.push({
            key: 'express',
            label: 'رسوم أولوية التنفيذ (معتمدة)',
            amountSAR: expressFeeSAR,
        });
    }
    lines.push({ key: 'preliminary_note', label: 'يبدأ من', amountSAR: 0 });
    return {
        ok: true,
        pricingRuleVersion: config.version,
        promotionEnabled: config.promotionEnabled,
        isPreliminary: true,
        baseStandardSAR: catalogStartRegular,
        baseActiveSAR: config.promotionEnabled ? catalogStartLaunch : catalogStartRegular,
        pretaxSubtotalSAR,
        pretaxTotalSAR,
        itemCount: items.length,
        hasQuoteOnly,
        blockCheckout,
        lines,
        itemSummaries,
    };
}
/** Step 02: type / size / modes — before content briefs. */
function validatePrintItemsConfig(answers) {
    const items = Array.isArray(answers.print_items)
        ? answers.print_items
        : [];
    if (!items.length)
        return 'أضف مطبوعة واحدة على الأقل';
    for (let i = 0; i < items.length; i++) {
        const item = items[i] || {};
        const type = String(item.print_type || '');
        const n = i + 1;
        if (!type)
            return `اختر نوع المطبوع للبند ${n}`;
        if (type === 'other') {
            if (!String(item.item_label || item.brief?.description || '').trim()) {
                return `صف المطبوعة المطلوبة للبند ${n} (عرض يدوي)`;
            }
            continue;
        }
        if (!String(item.size_option || ''))
            return `اختر المقاس للبند ${n}`;
        if (!String(item.language || ''))
            return `اختر اللغة للبند ${n}`;
        if (!['yes', 'no'].includes(String(item.wants_print_ready || ''))) {
            return `حدد هل تحتاج ملف طباعة جاهز للبند ${n}`;
        }
        if (!['yes', 'no'].includes(String(item.wants_ai || ''))) {
            return `حدد هل تحتاج ملف .ai للبند ${n}`;
        }
        if (isWritingEligible(type)) {
            const mode = String(item.content_mode || '');
            if (!['ready', 'rewrite', 'write'].includes(mode)) {
                return `اختر حالة المحتوى للبند ${n}`;
            }
        }
        if (type === 'folder' || type === 'packaging') {
            if (!['now', 'later'].includes(String(item.dieline_status || ''))) {
                return `حدد حالة قالب القص للبند ${n}`;
            }
        }
        if (type !== 'letterhead' &&
            String(item.separate_lang_version || '') === 'yes') {
            return `النسخة اللغوية المنفصلة للبند ${n} تتطلب عرض سعر يدوي — ألغِها أو اختر «أخرى»`;
        }
    }
    return null;
}
/** Full validation including Step 03 content / dieline files. */
function validatePrintDesignItems(answers) {
    const cfgErr = validatePrintItemsConfig(answers);
    if (cfgErr)
        return cfgErr;
    const items = Array.isArray(answers.print_items)
        ? answers.print_items
        : [];
    for (let i = 0; i < items.length; i++) {
        const item = items[i] || {};
        const type = String(item.print_type || '');
        const n = i + 1;
        if (type === 'other')
            continue;
        if (isWritingEligible(type)) {
            const mode = String(item.content_mode || '');
            if (mode === 'ready' || mode === 'rewrite') {
                const intake = String(item.content_intake || '');
                if (!['upload', 'manual', 'later'].includes(intake)) {
                    return `اختر طريقة تزويد المحتوى للبند ${n}`;
                }
                if (intake === 'manual' && !String(item.content_text || '').trim()) {
                    return `أدخل نص المحتوى للبند ${n}`;
                }
                if (intake === 'upload') {
                    const files = Array.isArray(item.content_file) ? item.content_file : [];
                    const has = files.some((f) => f && typeof f === 'object' && typeof f.id === 'string');
                    if (!has)
                        return `ارفع ملف المحتوى للبند ${n} أو اختر «لاحقاً»`;
                }
            }
            if (mode === 'write') {
                const brief = item.brief || {};
                if (type === 'flyer' && !String(brief.purpose || '').trim()) {
                    return `غرض الإعلان مطلوب للبند ${n}`;
                }
                if (type === 'flyer' && !String(brief.product_or_event || '').trim()) {
                    return `المنتج/الفعالية مطلوب للبند ${n}`;
                }
                if (type === 'flyer' && !String(brief.cta || '').trim()) {
                    return `دعوة الإجراء (CTA) مطلوبة للبند ${n}`;
                }
                if (type === 'brochure' && !String(brief.purpose || '').trim()) {
                    return `غرض البروشور مطلوب للبند ${n}`;
                }
                if (type === 'brochure' && !String(brief.featured_name || '').trim()) {
                    return `اسم النشاط/المنتج مطلوب للبند ${n}`;
                }
                if (type === 'brochure' && !String(brief.sections_facts || '').trim()) {
                    return `الأقسام والحقائق مطلوبة للبند ${n}`;
                }
                if (type === 'roll_up' && !String(brief.place_of_use || '').trim()) {
                    return `مكان استخدام الرول أب مطلوب للبند ${n}`;
                }
                if (type === 'roll_up' && !String(brief.objective || '').trim()) {
                    return `الهدف الرئيسي مطلوب للبند ${n}`;
                }
                if (type === 'roll_up' && !String(brief.highlights || '').trim()) {
                    return `أبرز ثلاث نقاط مطلوبة للبند ${n}`;
                }
            }
        }
        if (type === 'folder' || type === 'packaging') {
            if (item.dieline_status === 'now') {
                const files = Array.isArray(item.dieline_file) ? item.dieline_file : [];
                const has = files.some((f) => f && typeof f === 'object' && typeof f.id === 'string');
                if (!has)
                    return `ارفع قالب القص للبند ${n}`;
            }
        }
        if (type === 'menu') {
            const brief = item.brief || {};
            if (!String(brief.brand_name || '').trim()) {
                return `اسم المطعم/البراند مطلوب للبند ${n}`;
            }
            if (!String(brief.menu_data || '').trim() &&
                !(Array.isArray(item.content_file) && item.content_file.length) &&
                String(item.content_intake || '') !== 'later') {
                return `بيانات القائمة والأسعار مطلوبة للبند ${n}`;
            }
        }
        if (type === 'price_list') {
            const brief = item.brief || {};
            if (!String(brief.items_prices || '').trim() &&
                !(Array.isArray(item.content_file) && item.content_file.length) &&
                String(item.content_intake || '') !== 'later') {
                return `أسماء المنتجات والأسعار مطلوبة للبند ${n}`;
            }
        }
        if (type === 'letterhead') {
            const brief = item.brief || {};
            if (!String(brief.display_name || '').trim()) {
                return `اسم الشركة الظاهر مطلوب للبند ${n}`;
            }
            if (!String(brief.contact_on_print || '').trim()) {
                return `وسيلة تواصل ظاهرة واحدة على الأقل مطلوبة للبند ${n}`;
            }
        }
        if (type === 'envelope') {
            const brief = item.brief || {};
            if (!String(brief.display_name || '').trim()) {
                return `اسم الشركة على المظروف مطلوب للبند ${n}`;
            }
            if (!String(brief.sender_or_recipient || '').trim()) {
                return `حدد طباعة المرسل فقط أو حجز مساحة المستلم للبند ${n}`;
            }
        }
        if (type === 'folder') {
            const brief = item.brief || {};
            if (!String(brief.display_name || '').trim()) {
                return `اسم الشركة على الفولدر مطلوب للبند ${n}`;
            }
            if (!String(brief.intended_use || '').trim()) {
                return `الاستخدام المقصود مطلوب للبند ${n}`;
            }
        }
        if (type === 'packaging') {
            const brief = item.brief || {};
            if (!String(brief.product_name || '').trim()) {
                return `اسم المنتج مطلوب للبند ${n}`;
            }
            if (!String(brief.pack_volume || '').trim()) {
                return `حجم/سعة العبوة مطلوب للبند ${n}`;
            }
            if (!String(brief.pack_text || '').trim() &&
                !(Array.isArray(item.content_file) && item.content_file.length) &&
                String(item.content_intake || '') !== 'later') {
                return `نصوص التغليف النهائية مطلوبة للبند ${n}`;
            }
        }
    }
    return null;
}
function buildPrintDesignDeliveryMeta(answers) {
    const pending = [];
    if (String(answers.logo_later || '') === 'yes')
        pending.push('شعار الشركة');
    if (String(answers.identity_later || '') === 'yes')
        pending.push('ملفات الهوية');
    const items = Array.isArray(answers.print_items)
        ? answers.print_items
        : [];
    items.forEach((it, idx) => {
        for (const a of itemAwaiting(it)) {
            pending.push(`بند ${idx + 1}: ${a}`);
        }
    });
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
function buildPrintDesignTermsSnapshot(answers, quote) {
    const common = [
        'هذه الخدمة تصميم رقمي فقط — الطباعة الورقية والشحن غير مشمولين.',
        '«التعديلات» تعني تقديم طلبات تغيير مجمّعة ضمن النطاق المتفق عليه، وليست إعادة تصميم كاملة.',
        'أخطاء كوبالت تُصلح مجاناً ولا تُحسب من التعديلات المشمولة.',
        'تغيير المقاس/النطاق/المحتوى الجذري بعد البدء يُسعَّر منفصلاً قبل التنفيذ.',
        'يبدأ عدّ أيام التسليم بعد الدفع واكتمال الملفات/المحتوى المطلوب واعتماد النطاق.',
        'العميل مسؤول عن صحة الأسماء والأسعار والبيانات التي يزوّدها.',
    ];
    const items = quote.itemSummaries.map((s) => {
        const bullets = [
            `المقاس/الهيئة: ${s.sizeLabel}`,
            s.quoteOnly
                ? 'السعر ومدة التسليم وعدد التعديلات تُحدَّد في عرض السعر اليدوي.'
                : `التعديلات المشمولة: ${s.revisionsIncluded} — أي تعديل إضافي: ${s.revisionExtraSAR} ر.س`,
            s.quoteOnly ? null : `مدة التسليم التقديرية: ${s.leadTimeAr}`,
            s.contentMode
                ? `وضع المحتوى: ${s.contentMode === 'ready'
                    ? 'محتوى نهائي'
                    : s.contentMode === 'rewrite'
                        ? 'إعادة صياغة'
                        : 'كتابة كوبالت'}`
                : null,
            s.awaiting.length ? `بانتظار: ${s.awaiting.join('، ')}` : null,
            `سعر البند التقديري: ${s.subtotalSAR} ر.س`,
        ].filter(Boolean);
        return { title: `بند ${s.index + 1} — ${s.labelAr}`, bullets };
    });
    return { common, items, generatedAt: new Date().toISOString() };
}
/** Arabic FormDefinition v1.0 — print-design */
exports.PRINT_DESIGN_FORM_V1 = {
    version: 2,
    stepLabels: [
        'بيانات الشركة والتواصل',
        'اختيار المطبوعات والتسعير',
        'محتوى وملفات كل بند',
        'الشروط والمراجعة',
    ],
    guaranteesTitle: 'ضمانات تصميم المطبوعات',
    guarantees: [
        {
            icon: '🖨️',
            title: 'تصميم رقمي فقط',
            desc: 'نسلّم ملفات التصميم؛ الطباعة والشحن غير مشمولين.',
        },
        {
            icon: '✏️',
            title: 'تعديلات ضمن النطاق',
            desc: 'عدد التعديلات المشمولة يظهر حسب نوع كل مطبوعة في ملخص الشروط.',
        },
        {
            icon: '⏱️',
            title: 'مدد تسليم حسب النوع',
            desc: 'يبدأ العد بعد اكتمال الملفات والمحتوى المطلوب — وليس عند إرسال النموذج فقط.',
        },
        {
            icon: '📁',
            title: 'ملف .ai اختياري',
            desc: 'مصدر Illustrator يُضاف برسوم واضحة لكل بند عند الطلب.',
        },
    ],
    sections: [
        {
            id: 'client-contact',
            step: '01',
            icon: '🏢',
            title: 'بيانات الشركة والتواصل',
            desc: 'بيانات مشتركة لكل بنود المطبوعات في هذا الطلب',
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
                    label: 'هل تمتلك شركتك موقعًا أو حسابات تواصل؟',
                    outputKey: 'الحضور الرقمي',
                    required: true,
                    options: [
                        { value: 'both', label: 'موقع وحسابات تواصل' },
                        { value: 'website_only', label: 'موقع فقط' },
                        { value: 'social_only', label: 'حسابات تواصل فقط' },
                        { value: 'none', label: 'لا يوجد حاليًا' },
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
                    label: 'سأضيف رابط الموقع لاحقًا',
                    outputKey: 'الموقع لاحقًا',
                    required: false,
                    placeholder: 'سأضيف الرابط لاحقًا',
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
                    label: 'سأضيف روابط التواصل لاحقًا',
                    outputKey: 'السوشيال لاحقًا',
                    required: false,
                    placeholder: 'سأضيف الروابط لاحقًا',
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
            id: 'print-config',
            step: '02',
            icon: '💰',
            title: 'اختيار المطبوعات والتسعير',
            desc: 'أضف بندًا أو أكثر — كل بند له مقاسه وسعره ومدة تسليمه',
            fields: [
                {
                    id: 'logo_upload',
                    type: 'file',
                    label: 'ارفع شعار الشركة (مطلوب)',
                    outputKey: 'الشعار',
                    required: false,
                    multiple: true,
                },
                {
                    id: 'logo_later',
                    type: 'checkbox',
                    label: 'سأرفع الشعار لاحقًا',
                    outputKey: 'الشعار لاحقًا',
                    required: false,
                    placeholder: 'سأرفع الشعار لاحقًا',
                },
                {
                    id: 'has_visual_identity',
                    type: 'yesno',
                    label: 'هل لديك هوية بصرية / دليل ألوان وخطوط؟',
                    outputKey: 'يوجد هوية بصرية',
                    required: true,
                },
                {
                    id: 'identity_files',
                    type: 'file',
                    label: 'ارفع ملفات الهوية أو إرشادات البراند',
                    outputKey: 'ملفات الهوية',
                    required: false,
                    multiple: true,
                    showIf: { field: 'has_visual_identity', equals: 'yes' },
                },
                {
                    id: 'identity_later',
                    type: 'checkbox',
                    label: 'سأزوّد ملفات الهوية لاحقًا',
                    outputKey: 'الهوية لاحقًا',
                    required: false,
                    placeholder: 'سأزوّد الملفات لاحقًا',
                    showIf: { field: 'has_visual_identity', equals: 'yes' },
                },
                {
                    id: 'print_items',
                    type: 'print_items',
                    label: 'بنود المطبوعات',
                    outputKey: 'بنود المطبوعات',
                    required: true,
                },
                {
                    id: 'rush_note_banner',
                    type: 'text',
                    label: 'التسليم العاجل عبر حاسبة الطلبات المستعجلة المنفصلة — لا تُحتسب رسوم عاجلة هنا',
                    outputKey: 'ملاحظة الاستعجال',
                    required: false,
                },
            ],
        },
        {
            id: 'print-content',
            step: '03',
            icon: '📝',
            title: 'محتوى وملفات كل بند',
            desc: 'أسئلة ديناميكية حسب نوع كل مطبوعة — لا نعرض حقل نص عام إلزامي للكل',
            fields: [
                {
                    id: 'print_items_content',
                    type: 'print_items_content',
                    label: 'تفاصيل المحتوى لكل بند',
                    outputKey: 'محتوى البنود',
                    required: true,
                },
            ],
        },
        {
            id: 'review',
            step: '04',
            icon: '✅',
            title: 'الشروط والمراجعة',
            desc: 'ملخص الشروط يُبنى تلقائياً من البنود التي اخترتها فقط',
            fields: [
                {
                    id: 'print_terms',
                    type: 'print_terms',
                    label: 'شروط وأحكام البنود المختارة',
                    outputKey: 'ملخص الشروط',
                    required: false,
                },
                {
                    id: 'terms_ack',
                    type: 'checkbox',
                    label: 'أقرّ بأنني اطلعت على الشروط وحدود التعديلات ومدد التسليم للبنود أعلاه وأوافق عليها',
                    outputKey: 'الموافقة على الشروط',
                    required: true,
                    placeholder: 'أوافق على الشروط وحدود التعديلات ومدد التسليم للبنود المختارة',
                },
                {
                    id: 'review_ack',
                    type: 'yesno',
                    label: 'أقرّ بأن المبلغ المعروض «الاجمالي» وفق الخيارات المحددة',
                    outputKey: 'إقرار السعر يبدأ من',
                    required: true,
                },
            ],
        },
    ],
};
