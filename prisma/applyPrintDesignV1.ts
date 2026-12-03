/**
 * Apply Print Design v1.0 pricing + form to live DB.
 * Updates only the print-design service (does not touch other services).
 *
 *   npx tsx prisma/applyPrintDesignV1.ts
 */
import { PrismaClient } from '@prisma/client';
import {
  PRINT_DESIGN_SERVICE_ID,
  PRINT_DESIGN_FORM_V1,
  DEFAULT_PRINT_DESIGN_PRICING,
} from '../src/services/printDesignPricing';

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.service.findUnique({
    where: { id: PRINT_DESIGN_SERVICE_ID },
    include: { packages: true, requirementSchema: true },
  });
  if (!existing) {
    throw new Error(
      `Service ${PRINT_DESIGN_SERVICE_ID} not found. Import branding services first.`
    );
  }

  const launch = DEFAULT_PRINT_DESIGN_PRICING.types.envelope.launchSAR;
  const regular = DEFAULT_PRINT_DESIGN_PRICING.types.envelope.regularSAR;

  await prisma.service.update({
    where: { id: PRINT_DESIGN_SERVICE_ID },
    data: {
      title: 'تصميم المطبوعات',
      badge: '🎁 عرض الإطلاق',
      delivery: '⚡ مدد تسليم حسب نوع المطبوع',
      priceSAR: launch,
      oldPriceSAR: regular,
      shortDesc:
        'تصميم ملفات مطبوعة رقمية فقط (بدون طباعة/شحن). يبدأ من 119 ر.س أثناء عرض الإطلاق — مظروف DL.',
      deliverables: JSON.stringify([
        'تصميم رقمي فقط — بدون طباعة أو شحن',
        'ملف طباعة جاهز عند الطلب (بدون رسوم)',
        'تعديلات ضمن النطاق حسب نوع كل بند',
        'ملف مصدر .ai اختياري برسوم واضحة',
      ]),
      pricingConfigJson: JSON.stringify(DEFAULT_PRINT_DESIGN_PRICING),
    },
  });

  const pkg =
    existing.packages.find((p) => p.id === 'print_design_basic') ||
    existing.packages.sort((a, b) => a.sortOrder - b.sortOrder)[0];
  if (pkg) {
    await prisma.servicePackage.update({
      where: { id: pkg.id },
      data: {
        name: 'باقة تصميم المطبوعات',
        priceSAR: launch,
        description:
          'السعر يبدأ من 119 ر.س (عرض الإطلاق) لمظروف DL؛ يُحتسب الإجمالي من بنودك وخياراتك.',
      },
    });
  }

  const schemaJson = JSON.stringify(PRINT_DESIGN_FORM_V1);
  if (existing.requirementSchema) {
    await prisma.serviceRequirementSchema.update({
      where: { serviceId: PRINT_DESIGN_SERVICE_ID },
      data: {
        schemaJson,
        version: { increment: 1 },
      },
    });
  } else {
    await prisma.serviceRequirementSchema.create({
      data: {
        serviceId: PRINT_DESIGN_SERVICE_ID,
        schemaJson,
        version: 1,
      },
    });
  }

  const verify = await prisma.service.findUnique({
    where: { id: PRINT_DESIGN_SERVICE_ID },
    include: { requirementSchema: true },
  });
  const parsed = verify?.requirementSchema
    ? JSON.parse(verify.requirementSchema.schemaJson)
    : null;
  console.log(
    JSON.stringify(
      {
        ok: true,
        serviceId: PRINT_DESIGN_SERVICE_ID,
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
