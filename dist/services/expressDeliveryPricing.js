"use strict";
/**
 * Express Delivery Calculator — pricing matrix + rush fee engine (MVP).
 * Source of truth for rates/turnarounds: MD v1 (30 Nov 2026 decisions).
 * Service base/add-on prices come from existing service pricing engines.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EXPRESS_QA_VECTORS = exports.EXPRESS_SERVICE_CARDS = exports.DEFAULT_EXPRESS_CONFIG = void 0;
exports.parseExpressConfig = parseExpressConfig;
exports.computeRushFee = computeRushFee;
exports.listExpressTiers = listExpressTiers;
exports.quoteExpressFee = quoteExpressFee;
exports.buildExpressAnswersSeed = buildExpressAnswersSeed;
exports.runExpressQaVectors = runExpressQaVectors;
exports.DEFAULT_EXPRESS_CONFIG = {
    version: 'express-delivery-v1.0',
    enabled: true,
    timezone: 'Asia/Riyadh',
    services: {
        'company-profile': { enabled: true, fastEnabled: true, veryFastEnabled: true },
        'logo-design': { enabled: true, fastEnabled: true, veryFastEnabled: false },
        'visual-identity': { enabled: true, fastEnabled: true, veryFastEnabled: false },
        'business-cards': { enabled: true, fastEnabled: true, veryFastEnabled: true },
        'print-design': { enabled: true, fastEnabled: true, veryFastEnabled: true },
    },
};
exports.EXPRESS_SERVICE_CARDS = [
    { id: 'company-profile', labelAr: 'تصميم بروفايل الشركة', slug: 'company-profile' },
    { id: 'logo-design', labelAr: 'تصميم الشعار', slug: 'logo-design' },
    { id: 'visual-identity', labelAr: 'تصميم الهوية البصرية', slug: 'visual-identity' },
    { id: 'business-cards', labelAr: 'تصميم كروت الأعمال', slug: 'business-cards' },
    { id: 'print-design', labelAr: 'تصميم المطبوعات', slug: 'print-design' },
];
function roundMoney(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
}
function parseExpressConfig(raw) {
    if (!raw || typeof raw !== 'object')
        return structuredClone(exports.DEFAULT_EXPRESS_CONFIG);
    const c = raw;
    const base = structuredClone(exports.DEFAULT_EXPRESS_CONFIG);
    return {
        version: String(c.version || base.version),
        enabled: typeof c.enabled === 'boolean' ? c.enabled : base.enabled,
        timezone: String(c.timezone || base.timezone),
        services: {
            ...base.services,
            ...(c.services || {}),
        },
    };
}
/** Matrix: turnaround + rate (+ print minimums). */
function matrixFor(variant) {
    const { serviceId } = variant;
    if (serviceId === 'company-profile') {
        const tier = variant.pageTier || '1-4';
        if (tier === '17+') {
            return {
                normalAr: 'حسب العرض المخصص',
                fastAr: '—',
                fastRate: 0,
                fastMin: 0,
                veryFastAr: null,
                veryFastRate: 0,
                veryFastMin: 0,
                blockAuto: 'SCOPE_LIMIT',
            };
        }
        const map = {
            '1-4': { n: '3–5 أيام عمل', f: 'يومان عمل', vf: 'يوم عمل واحد' },
            '5-8': { n: '5–7 أيام عمل', f: '3–4 أيام عمل', vf: 'يومان عمل' },
            '9-12': { n: '7–9 أيام عمل', f: '5–6 أيام عمل', vf: '3–4 أيام عمل' },
            '13-16': { n: '9–12 أيام عمل', f: '7–8 أيام عمل', vf: '5–6 أيام عمل' },
        };
        const row = map[tier] || map['1-4'];
        return {
            normalAr: row.n,
            fastAr: row.f,
            fastRate: 0.35,
            fastMin: 0,
            veryFastAr: row.vf,
            veryFastRate: 0.7,
            veryFastMin: 0,
        };
    }
    if (serviceId === 'logo-design') {
        const pkg = variant.logoPackageId || 'logo_2_concepts';
        if (pkg === 'logo_3_concepts') {
            return {
                normalAr: '8–10 أيام عمل',
                fastAr: '6–7 أيام عمل',
                fastRate: 0.3,
                fastMin: 0,
                veryFastAr: null,
                veryFastRate: 0,
                veryFastMin: 0,
            };
        }
        return {
            normalAr: '6–8 أيام عمل',
            fastAr: '4–5 أيام عمل',
            fastRate: 0.3,
            fastMin: 0,
            veryFastAr: null,
            veryFastRate: 0,
            veryFastMin: 0,
        };
    }
    if (serviceId === 'visual-identity') {
        const status = variant.logoStatus || 'approved_logo';
        if (status === 'approved_logo') {
            return {
                normalAr: '7–10 أيام عمل',
                fastAr: '5–6 أيام عمل',
                fastRate: 0.25,
                fastMin: 0,
                veryFastAr: null,
                veryFastRate: 0,
                veryFastMin: 0,
            };
        }
        return {
            normalAr: '12–16 أيام عمل',
            fastAr: '9–11 أيام عمل',
            fastRate: 0.25,
            fastMin: 0,
            veryFastAr: null,
            veryFastRate: 0,
            veryFastMin: 0,
        };
    }
    if (serviceId === 'business-cards') {
        return {
            normalAr: '2–3 أيام عمل',
            fastAr: 'يوم عمل واحد',
            fastRate: 0.4,
            fastMin: 0,
            veryFastAr: 'نفس يوم العمل (حسب وقت القطع)',
            veryFastRate: 0.65,
            veryFastMin: 0,
        };
    }
    // print-design
    const type = variant.printType || 'flyer';
    const printMap = {
        flyer: {
            n: '3–5 أيام عمل',
            f: 'يومان عمل',
            vf: 'يوم عمل واحد',
            fr: 0.35,
            vr: 0.65,
            fmin: 50,
            vmin: 90,
        },
        brochure: {
            n: '5–7 أيام عمل',
            f: '3–4 أيام عمل',
            vf: 'يومان عمل',
            fr: 0.35,
            vr: 0.65,
            fmin: 100,
            vmin: 180,
        },
        roll_up: {
            n: '3–5 أيام عمل',
            f: 'يومان عمل',
            vf: 'يوم عمل واحد',
            fr: 0.35,
            vr: 0.65,
            fmin: 50,
            vmin: 90,
        },
        letterhead: {
            n: '2–4 أيام عمل',
            f: 'يوم عمل واحد',
            vf: 'نفس اليوم',
            fr: 0.35,
            vr: 0.65,
            fmin: 50,
            vmin: 90,
        },
        envelope: {
            n: '2–4 أيام عمل',
            f: 'يوم عمل واحد',
            vf: 'نفس اليوم',
            fr: 0.35,
            vr: 0.65,
            fmin: 50,
            vmin: 90,
        },
        menu: {
            n: '5–7 أيام عمل',
            f: '3–4 أيام عمل',
            vf: 'يومان عمل',
            fr: 0.35,
            vr: 0.65,
            fmin: 100,
            vmin: 180,
        },
        price_list: {
            n: '3–5 أيام عمل',
            f: 'يومان عمل',
            vf: 'يوم عمل واحد',
            fr: 0.35,
            vr: 0.65,
            fmin: 50,
            vmin: 90,
        },
        folder: {
            n: '5–7 أيام عمل',
            f: '3–4 أيام عمل',
            vf: 'يومان عمل',
            fr: 0.35,
            vr: 0.65,
            fmin: 100,
            vmin: 180,
        },
        packaging: {
            n: '7–10 أيام عمل',
            f: '5–6 أيام عمل',
            vf: '3–4 أيام عمل',
            fr: 0.4,
            vr: 0.7,
            fmin: 100,
            vmin: 180,
        },
    };
    const row = printMap[type] || printMap.flyer;
    return {
        normalAr: row.n,
        fastAr: row.f,
        fastRate: row.fr,
        fastMin: row.fmin,
        veryFastAr: row.vf,
        veryFastRate: row.vr,
        veryFastMin: row.vmin,
    };
}
function computeRushFee(serviceSubtotalSAR, tier, rate, minimumSAR) {
    if (tier === 'normal' || rate <= 0)
        return 0;
    return roundMoney(Math.max(serviceSubtotalSAR * rate, minimumSAR || 0));
}
function listExpressTiers(variant, configInput) {
    const config = parseExpressConfig(configInput);
    const svc = config.services[variant.serviceId];
    const matrix = matrixFor(variant);
    const noVeryFastServices = variant.serviceId === 'logo-design' || variant.serviceId === 'visual-identity';
    let scopeBlock;
    if (matrix.blockAuto)
        scopeBlock = matrix.blockAuto;
    if (variant.serviceId === 'visual-identity') {
        const addons = variant.viAddonCount || 0;
        if (addons > 2 || variant.viExpandedGuide) {
            scopeBlock = 'SCOPE_LIMIT';
        }
    }
    const normal = {
        tier: 'normal',
        labelAr: 'التسليم العادي',
        sublabelAr: 'بدون رسوم استعجال',
        turnaroundAr: matrix.normalAr,
        rushRate: 0,
        rushMinimumSAR: 0,
        available: Boolean(config.enabled && svc?.enabled),
        unavailableReason: !config.enabled || !svc?.enabled ? 'UNAVAILABLE' : undefined,
    };
    const fast = {
        tier: 'fast',
        labelAr: 'التسليم السريع',
        sublabelAr: 'أولوية تنفيذ مقابل رسوم إضافية',
        turnaroundAr: matrix.fastAr,
        rushRate: matrix.fastRate,
        rushMinimumSAR: matrix.fastMin,
        available: Boolean(config.enabled && svc?.enabled && svc.fastEnabled && !scopeBlock && matrix.fastRate > 0),
        unavailableReason: scopeBlock
            ? scopeBlock
            : !svc?.fastEnabled
                ? 'UNAVAILABLE'
                : undefined,
    };
    const tiers = [normal, fast];
    if (!noVeryFastServices && matrix.veryFastAr) {
        const hideVfForContent = variant.serviceId === 'print-design' && variant.printContentWork === true;
        tiers.push({
            tier: 'very_fast',
            labelAr: 'التسليم السريع جدًا',
            sublabelAr: 'أقرب موعد متاح، حسب قدرة فريق التنفيذ',
            turnaroundAr: matrix.veryFastAr,
            rushRate: matrix.veryFastRate,
            rushMinimumSAR: matrix.veryFastMin,
            available: Boolean(config.enabled &&
                svc?.enabled &&
                svc.veryFastEnabled &&
                !scopeBlock &&
                !hideVfForContent &&
                matrix.veryFastRate > 0),
            unavailableReason: hideVfForContent
                ? 'ADDED_SCOPE'
                : scopeBlock
                    ? scopeBlock
                    : !svc?.veryFastEnabled
                        ? 'UNAVAILABLE'
                        : undefined,
        });
    }
    return tiers;
}
function quoteExpressFee(variant, serviceSubtotalSAR, tier, configInput) {
    const tiers = listExpressTiers(variant, configInput);
    const selected = tiers.find((t) => t.tier === tier);
    if (!selected) {
        return {
            ok: false,
            code: 'NO_VERY_FAST_LOGO_IDENTITY',
            message: 'تتوفر لهذه الخدمة خيارات التسليم العادي والسريع فقط.',
        };
    }
    if (!selected.available) {
        return {
            ok: false,
            code: selected.unavailableReason || 'UNAVAILABLE',
            message: selected.unavailableReason === 'SCOPE_LIMIT'
                ? 'المواصفات المختارة تحتاج وقت تنفيذ أطول. عدّل اختياراتك أو اختر موعدًا مناسبًا من المواعيد المتاحة.'
                : 'خيار التسليم السريع غير متاح حاليًا لهذا الطلب.',
        };
    }
    const sub = roundMoney(Math.max(0, serviceSubtotalSAR));
    const rushFeeSAR = computeRushFee(sub, tier, selected.rushRate, selected.rushMinimumSAR);
    const issuedAt = new Date().toISOString();
    return {
        ok: true,
        serviceId: variant.serviceId,
        tier,
        serviceSubtotalSAR: sub,
        rushRate: selected.rushRate,
        rushMinimumSAR: selected.rushMinimumSAR,
        rushFeeSAR,
        lineSubtotalSAR: roundMoney(sub + rushFeeSAR),
        turnaroundAr: selected.turnaroundAr,
        tierLabelAr: selected.labelAr,
        pricingVersion: 'express-delivery-v1.0',
        expressQuote: {
            status: 'approved',
            feeSAR: rushFeeSAR,
            tier,
            turnaroundAr: selected.turnaroundAr,
            rate: selected.rushRate,
            minimumSAR: selected.rushMinimumSAR,
            pricingVersion: 'express-delivery-v1.0',
            issuedAt,
        },
    };
}
/** QA vectors from MD §5 (launch prices, no add-ons). */
exports.EXPRESS_QA_VECTORS = [
    {
        name: 'Profile 4 / Fast',
        serviceSubtotal: 350,
        variant: { serviceId: 'company-profile', pageTier: '1-4' },
        tier: 'fast',
        expectedRush: 122.5,
        expectedTotal: 472.5,
    },
    {
        name: 'Profile 4 / Very Fast',
        serviceSubtotal: 350,
        variant: { serviceId: 'company-profile', pageTier: '1-4' },
        tier: 'very_fast',
        expectedRush: 245,
        expectedTotal: 595,
    },
    {
        name: 'Logo 2 / Fast',
        serviceSubtotal: 649,
        variant: { serviceId: 'logo-design', logoPackageId: 'logo_2_concepts' },
        tier: 'fast',
        expectedRush: 194.7,
        expectedTotal: 843.7,
    },
    {
        name: 'Logo 3 / Fast',
        serviceSubtotal: 899,
        variant: { serviceId: 'logo-design', logoPackageId: 'logo_3_concepts' },
        tier: 'fast',
        expectedRush: 269.7,
        expectedTotal: 1168.7,
    },
    {
        name: 'Identity approved / Fast',
        serviceSubtotal: 1990,
        variant: { serviceId: 'visual-identity', logoStatus: 'approved_logo' },
        tier: 'fast',
        expectedRush: 497.5,
        expectedTotal: 2487.5,
    },
    {
        name: 'Identity new / Fast',
        serviceSubtotal: 2690,
        variant: { serviceId: 'visual-identity', logoStatus: 'new_logo' },
        tier: 'fast',
        expectedRush: 672.5,
        expectedTotal: 3362.5,
    },
    {
        name: 'Cards / Fast',
        serviceSubtotal: 149,
        variant: { serviceId: 'business-cards' },
        tier: 'fast',
        expectedRush: 59.6,
        expectedTotal: 208.6,
    },
    {
        name: 'Cards / Very Fast',
        serviceSubtotal: 149,
        variant: { serviceId: 'business-cards' },
        tier: 'very_fast',
        expectedRush: 96.85,
        expectedTotal: 245.85,
    },
    {
        name: 'Flyer / Fast',
        serviceSubtotal: 149,
        variant: { serviceId: 'print-design', printType: 'flyer' },
        tier: 'fast',
        expectedRush: 52.15,
        expectedTotal: 201.15,
    },
    {
        name: 'Flyer / Very Fast',
        serviceSubtotal: 149,
        variant: { serviceId: 'print-design', printType: 'flyer' },
        tier: 'very_fast',
        expectedRush: 96.85,
        expectedTotal: 245.85,
    },
    {
        name: 'Envelope / Fast',
        serviceSubtotal: 119,
        variant: { serviceId: 'print-design', printType: 'envelope' },
        tier: 'fast',
        expectedRush: 50,
        expectedTotal: 169,
    },
    {
        name: 'Envelope / Very Fast',
        serviceSubtotal: 119,
        variant: { serviceId: 'print-design', printType: 'envelope' },
        tier: 'very_fast',
        expectedRush: 90,
        expectedTotal: 209,
    },
    {
        name: 'Letterhead / Fast',
        serviceSubtotal: 129,
        variant: { serviceId: 'print-design', printType: 'letterhead' },
        tier: 'fast',
        expectedRush: 50,
        expectedTotal: 179,
    },
    {
        name: 'Letterhead / Very Fast',
        serviceSubtotal: 129,
        variant: { serviceId: 'print-design', printType: 'letterhead' },
        tier: 'very_fast',
        expectedRush: 90,
        expectedTotal: 219,
    },
    {
        name: 'Packaging / Fast',
        serviceSubtotal: 349,
        variant: { serviceId: 'print-design', printType: 'packaging' },
        tier: 'fast',
        expectedRush: 139.6,
        expectedTotal: 488.6,
    },
    {
        name: 'Packaging / Very Fast',
        serviceSubtotal: 349,
        variant: { serviceId: 'print-design', printType: 'packaging' },
        tier: 'very_fast',
        expectedRush: 244.3,
        expectedTotal: 593.3,
    },
];
/** Prefill answers for the service order form after calculator handoff. */
function buildExpressAnswersSeed(variant, tier, expressQuote) {
    const rush = tier !== 'normal';
    const quote = rush && expressQuote ? expressQuote : undefined;
    if (variant.serviceId === 'company-profile') {
        return {
            page_tier: variant.pageTier || '1-4',
            language: 'ar',
            content_preparation_one: 'ready_one',
            visual_identity: 'ready',
            deliverables: 'pdf',
            delivery_speed: rush ? 'rush' : 'standard',
            ...(quote ? { __expressQuote: quote } : {}),
            __fromExpressCalculator: true,
        };
    }
    if (variant.serviceId === 'logo-design') {
        return {
            concept_package: variant.logoPackageId || 'logo_2_concepts',
            separate_language_versions: 'no',
            mini_logo_usage_guide: 'no',
            rush_requested: rush ? 'yes' : 'no',
            logo_name_language: 'ar',
            ...(quote ? { __expressQuote: quote } : {}),
            __fromExpressCalculator: true,
        };
    }
    if (variant.serviceId === 'visual-identity') {
        return {
            logo_status: variant.logoStatus || 'approved_logo',
            third_logo_concept: 'no',
            rush_requested: rush ? 'yes' : 'no',
            ...(quote ? { __expressQuote: quote } : {}),
            __fromExpressCalculator: true,
        };
    }
    if (variant.serviceId === 'business-cards') {
        return {
            number_of_people: '1',
            language_mode: 'ar',
            brand_mode: 'ready',
            wants_editable_ai: 'no',
            delivery_speed: rush ? 'rush' : 'standard',
            ...(quote ? { __expressQuote: quote } : {}),
            __fromExpressCalculator: true,
        };
    }
    // print-design
    const printType = variant.printType || 'flyer';
    const sizeDefaults = {
        flyer: 'a5_one',
        brochure: 'a4_trifold',
        roll_up: '85x200',
        letterhead: 'a4',
        envelope: 'dl',
        menu: 'a4_2',
        price_list: 'a4_1',
        folder: 'a4_one_pocket',
        packaging: 'box',
    };
    return {
        print_items: [
            {
                print_type: printType,
                size_option: sizeDefaults[printType] || 'a5_one',
                content_mode: variant.printContentWork ? 'write' : 'ready',
            },
        ],
        ...(quote ? { __expressQuote: quote } : {}),
        __fromExpressCalculator: true,
    };
}
function runExpressQaVectors() {
    const failures = [];
    for (const v of exports.EXPRESS_QA_VECTORS) {
        const q = quoteExpressFee(v.variant, v.serviceSubtotal, v.tier);
        if (!q.ok) {
            failures.push(`${v.name}: ${q.message}`);
            continue;
        }
        if (q.rushFeeSAR !== v.expectedRush || q.lineSubtotalSAR !== v.expectedTotal) {
            failures.push(`${v.name}: got rush=${q.rushFeeSAR} total=${q.lineSubtotalSAR}, expected ${v.expectedRush}/${v.expectedTotal}`);
        }
    }
    // Logo / VI must never expose very_fast
    for (const sid of ['logo-design', 'visual-identity']) {
        const tiers = listExpressTiers({
            serviceId: sid,
            logoPackageId: 'logo_2_concepts',
            logoStatus: 'approved_logo',
        });
        if (tiers.some((t) => t.tier === 'very_fast')) {
            failures.push(`${sid}: very_fast tier must not appear`);
        }
    }
    return { ok: failures.length === 0, failures };
}
