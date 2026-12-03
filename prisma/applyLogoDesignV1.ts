/**
 * Apply Logo Design v1.1 pricing + form to live DB.
 * Updates only the logo-design service (does not touch other services).
 *
 *   npx tsx prisma/applyLogoDesignV1.ts
 */
import { PrismaClient } from '@prisma/client';
import {
  LOGO_DESIGN_SERVICE_ID,
  LOGO_DESIGN_FORM_V1,
  DEFAULT_LOGO_DESIGN_PRICING,
} from '../src/services/logoDesignPricing';

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.service.findUnique({
    where: { id: LOGO_DESIGN_SERVICE_ID },
    include: { packages: true, requirementSchema: true },
  });
  if (!existing) {
    throw new Error(
      `Service ${LOGO_DESIGN_SERVICE_ID} not found. Import branding services first.`
    );
  }

  const launch = DEFAULT_LOGO_DESIGN_PRICING.packages.logo_2_concepts.launchSAR;
  const regular = DEFAULT_LOGO_DESIGN_PRICING.packages.logo_2_concepts.regularSAR;

  await prisma.service.update({
    where: { id: LOGO_DESIGN_SERVICE_ID },
    data: {
      title: 'تصميم الشعار',
      badge: '🎁 عرض الإطلاق',
      delivery: '⚡ تسليم 6–8 أيام عمل (باقة مفهومين)',
      priceSAR: launch,
      oldPriceSAR: regular,
      shortDesc:
        'مفاهيم شعار مستقلة وشعار نهائي واحد — يبدأ من 649 ر.س أثناء عرض الإطلاق (مفهومان، 3 تعديلات).',
      deliverables: JSON.stringify([
        'مفهومان كحد أدنى — لا باقة بمفهوم واحد',
        'تعديلات مشمولة حسب الباقة',
        'ملفات نهائية: PNG وJPG وSVG وPDF و.ai',
        'دليل استخدام مختصر ونسخ لغوية منفصلة كإضافات اختيارية',
      ]),
      pricingConfigJson: JSON.stringify(DEFAULT_LOGO_DESIGN_PRICING),
    },
  });

  const pkg =
    existing.packages.find((p) => p.id === 'logo_design_basic') ||
    existing.packages.sort((a, b) => a.sortOrder - b.sortOrder)[0];
  if (pkg) {
    await prisma.servicePackage.update({
      where: { id: pkg.id },
      data: {
        name: 'باقة تصميم الشعار',
        priceSAR: launch,
        description:
          'يبدأ من 649 ر.س (عرض الإطلاق) لمفهومين و3 تعديلات؛ يُحتسب الإجمالي من الباقة والإضافات.',
      },
    });
  }

  const schemaJson = JSON.stringify(LOGO_DESIGN_FORM_V1);
  if (existing.requirementSchema) {
    await prisma.serviceRequirementSchema.update({
      where: { serviceId: LOGO_DESIGN_SERVICE_ID },
      data: {
        schemaJson,
        version: { increment: 1 },
      },
    });
  } else {
    await prisma.serviceRequirementSchema.create({
      data: {
        serviceId: LOGO_DESIGN_SERVICE_ID,
        schemaJson,
        version: 1,
      },
    });
  }

  const verify = await prisma.service.findUnique({
    where: { id: LOGO_DESIGN_SERVICE_ID },
    include: { requirementSchema: true },
  });
  const parsed = verify?.requirementSchema
    ? JSON.parse(verify.requirementSchema.schemaJson)
    : null;
  console.log(
    JSON.stringify(
      {
        ok: true,
        serviceId: LOGO_DESIGN_SERVICE_ID,
        priceSAR: verify?.priceSAR,
        oldPriceSAR: verify?.oldPriceSAR,
        schemaVersion: verify?.requirementSchema?.version,
        steps: parsed?.stepLabels,
        sectionCount: parsed?.sections?.length,
        hasPricingConfig: Boolean(verify?.pricingConfigJson),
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
