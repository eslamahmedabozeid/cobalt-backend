/**
 * Create works-showcase table data + CMS section.
 * Copies active portfolio items into the new showcase (serviceUrl → linkUrl).
 * Deactivates old portfolio homepage section (admin portfolio CRUD remains).
 *
 *   npx tsx prisma/applyWorksShowcaseV1.ts
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.contentSection.upsert({
    where: { id: 'works-showcase' },
    update: {
      tag: '🖼️ معرض الأعمال',
      title: 'نماذج رقمية نفخر بإنجازها',
      desc: 'تصفح الأعمال ببطاقة واحدة في المقدمة — اضغط السهم لفتح رابط المشروع.',
      active: true,
    },
    create: {
      id: 'works-showcase',
      tag: '🖼️ معرض الأعمال',
      title: 'نماذج رقمية نفخر بإنجازها',
      desc: 'تصفح الأعمال ببطاقة واحدة في المقدمة — اضغط السهم لفتح رابط المشروع.',
      active: true,
    },
  });

  await prisma.contentSection.update({
    where: { id: 'portfolio' },
    data: { active: false },
  });

  const existing = await prisma.workShowcaseItem.count();
  if (existing === 0) {
    const portfolio = await prisma.portfolioItem.findMany({
      where: { active: true },
      orderBy: { sortOrder: 'asc' },
    });
    for (const p of portfolio) {
      await prisma.workShowcaseItem.upsert({
        where: { id: `ws-${p.id}` },
        update: {},
        create: {
          id: `ws-${p.id}`,
          title: p.title,
          categoryName: p.categoryName || p.tag || '',
          image: p.image,
          linkUrl: p.serviceUrl || '/services',
          sortOrder: p.sortOrder,
          active: true,
        },
      });
    }
    console.log(`Seeded ${portfolio.length} works-showcase items from portfolio`);
  } else {
    console.log(`works-showcase already has ${existing} items — skipped copy`);
  }

  // Point nav/footer portfolio anchors to the new section
  await prisma.navItem.updateMany({
    where: { OR: [{ href: '/#portfolioSection' }, { id: 'nav-5' }] },
    data: { href: '/#worksShowcaseSection' },
  });
  await prisma.footerLink.updateMany({
    where: { OR: [{ href: '/#portfolioSection' }, { label: 'معرض الأعمال' }] },
    data: { href: '/#worksShowcaseSection' },
  });

  const items = await prisma.workShowcaseItem.findMany({
    where: { active: true },
    orderBy: { sortOrder: 'asc' },
  });
  console.log('Active works-showcase:');
  for (const i of items) {
    console.log(`  ${i.sortOrder}. ${i.title} -> ${i.linkUrl}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
