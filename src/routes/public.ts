import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { ok, fail } from '../utils/response';
import { createOrder, estimateOrder, OrderPricingError } from '../services/orders';
import { applyCoupon } from '../services/pricing';
import { parsePricingConfig, COMPANY_PROFILE_SERVICE_ID } from '../services/companyProfilePricing';
import {
  parseBusinessCardsPricingConfig,
  BUSINESS_CARDS_SERVICE_ID,
} from '../services/businessCardsPricing';
import {
  PRINT_DESIGN_SERVICE_ID,
  parsePrintDesignPricingConfig,
} from '../services/printDesignPricing';
import {
  LOGO_DESIGN_SERVICE_ID,
  parseLogoDesignPricingConfig,
} from '../services/logoDesignPricing';
import {
  VISUAL_IDENTITY_SERVICE_ID,
  parseVisualIdentityPricingConfig,
} from '../services/visualIdentityPricing';
import { orderFileUpload } from '../lib/orderFiles';
import { estimateExpressDelivery, getExpressMeta } from '../services/expressEstimate';
import type { ExpressServiceId, ExpressTier } from '../services/expressDeliveryPricing';
import { resolveGeo } from '../lib/geo';

const router = Router();

function parseJsonField<T>(value: string | null | undefined, fallback: T): T {
  if (value == null || value === '') return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

router.get('/categories', async (_req, res) => {
  const items = await prisma.category.findMany({
    where: { active: true },
    orderBy: { sortOrder: 'asc' },
  });
  if (items.length) {
    return ok(res, items.map((c) => ({ id: c.id, name: c.name, icon: c.icon })));
  }
  // fallback: derive from services
  const services = await prisma.service.findMany({
    where: { active: true },
    select: { category: true, categoryName: true },
    orderBy: { sortOrder: 'asc' },
  });
  const map = new Map<string, { id: string; name: string }>();
  for (const s of services) {
    if (!map.has(s.category)) {
      map.set(s.category, { id: s.category, name: s.categoryName });
    }
  }
  return ok(res, Array.from(map.values()));
});

router.get('/health', (_req, res) => ok(res, { status: 'ok' }));

router.get('/services', async (_req, res) => {
  const services = await prisma.service.findMany({
    where: { active: true },
    orderBy: { sortOrder: 'asc' },
    include: {
      packages: { where: { active: true }, orderBy: { sortOrder: 'asc' } },
      addons: { where: { active: true }, orderBy: { sortOrder: 'asc' } },
      requirementSchema: true,
    },
  });
  return ok(
    res,
    services.map((s) => {
      const pricingConfig =
        s.id === COMPANY_PROFILE_SERVICE_ID
          ? parsePricingConfig(parseJsonField(s.pricingConfigJson, null))
          : s.id === BUSINESS_CARDS_SERVICE_ID
            ? parseBusinessCardsPricingConfig(parseJsonField(s.pricingConfigJson, null))
            : s.id === PRINT_DESIGN_SERVICE_ID
              ? parsePrintDesignPricingConfig(parseJsonField(s.pricingConfigJson, null))
              : s.id === LOGO_DESIGN_SERVICE_ID
                ? parseLogoDesignPricingConfig(parseJsonField(s.pricingConfigJson, null))
                : s.id === VISUAL_IDENTITY_SERVICE_ID
                  ? parseVisualIdentityPricingConfig(parseJsonField(s.pricingConfigJson, null))
                  : s.pricingConfigJson
                    ? parseJsonField(s.pricingConfigJson, null)
                    : null;
      return {
        ...s,
        pricingConfigJson: undefined,
        deliverables: parseJsonField(s.deliverables, [] as string[]),
        requirementSchema: s.requirementSchema
          ? parseJsonField(s.requirementSchema.schemaJson, {})
          : null,
        pricingConfig,
      };
    })
  );
});

router.get('/services/:slug', async (req, res) => {
  const service = await prisma.service.findFirst({
    where: { slug: req.params.slug, active: true },
    include: {
      packages: { where: { active: true }, orderBy: { sortOrder: 'asc' } },
      addons: { where: { active: true }, orderBy: { sortOrder: 'asc' } },
      requirementSchema: true,
    },
  });
  if (!service) return fail(res, 'Service not found', 404, undefined, 'NOT_FOUND');
  const pricingConfig =
    service.id === COMPANY_PROFILE_SERVICE_ID
      ? parsePricingConfig(parseJsonField(service.pricingConfigJson, null))
      : service.id === BUSINESS_CARDS_SERVICE_ID
        ? parseBusinessCardsPricingConfig(parseJsonField(service.pricingConfigJson, null))
        : service.id === PRINT_DESIGN_SERVICE_ID
          ? parsePrintDesignPricingConfig(parseJsonField(service.pricingConfigJson, null))
          : service.id === LOGO_DESIGN_SERVICE_ID
            ? parseLogoDesignPricingConfig(parseJsonField(service.pricingConfigJson, null))
            : service.id === VISUAL_IDENTITY_SERVICE_ID
              ? parseVisualIdentityPricingConfig(parseJsonField(service.pricingConfigJson, null))
              : service.pricingConfigJson
                ? parseJsonField(service.pricingConfigJson, null)
                : null;
  return ok(res, {
    ...service,
    pricingConfigJson: undefined,
    deliverables: parseJsonField(service.deliverables, [] as string[]),
    requirementSchema: service.requirementSchema
      ? parseJsonField(service.requirementSchema.schemaJson, {})
      : null,
    pricingConfig,
  });
});

router.get('/bundles', async (_req, res) => {
  const bundles = await prisma.bundle.findMany({
    where: { active: true },
    orderBy: { sortOrder: 'asc' },
  });
  return ok(res, bundles);
});

router.get('/calculator', async (_req, res) => {
  const calc = await prisma.calculatorConfig.findUnique({ where: { id: 'default' } });
  if (!calc) return fail(res, 'Calculator config missing', 404);
  return ok(res, calc);
});

router.get('/express', async (_req, res) => {
  try {
    const meta = await getExpressMeta();
    return ok(res, meta);
  } catch (e) {
    return fail(res, e instanceof Error ? e.message : 'Express meta failed', 500);
  }
});

router.post('/express/estimate', async (req, res) => {
  try {
    const body = req.body || {};
    const serviceId = String(body.serviceId || '') as ExpressServiceId;
    const tier = String(body.tier || 'normal') as ExpressTier;
    const allowed: ExpressServiceId[] = [
      'company-profile',
      'logo-design',
      'visual-identity',
      'business-cards',
      'print-design',
    ];
    if (!allowed.includes(serviceId)) {
      return fail(res, 'خدمة غير مدعومة في حاسبة التسليم المستعجل', 400, undefined, 'INVALID_SERVICE');
    }
    if (!['normal', 'fast', 'very_fast'].includes(tier)) {
      return fail(res, 'خيار تسليم غير صالح', 400, undefined, 'INVALID_TIER');
    }
    if (
      (serviceId === 'logo-design' || serviceId === 'visual-identity') &&
      tier === 'very_fast'
    ) {
      return fail(
        res,
        'تتوفر لهذه الخدمة خيارات التسليم العادي والسريع فقط.',
        400,
        undefined,
        'NO_VERY_FAST_LOGO_IDENTITY'
      );
    }
    const result = await estimateExpressDelivery({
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
    return ok(res, result);
  } catch (e) {
    return fail(res, e instanceof Error ? e.message : 'Express estimate failed', 400);
  }
});

router.get('/coupons/validate', async (req, res) => {
  const code = String(req.query.code || '');
  try {
    // validate against a dummy subtotal of 100 to check existence/active
    const result = await applyCoupon(code, 100);
    if (!result.couponCode) return fail(res, 'Coupon required', 400);
    const coupon = await prisma.coupon.findUnique({ where: { code: result.couponCode } });
    return ok(res, {
      code: coupon!.code,
      discountPercentage: coupon!.discountPercentage,
      valid: true,
    });
  } catch (e) {
    return fail(res, e instanceof Error ? e.message : 'Invalid coupon', 400, undefined, 'INVALID_COUPON');
  }
});

router.get('/hero-slides', async (_req, res) => {
  const slides = await prisma.heroSlide.findMany({
    where: { active: true },
    orderBy: { sortOrder: 'asc' },
  });
  return ok(res, slides);
});

router.get('/portfolio', async (_req, res) => {
  const items = await prisma.portfolioItem.findMany({
    where: { active: true },
    orderBy: { sortOrder: 'asc' },
  });
  return ok(
    res,
    items.map((i) => ({ ...i, features: parseJsonField(i.features, [] as string[]) }))
  );
});

router.get('/works-showcase', async (_req, res) => {
  const items = await prisma.workShowcaseItem.findMany({
    where: { active: true },
    orderBy: { sortOrder: 'asc' },
  });
  return ok(res, items);
});

router.get('/testimonials', async (_req, res) => {
  const items = await prisma.testimonial.findMany({
    where: { active: true },
    orderBy: { sortOrder: 'asc' },
  });
  return ok(res, items);
});

router.get('/faqs', async (_req, res) => {
  const items = await prisma.faq.findMany({
    where: { active: true },
    orderBy: { sortOrder: 'asc' },
  });
  return ok(res, items);
});

router.get('/site-settings', async (_req, res) => {
  const settings = await prisma.siteSettings.findUnique({ where: { id: 'default' } });
  if (!settings) return fail(res, 'Settings not found', 404);
  return ok(res, {
    ...settings,
    paymentBadges: parseJsonField(settings.paymentBadges, [] as string[]),
  });
});

router.get('/currencies', async (_req, res) => {
  const currencies = await prisma.currency.findMany({
    where: { active: true },
    orderBy: { code: 'asc' },
  });
  return ok(res, currencies);
});

/** Visitor country → default currency (EG → EGP, else SAR) + locale flags. */
router.get('/geo', async (req, res) => {
  const geo = await resolveGeo(req);
  return ok(res, geo);
});

router.post('/pricing/estimate', async (req, res) => {
  try {
    const estimate = await estimateOrder(req.body);
    return ok(res, estimate);
  } catch (e) {
    if (e instanceof OrderPricingError) {
      return res.status(400).json({
        success: false,
        message: e.message,
        code: e.code,
        data: e.details,
      });
    }
    return fail(res, e instanceof Error ? e.message : 'Estimate failed', 400, undefined, 'PRICING_ERROR');
  }
});

router.post('/orders', async (req, res) => {
  try {
    const order = await createOrder(req.body);
    return ok(
      res,
      {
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
      },
      201
    );
  } catch (e) {
    if (e instanceof OrderPricingError) {
      return res.status(409).json({
        success: false,
        message: e.message,
        code: e.code,
        data: e.details,
      });
    }
    return fail(res, e instanceof Error ? e.message : 'Order failed', 400, undefined, 'ORDER_ERROR');
  }
});

/** Public customer questionnaire file upload (images / PDF / Word). */
router.post('/order-files', (req, res) => {
  orderFileUpload.single('file')(req, res, async (err) => {
    if (err) return fail(res, err.message, 400, undefined, 'UPLOAD_ERROR');
    if (!req.file) return fail(res, 'No file uploaded', 400);

    const fieldId = String(req.body?.fieldId || '');
    const url = `/uploads/order-files/${req.file.filename}`;
    const asset = await prisma.orderFile.create({
      data: {
        fieldId,
        filename: req.file.originalname,
        storedName: req.file.filename,
        url,
        mimeType: req.file.mimetype,
        size: req.file.size,
      },
    });

    return ok(
      res,
      {
        id: asset.id,
        name: asset.filename,
        url: asset.url,
        size: asset.size,
        mimeType: asset.mimeType,
        fieldId: asset.fieldId,
      },
      201
    );
  });
});

export default router;
