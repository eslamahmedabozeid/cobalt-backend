/**
 * Server-side Express Delivery estimate: service_subtotal via live engines + rush fee.
 */
import { prisma } from '../lib/prisma';
import {
  computeCompanyProfileQuote,
  parsePricingConfig,
} from './companyProfilePricing';
import {
  computeLogoDesignQuote,
  parseLogoDesignPricingConfig,
} from './logoDesignPricing';
import {
  computeVisualIdentityQuote,
  parseVisualIdentityPricingConfig,
} from './visualIdentityPricing';
import {
  computeBusinessCardsQuote,
  parseBusinessCardsPricingConfig,
} from './businessCardsPricing';
import {
  computePrintDesignQuote,
  parsePrintDesignPricingConfig,
} from './printDesignPricing';
import {
  EXPRESS_SERVICE_CARDS,
  type ExpressServiceId,
  type ExpressTier,
  type ExpressVariantInput,
  listExpressTiers,
  parseExpressConfig,
  quoteExpressFee,
  buildExpressAnswersSeed,
  DEFAULT_EXPRESS_CONFIG,
} from './expressDeliveryPricing';

export type ExpressEstimateRequest = {
  serviceId: ExpressServiceId;
  tier: ExpressTier;
  pageTier?: ExpressVariantInput['pageTier'];
  logoPackageId?: ExpressVariantInput['logoPackageId'];
  logoStatus?: ExpressVariantInput['logoStatus'];
  viAddonCount?: number;
  viExpandedGuide?: boolean;
  printType?: ExpressVariantInput['printType'];
  printContentWork?: boolean;
};

