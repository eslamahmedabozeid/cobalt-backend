"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const response_1 = require("../utils/response");
const orders_1 = require("../services/orders");
const pricing_1 = require("../services/pricing");
const companyProfilePricing_1 = require("../services/companyProfilePricing");
const businessCardsPricing_1 = require("../services/businessCardsPricing");
const printDesignPricing_1 = require("../services/printDesignPricing");
const logoDesignPricing_1 = require("../services/logoDesignPricing");
const visualIdentityPricing_1 = require("../services/visualIdentityPricing");
const orderFiles_1 = require("../lib/orderFiles");
const expressEstimate_1 = require("../services/expressEstimate");
const geo_1 = require("../lib/geo");
const router = (0, express_1.Router)();
function parseJsonField(value, fallback) {
    if (value == null || value === '')
        return fallback;
    try {
        return JSON.parse(value);
    }
    catch {
        return fallback;
    }
}
router.get('/categories', async (_req, res) => {
    const items = await prisma_1.prisma.category.findMany({
        where: { active: true },
        orderBy: { sortOrder: 'asc' },
    });
    if (items.length) {
        return (0, response_1.ok)(res, items.map((c) => ({ id: c.id, name: c.name, icon: c.icon })));
    }
    // fallback: derive from services
    const services = await prisma_1.prisma.service.findMany({
        where: { active: true },
        select: { category: true, categoryName: true },
        orderBy: { sortOrder: 'asc' },
    });
    const map = new Map();
    for (const s of services) {
        if (!map.has(s.category)) {
            map.set(s.category, { id: s.category, name: s.categoryName });
        }
    }
    return (0, response_1.ok)(res, Array.from(map.values()));
});
router.get('/health', (_req, res) => (0, response_1.ok)(res, { status: 'ok' }));
router.get('/services', async (_req, res) => {
    const services = await prisma_1.prisma.service.findMany({
        where: { active: true },
        orderBy: { sortOrder: 'asc' },
        include: {
            packages: { where: { active: true }, orderBy: { sortOrder: 'asc' } },
            addons: { where: { active: true }, orderBy: { sortOrder: 'asc' } },
            requirementSchema: true,
        },
    });
    return (0, response_1.ok)(res, services.map((s) => {
        const pricingConfig = s.id === companyProfilePricing_1.COMPANY_PROFILE_SERVICE_ID
            ? (0, companyProfilePricing_1.parsePricingConfig)(parseJsonField(s.pricingConfigJson, null))
            : s.id === businessCardsPricing_1.BUSINESS_CARDS_SERVICE_ID
                ? (0, businessCardsPricing_1.parseBusinessCardsPricingConfig)(parseJsonField(s.pricingConfigJson, null))
                : s.id === printDesignPricing_1.PRINT_DESIGN_SERVICE_ID
                    ? (0, printDesignPricing_1.parsePrintDesignPricingConfig)(parseJsonField(s.pricingConfigJson, null))
                    : s.id === logoDesignPricing_1.LOGO_DESIGN_SERVICE_ID
                        ? (0, logoDesignPricing_1.parseLogoDesignPricingConfig)(parseJsonField(s.pricingConfigJson, null))
                        : s.id === visualIdentityPricing_1.VISUAL_IDENTITY_SERVICE_ID
                            ? (0, visualIdentityPricing_1.parseVisualIdentityPricingConfig)(parseJsonField(s.pricingConfigJson, null))
                            : s.pricingConfigJson
                                ? parseJsonField(s.pricingConfigJson, null)
                                : null;
        return {
            ...s,
            pricingConfigJson: undefined,
            deliverables: parseJsonField(s.deliverables, []),
            requirementSchema: s.requirementSchema
                ? parseJsonField(s.requirementSchema.schemaJson, {})
                : null,
            pricingConfig,
        };
    }));
});
router.get('/services/:slug', async (req, res) => {
    const service = await prisma_1.prisma.service.findFirst({
        where: { slug: req.params.slug, active: true },
        include: {
            packages: { where: { active: true }, orderBy: { sortOrder: 'asc' } },
            addons: { where: { active: true }, orderBy: { sortOrder: 'asc' } },
            requirementSchema: true,
        },
    });
    if (!service)
        return (0, response_1.fail)(res, 'Service not found', 404, undefined, 'NOT_FOUND');
    const pricingConfig = service.id === companyProfilePricing_1.COMPANY_PROFILE_SERVICE_ID
        ? (0, companyProfilePricing_1.parsePricingConfig)(parseJsonField(service.pricingConfigJson, null))
        : service.id === businessCardsPricing_1.BUSINESS_CARDS_SERVICE_ID
            ? (0, businessCardsPricing_1.parseBusinessCardsPricingConfig)(parseJsonField(service.pricingConfigJson, null))
            : service.id === printDesignPricing_1.PRINT_DESIGN_SERVICE_ID
                ? (0, printDesignPricing_1.parsePrintDesignPricingConfig)(parseJsonField(service.pricingConfigJson, null))
                : service.id === logoDesignPricing_1.LOGO_DESIGN_SERVICE_ID
                    ? (0, logoDesignPricing_1.parseLogoDesignPricingConfig)(parseJsonField(service.pricingConfigJson, null))
                    : service.id === visualIdentityPricing_1.VISUAL_IDENTITY_SERVICE_ID
                        ? (0, visualIdentityPricing_1.parseVisualIdentityPricingConfig)(parseJsonField(service.pricingConfigJson, null))
                        : service.pricingConfigJson
                            ? parseJsonField(service.pricingConfigJson, null)
                            : null;
    return (0, response_1.ok)(res, {
        ...service,
        pricingConfigJson: undefined,
        deliverables: parseJsonField(service.deliverables, []),
        requirementSchema: service.requirementSchema
            ? parseJsonField(service.requirementSchema.schemaJson, {})
            : null,
        pricingConfig,
    });
});
router.get('/bundles', async (_req, res) => {
    const bundles = await prisma_1.prisma.bundle.findMany({
        where: { active: true },
        orderBy: { sortOrder: 'asc' },
    });
    return (0, response_1.ok)(res, bundles);
});
router.get('/calculator', async (_req, res) => {
    const calc = await prisma_1.prisma.calculatorConfig.findUnique({ where: { id: 'default' } });
    if (!calc)
        return (0, response_1.fail)(res, 'Calculator config missing', 404);
    return (0, response_1.ok)(res, calc);
});
router.get('/express', async (_req, res) => {
    try {
        const meta = await (0, expressEstimate_1.getExpressMeta)();
        return (0, response_1.ok)(res, meta);
    }
    catch (e) {
        return (0, response_1.fail)(res, e instanceof Error ? e.message : 'Express meta failed', 500);
    }
});
router.post('/express/estimate', async (req, res) => {
    try {
        const body = req.body || {};
        const serviceId = String(body.serviceId || '');
        const tier = String(body.tier || 'normal');
        const allowed = [
            'company-profile',
            'logo-design',
            'visual-identity',
            'business-cards',
            'print-design',
        ];
        if (!allowed.includes(serviceId)) {
            return (0, response_1.fail)(res, 'خدمة غير مدعومة في حاسبة التسليم المستعجل', 400, undefined, 'INVALID_SERVICE');
        }
        if (!['normal', 'fast', 'very_fast'].includes(tier)) {
            return (0, response_1.fail)(res, 'خيار تسليم غير صالح', 400, undefined, 'INVALID_TIER');
        }
        if ((serviceId === 'logo-design' || serviceId === 'visual-identity') &&
            tier === 'very_fast') {
            return (0, response_1.fail)(res, 'تتوفر لهذه الخدمة خيارات التسليم العادي والسريع فقط.', 400, undefined, 'NO_VERY_FAST_LOGO_IDENTITY');
        }
        const result = await (0, expressEstimate_1.estimateExpressDelivery)({
            serviceId,
            tier,
            pageTier: body.pageTier,
            logoPackageId: body.logoPackageId,
            logoStatus: body.logoStatus,
            viAddonCount: body.viAddonCount,
            viExpandedGuide: Boolean(body.viExpandedGuide),
            printType: body.printType,
            printContentWork: Boolean(body.printContentWork),
        });
        return (0, response_1.ok)(res, result);
    }
    catch (e) {
        return (0, response_1.fail)(res, e instanceof Error ? e.message : 'Express estimate failed', 400);
    }
});
router.get('/coupons/validate', async (req, res) => {
    const code = String(req.query.code || '');
    try {
        // validate against a dummy subtotal of 100 to check existence/active
        const result = await (0, pricing_1.applyCoupon)(code, 100);
        if (!result.couponCode)
            return (0, response_1.fail)(res, 'Coupon required', 400);
        const coupon = await prisma_1.prisma.coupon.findUnique({ where: { code: result.couponCode } });
        return (0, response_1.ok)(res, {
            code: coupon.code,
            discountPercentage: coupon.discountPercentage,
            valid: true,
        });
    }
    catch (e) {
        return (0, response_1.fail)(res, e instanceof Error ? e.message : 'Invalid coupon', 400, undefined, 'INVALID_COUPON');
    }
});
router.get('/hero-slides', async (_req, res) => {
    const slides = await prisma_1.prisma.heroSlide.findMany({
        where: { active: true },
        orderBy: { sortOrder: 'asc' },
    });
    return (0, response_1.ok)(res, slides);
});
router.get('/portfolio', async (_req, res) => {
    const items = await prisma_1.prisma.portfolioItem.findMany({
        where: { active: true },
        orderBy: { sortOrder: 'asc' },
    });
    return (0, response_1.ok)(res, items.map((i) => ({ ...i, features: parseJsonField(i.features, []) })));
});
router.get('/works-showcase', async (_req, res) => {
    const items = await prisma_1.prisma.workShowcaseItem.findMany({
        where: { active: true },
        orderBy: { sortOrder: 'asc' },
    });
    return (0, response_1.ok)(res, items);
});
router.get('/testimonials', async (_req, res) => {
    const items = await prisma_1.prisma.testimonial.findMany({
        where: { active: true },
        orderBy: { sortOrder: 'asc' },
    });
    return (0, response_1.ok)(res, items);
});
router.get('/faqs', async (_req, res) => {
    const items = await prisma_1.prisma.faq.findMany({
        where: { active: true },
        orderBy: { sortOrder: 'asc' },
    });
    return (0, response_1.ok)(res, items);
});
router.get('/site-settings', async (_req, res) => {
    const settings = await prisma_1.prisma.siteSettings.findUnique({ where: { id: 'default' } });
    if (!settings)
        return (0, response_1.fail)(res, 'Settings not found', 404);
    return (0, response_1.ok)(res, {
        ...settings,
        paymentBadges: parseJsonField(settings.paymentBadges, []),
    });
});
router.get('/currencies', async (_req, res) => {
    const currencies = await prisma_1.prisma.currency.findMany({
        where: { active: true },
        orderBy: { code: 'asc' },
    });
    return (0, response_1.ok)(res, currencies);
});
/** Visitor country → default currency (EG → EGP, else SAR) + locale flags. */
router.get('/geo', async (req, res) => {
    const geo = await (0, geo_1.resolveGeo)(req);
    return (0, response_1.ok)(res, geo);
});
router.post('/pricing/estimate', async (req, res) => {
    try {
        const estimate = await (0, orders_1.estimateOrder)(req.body);
        return (0, response_1.ok)(res, estimate);
    }
    catch (e) {
        if (e instanceof orders_1.OrderPricingError) {
            return res.status(400).json({
                success: false,
                message: e.message,
                code: e.code,
                data: e.details,
            });
        }
        return (0, response_1.fail)(res, e instanceof Error ? e.message : 'Estimate failed', 400, undefined, 'PRICING_ERROR');
    }
});
router.post('/orders', async (req, res) => {
    try {
        const order = await (0, orders_1.createOrder)(req.body);
        return (0, response_1.ok)(res, {
            id: order.id,
            orderNumber: order.orderNumber,
            status: order.status,
            paymentStatus: order.paymentStatus,
            subtotalSAR: order.subtotalSAR,
            discountSAR: order.discountSAR,
            totalSAR: order.totalSAR,
            couponCode: order.couponCode,
            items: order.items,
            files: order.files,
        }, 201);
    }
    catch (e) {
        if (e instanceof orders_1.OrderPricingError) {
            return res.status(409).json({
                success: false,
                message: e.message,
                code: e.code,
                data: e.details,
            });
        }
        return (0, response_1.fail)(res, e instanceof Error ? e.message : 'Order failed', 400, undefined, 'ORDER_ERROR');
    }
});
/** Public customer questionnaire file upload (images / PDF / Word). */
router.post('/order-files', (req, res) => {
    orderFiles_1.orderFileUpload.single('file')(req, res, async (err) => {
        if (err)
            return (0, response_1.fail)(res, err.message, 400, undefined, 'UPLOAD_ERROR');
        if (!req.file)
            return (0, response_1.fail)(res, 'No file uploaded', 400);
        const fieldId = String(req.body?.fieldId || '');
        const url = `/uploads/order-files/${req.file.filename}`;
        const asset = await prisma_1.prisma.orderFile.create({
            data: {
                fieldId,
                filename: req.file.originalname,
                storedName: req.file.filename,
                url,
                mimeType: req.file.mimetype,
                size: req.file.size,
            },
        });
        return (0, response_1.ok)(res, {
            id: asset.id,
            name: asset.filename,
            url: asset.url,
            size: asset.size,
            mimeType: asset.mimeType,
            fieldId: asset.fieldId,
        }, 201);
    });
});
exports.default = router;
