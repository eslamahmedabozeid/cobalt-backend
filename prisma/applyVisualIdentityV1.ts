/**
 * Apply Visual Identity v1.0 pricing + form to live DB.
 * Updates only the visual-identity service (does not touch other services).
 * NO launch promotion — catalogue starts at SAR 1,990 with no strike-through.
 *
 *   npx tsx prisma/applyVisualIdentityV1.ts
 */
import { PrismaClient } from '@prisma/client';
import {
  VISUAL_IDENTITY_SERVICE_ID,
  VISUAL_IDENTITY_FORM_V1,
  DEFAULT_VISUAL_IDENTITY_PRICING,
} from '../src/services/visualIdentityPricing';

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.service.findUnique({
    where: { id: VISUAL_IDENTITY_SERVICE_ID },
    include: { packages: true, requirementSchema: true },
  });
  if (!existing) {
    throw new Error(
      `Service ${VISUAL_IDENTITY_SERVICE_ID} not found. Import branding services first.`
    );
  }

  const start = DEFAULT_VISUAL_IDENTITY_PRICING.catalogueStartSAR;

  await prisma.service.update({
    where: { id: VISUAL_IDENTITY_SERVICE_ID },
    data: {
      title: 'تصميم الهوية البصرية',
      badge: '🎨 هوية متكاملة',
      delivery: '⚡ تسليم حسب الباقة',
      priceSAR: start,
      oldPriceSAR: 0,
      shortDesc:
        'نظام هوية بصرية متسق — يبدأ من 1,990 ر.س حول شعار معتمد. كرت أعمال وورق مراسلات مشمولان. لا يوجد عرض إطلاق على هذه الخدمة.',
      deliverables: JSON.stringify([
        'ألوان وخطوط وعناصر جرافيكية',
        'دليل استخدام مختصر PDF',
        'كرت أعمال لشخص واحد + ورق مراسلات',
        'ملفات .ai للتطبيقات المتفق عليها',
        'مفاهيم شعار عند اختيار باقة شعار جديد/تحديث',
      ]),
      pricingConfigJson: JSON.stringify(DEFAULT_VISUAL_IDENTITY_PRICING),
    },
  });

  const pkg =
    existing.packages.find((p) => p.id === 'visual_identity_basic') ||
    existing.packages.sort((a, b) => a.sortOrder - b.sortOrder)[0];
  if (pkg) {
    await prisma.servicePackage.update({
      where: { id: pkg.id },
      data: {
        name: 'باقة الهوية البصرية',
        priceSAR: start,
        description:
          'يبدأ من 1,990 ر.س لشعار معتمد جاهز؛ 2,690 ر.س لشعار جديد أو تحديث. الإضافات اختيارية بأسعار واضحة.',
      },
    });
  }

  const schemaJson = JSON.stringify(VISUAL_IDENTITY_FORM_V1);
  if (existing.requirementSchema) {
    await prisma.serviceRequirementSchema.update({
      where: { serviceId: VISUAL_IDENTITY_SERVICE_ID },
      data: {
        schemaJson,
        version: { increment: 1 },
      },
    });
  } else {
    await prisma.serviceRequirementSchema.create({
      data: {
        serviceId: VISUAL_IDENTITY_SERVICE_ID,
        schemaJson,
        version: 1,
      },
    });
  }

  const verify = await prisma.service.findUnique({
    where: { id: VISUAL_IDENTITY_SERVICE_ID },
    include: { requirementSchema: true },
  });
  const parsed = verify?.requirementSchema
    ? JSON.parse(verify.requirementSchema.schemaJson)
    : null;
  console.log(
    JSON.stringify(
      {
        ok: true,
        serviceId: VISUAL_IDENTITY_SERVICE_ID,
        priceSAR: verify?.priceSAR,
        oldPriceSAR: verify?.oldPriceSAR,
        badge: verify?.badge,
        schemaVersion: verify?.requirementSchema?.version,
        steps: parsed?.stepLabels,
        sectionCount: parsed?.sections?.length,
        hasPricingConfig: Boolean(verify?.pricingConfigJson),
        promotionEnabled: DEFAULT_VISUAL_IDENTITY_PRICING.promotionEnabled,
      },
      null,
      2
    )
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