function parseJson(raw: string | null | undefined): unknown {
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

async function loadExpressConfig() {
  const row = await prisma.calculatorConfig.findUnique({ where: { id: 'default' } });
  const anyRow = row as { expressConfigJson?: string | null } | null;
  if (anyRow?.expressConfigJson) {
    return parseExpressConfig(parseJson(anyRow.expressConfigJson));
  }
  return DEFAULT_EXPRESS_CONFIG;
}

async function serviceSubtotal(
  variant: ExpressVariantInput
): Promise<{ ok: true; subtotalSAR: number; serviceTitle: string } | { ok: false; message: string }> {
  const service = await prisma.service.findFirst({
    where: { id: variant.serviceId, active: true },
  });
  if (!service) return { ok: false, message: 'الخدمة غير متاحة' };
  const cfgRaw = parseJson(service.pricingConfigJson);

  if (variant.serviceId === 'company-profile') {
    const tier = variant.pageTier || '1-4';
    if (tier === '17+') return { ok: false, message: 'أكثر من 16 صفحة يتطلب عرضاً مخصصاً' };
    const q = computeCompanyProfileQuote(
      {
        page_tier: tier,
        language: 'ar',
        content_preparation_one: 'ready_one',
        visual_identity: 'ready',
        deliverables: 'pdf',
        delivery_speed: 'standard',
      },
      parsePricingConfig(cfgRaw)
    );
    if (!q.ok) return { ok: false, message: q.message };
    return { ok: true, subtotalSAR: q.pretaxTotalSAR, serviceTitle: service.title };
  }

  if (variant.serviceId === 'logo-design') {
    const q = computeLogoDesignQuote(
      {
        concept_package: variant.logoPackageId || 'logo_2_concepts',
        separate_language_versions: 'no',
        mini_logo_usage_guide: 'no',
        rush_requested: 'no',
        logo_name_language: 'ar',
        brand_name_ar: 'علامة',
      },
      parseLogoDesignPricingConfig(cfgRaw)
    );
    if (!q.ok) return { ok: false, message: q.message };
    return { ok: true, subtotalSAR: q.pretaxTotalSAR, serviceTitle: service.title };
  }

  if (variant.serviceId === 'visual-identity') {
    const q = computeVisualIdentityQuote(
      {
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
      },
      parseVisualIdentityPricingConfig(cfgRaw)
    );
    if (!q.ok) return { ok: false, message: q.message };
    return { ok: true, subtotalSAR: q.pretaxTotalSAR, serviceTitle: service.title };
  }

  if (variant.serviceId === 'business-cards') {
    const q = computeBusinessCardsQuote(
      {
        number_of_people: '1',
        language_mode: 'ar',
        brand_mode: 'ready',
        wants_editable_ai: 'no',
        delivery_speed: 'standard',
      },
      parseBusinessCardsPricingConfig(cfgRaw)
    );
    if (!q.ok) return { ok: false, message: q.message };
    return { ok: true, subtotalSAR: q.pretaxTotalSAR, serviceTitle: service.title };
  }

  // print-design
  const printType = variant.printType || 'flyer';
  const sizeDefaults: Record<string, string> = {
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
  const q = computePrintDesignQuote(
    {
      print_items: [
        {
          print_type: printType,
          size_option: sizeDefaults[printType] || 'a5_one',
          content_mode: variant.printContentWork ? 'write' : 'ready',
        },
      ],
    },
    parsePrintDesignPricingConfig(cfgRaw)
  );
  if (!q.ok) return { ok: false, message: q.message };
  return { ok: true, subtotalSAR: q.pretaxTotalSAR, serviceTitle: service.title };
}

export async function estimateExpressDelivery(body: ExpressEstimateRequest) {
  const config = await loadExpressConfig();
  const variant: ExpressVariantInput = {
    serviceId: body.serviceId,
    pageTier: body.pageTier,
    logoPackageId: body.logoPackageId,
    logoStatus: body.logoStatus,
    viAddonCount: body.viAddonCount,
    viExpandedGuide: body.viExpandedGuide,
    printType: body.printType,
    printContentWork: body.printContentWork,
  };

  const card = EXPRESS_SERVICE_CARDS.find((c) => c.id === body.serviceId);
  const tiers = listExpressTiers(variant, config);
  const sub = await serviceSubtotal(variant);
  if (!sub.ok) {
    return {
      ok: false as const,
      code: 'SCOPE_LIMIT',
      message: sub.message,
      tiers,
      serviceId: body.serviceId,
      serviceLabelAr: card?.labelAr,
      slug: card?.slug,
    };
  }

  const quote = quoteExpressFee(variant, sub.subtotalSAR, body.tier, config);
  if (!quote.ok) {
    return {
      ok: false as const,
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

  const answersSeed = buildExpressAnswersSeed(variant, body.tier, quote.expressQuote);
  return {
    ...quote,
    ok: true as const,
    serviceId: body.serviceId,
    serviceLabelAr: card?.labelAr,
    slug: card?.slug,
    serviceTitle: sub.serviceTitle,
    tiers,
    answersSeed,
    continueUrl: `/services/${card?.slug || body.serviceId}?from=express&tier=${body.tier}`,
  };
}

export async function getExpressMeta() {
  const config = await loadExpressConfig();
  return {
    enabled: config.enabled,
    timezone: config.timezone,
    version: config.version,
    services: EXPRESS_SERVICE_CARDS.filter((c) => config.services[c.id]?.enabled).map((c) => ({
      ...c,
      fastEnabled: config.services[c.id].fastEnabled,
      veryFastEnabled: config.services[c.id].veryFastEnabled,
    })),
    copy: {
      eyebrow: 'خدمة التسليم المستعجل',
      title: 'محتاج تصميمك في وقت أسرع؟',
      desc: 'اختار الخدمة اللي تحتاجها، وحدد تفاصيل طلبك، وشوف مواعيد التسليم السريع المتاحة وتكلفتها بوضوح قبل إتمام الطلب. فريق كوبالت يتولى التنفيذ بجودة احترافية، حتى لما يكون وقتك ضيق.',
      benefitHeading: 'سرعة أكبر، بنفس جودة التنفيذ',
      benefitDesc:
        'بنمنح طلبك أولوية في جدول التنفيذ، مع الحفاظ على المواصفات والتعديلات المشمولة في الخدمة.',
      benefits: [
        'مواعيد تناسب طبيعة كل خدمة',
        'رسوم استعجال واضحة قبل الدفع',
        'تنفيذ متخصص ومراجعة جودة',
      ],
      ctaPrimary: 'احسب تكلفة التسليم السريع',
      ctaSecondary: 'استعرض الخدمات',
      finePrint:
        'تعتمد خيارات التسليم السريع على نوع الخدمة وتفاصيل الطلب وتوفر فريق التنفيذ. يظهر الموعد والتكلفة النهائية قبل تأكيد الشراء.',
    },
  };
}
