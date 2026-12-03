"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.estimateExpressDelivery = estimateExpressDelivery;
exports.getExpressMeta = getExpressMeta;
/**
 * Server-side Express Delivery estimate: service_subtotal via live engines + rush fee.
 */
const prisma_1 = require("../lib/prisma");
const companyProfilePricing_1 = require("./companyProfilePricing");
const logoDesignPricing_1 = require("./logoDesignPricing");
const visualIdentityPricing_1 = require("./visualIdentityPricing");
const businessCardsPricing_1 = require("./businessCardsPricing");
const printDesignPricing_1 = require("./printDesignPricing");
const expressDeliveryPricing_1 = require("./expressDeliveryPricing");
function parseJson(raw) {
    if (!raw)
        return undefined;
    try {
        return JSON.parse(raw);
    }
    catch {
        return undefined;
    }
}
async function loadExpressConfig() {
    const row = await prisma_1.prisma.calculatorConfig.findUnique({ where: { id: 'default' } });
    const anyRow = row;
    if (anyRow?.expressConfigJson) {
        return (0, expressDeliveryPricing_1.parseExpressConfig)(parseJson(anyRow.expressConfigJson));
    }
    return expressDeliveryPricing_1.DEFAULT_EXPRESS_CONFIG;
}
async function serviceSubtotal(variant) {
    const service = await prisma_1.prisma.service.findFirst({
        where: { id: variant.serviceId, active: true },
    });
    if (!service)
        return { ok: false, message: 'الخدمة غير متاحة' };
    const cfgRaw = parseJson(service.pricingConfigJson);
    if (variant.serviceId === 'company-profile') {
        const tier = variant.pageTier || '1-4';
        if (tier === '17+')
            return { ok: false, message: 'أكثر من 16 صفحة يتطلب عرضاً مخصصاً' };
        const q = (0, companyProfilePricing_1.computeCompanyProfileQuote)({
            page_tier: tier,
            language: 'ar',
            content_preparation_one: 'ready_one',
            visual_identity: 'ready',
            deliverables: 'pdf',
            delivery_speed: 'standard',
        }, (0, companyProfilePricing_1.parsePricingConfig)(cfgRaw));
        if (!q.ok)
            return { ok: false, message: q.message };
        return { ok: true, subtotalSAR: q.pretaxTotalSAR, serviceTitle: service.title };
    }
    if (variant.serviceId === 'logo-design') {
        const q = (0, logoDesignPricing_1.computeLogoDesignQuote)({
            concept_package: variant.logoPackageId || 'logo_2_concepts',
            separate_language_versions: 'no',
            mini_logo_usage_guide: 'no',
            rush_requested: 'no',
            logo_name_language: 'ar',
            brand_name_ar: 'علامة',
        }, (0, logoDesignPricing_1.parseLogoDesignPricingConfig)(cfgRaw));
        if (!q.ok)
            return { ok: false, message: q.message };
        return { ok: true, subtotalSAR: q.pretaxTotalSAR, serviceTitle: service.title };
    }
    if (variant.serviceId === 'visual-identity') {
        const q = (0, visualIdentityPricing_1.computeVisualIdentityQuote)({
            logo_status: variant.logoStatus || 'approved_logo',
            third_logo_concept: 'no',
            rush_requested: 'no',
            company_name: 'شركة',
            country: 'السعودية',
            digital_presence_type: 'none',
            preferred_contact: 'واتساب',
            contact_details: '0500000000',
            brand_name_language: 'ar',
            brand_name_ar: 'علامة',
            industry: 'أخرى',
            brand_offering: 'خدمات',
            target_audience: ['أخرى'],
            differentiator: 'تميز',
            brand_personality: ['عصري'],
            existing_logo_later: 'yes',
            has_tagline: 'no',
            style: ['عصري'],
            usage_channels: ['سوشيال'],
            card_person_name: 'اسم',
            card_contact_on_print: '0500000000',
            letterhead_company_name: 'شركة',
            terms_ack: 'yes',
            review_ack: 'yes',
        }, (0, visualIdentityPricing_1.parseVisualIdentityPricingConfig)(cfgRaw));
        if (!q.ok)
            return { ok: false, message: q.message };
        return { ok: true, subtotalSAR: q.pretaxTotalSAR, serviceTitle: service.title };
    }
    if (variant.serviceId === 'business-cards') {
        const q = (0, businessCardsPricing_1.computeBusinessCardsQuote)({
            number_of_people: '1',
            language_mode: 'ar',
            brand_mode: 'ready',
            wants_editable_ai: 'no',
            delivery_speed: 'standard',
        }, (0, businessCardsPricing_1.parseBusinessCardsPricingConfig)(cfgRaw));
        if (!q.ok)
            return { ok: false, message: q.message };
        return { ok: true, subtotalSAR: q.pretaxTotalSAR, serviceTitle: service.title };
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
    const q = (0, printDesignPricing_1.computePrintDesignQuote)({
        print_items: [
            {
                print_type: printType,
                size_option: sizeDefaults[printType] || 'a5_one',
                content_mode: variant.printContentWork ? 'write' : 'ready',
            },
        ],
    }, (0, printDesignPricing_1.parsePrintDesignPricingConfig)(cfgRaw));
    if (!q.ok)
        return { ok: false, message: q.message };
    return { ok: true, subtotalSAR: q.pretaxTotalSAR, serviceTitle: service.title };
}
async function estimateExpressDelivery(body) {
    const config = await loadExpressConfig();
    const variant = {
        serviceId: body.serviceId,
        pageTier: body.pageTier,
        logoPackageId: body.logoPackageId,
        logoStatus: body.logoStatus,
        viAddonCount: body.viAddonCount,
        viExpandedGuide: body.viExpandedGuide,
        printType: body.printType,
        printContentWork: body.printContentWork,
    };
    const card = expressDeliveryPricing_1.EXPRESS_SERVICE_CARDS.find((c) => c.id === body.serviceId);
    const tiers = (0, expressDeliveryPricing_1.listExpressTiers)(variant, config);
    const sub = await serviceSubtotal(variant);
    if (!sub.ok) {
        return {
            ok: false,
            code: 'SCOPE_LIMIT',
            message: sub.message,
            tiers,
            serviceId: body.serviceId,
            serviceLabelAr: card?.labelAr,
            slug: card?.slug,
        };
    }
    const quote = (0, expressDeliveryPricing_1.quoteExpressFee)(variant, sub.subtotalSAR, body.tier, config);
    if (!quote.ok) {
        return {
            ok: false,
            code: quote.code,
            message: quote.message,
            tiers,
            serviceId: body.serviceId,
            serviceLabelAr: card?.labelAr,
            slug: card?.slug,
            serviceSubtotalSAR: sub.subtotalSAR,
            serviceTitle: sub.serviceTitle,
        };
    }
    const answersSeed = (0, expressDeliveryPricing_1.buildExpressAnswersSeed)(variant, body.tier, quote.expressQuote);
    return {
        ...quote,
        ok: true,
        serviceId: body.serviceId,
        serviceLabelAr: card?.labelAr,
        slug: card?.slug,
        serviceTitle: sub.serviceTitle,
        tiers,
        answersSeed,
        continueUrl: `/services/${card?.slug || body.serviceId}?from=express&tier=${body.tier}`,
    };
}
async function getExpressMeta() {
    const config = await loadExpressConfig();
    return {
        enabled: config.enabled,
        timezone: config.timezone,
        version: config.version,
        services: expressDeliveryPricing_1.EXPRESS_SERVICE_CARDS.filter((c) => config.services[c.id]?.enabled).map((c) => ({
            ...c,
            fastEnabled: config.services[c.id].fastEnabled,
            veryFastEnabled: config.services[c.id].veryFastEnabled,
        })),
        copy: {
            eyebrow: 'خدمة التسليم المستعجل',
            title: 'محتاج تصميمك في وقت أسرع؟',
            desc: 'اختار الخدمة اللي تحتاجها، وحدد تفاصيل طلبك، وشوف مواعيد التسليم السريع المتاحة وتكلفتها بوضوح قبل إتمام الطلب. فريق كوبالت يتولى التنفيذ بجودة احترافية، حتى لما يكون وقتك ضيق.',
            benefitHeading: 'سرعة أكبر، بنفس جودة التنفيذ',
            benefitDesc: 'بنمنح طلبك أولوية في جدول التنفيذ، مع الحفاظ على المواصفات والتعديلات المشمولة في الخدمة.',
            benefits: [
                'مواعيد تناسب طبيعة كل خدمة',
                'رسوم استعجال واضحة قبل الدفع',
                'تنفيذ متخصص ومراجعة جودة',
            ],
            ctaPrimary: 'احسب تكلفة التسليم السريع',
            ctaSecondary: 'استعرض الخدمات',
            finePrint: 'تعتمد خيارات التسليم السريع على نوع الخدمة وتفاصيل الطلب وتوفر فريق التنفيذ. يظهر الموعد والتكلفة النهائية قبل تأكيد الشراء.',
        },
    };
}
