import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const INITIAL_CATEGORIES = [
  {
    name: "Electrical Components",
    slug: "electrical-components",
    description:
      "Initial organizational category for high-grade electrical assemblies, connectors, and industrial electrical components.",
    sortOrder: 1
  },
  {
    name: "Mechanical Components",
    slug: "mechanical-components",
    description:
      "Initial organizational category for durable mechanical fittings, couplings, fasteners, and machined assemblies.",
    sortOrder: 2
  },
  {
    name: "Railway Spares",
    slug: "railway-spares",
    description:
      "Initial organizational category for exact-specification spares supporting railway rolling stock and infrastructure.",
    sortOrder: 3
  },
  {
    name: "Metro Rail Components",
    slug: "metro-rail-components",
    description:
      "Initial organizational category for precision components tailored to urban metro transit infrastructure.",
    sortOrder: 4
  },
  {
    name: "Industrial Tools",
    slug: "industrial-tools",
    description:
      "Initial organizational category for precision industrial tooling and maintenance equipment.",
    sortOrder: 5
  },
  {
    name: "Precision-Engineered Parts",
    slug: "precision-engineered-parts",
    description:
      "Initial organizational category for tight-tolerance machined metal and engineering components.",
    sortOrder: 6
  },
  {
    name: "Custom-Engineered Components",
    slug: "custom-engineered-components",
    description:
      "Initial organizational category for build-to-print and custom specification industrial assemblies.",
    sortOrder: 7
  }
];

async function main() {
  console.log("Seeding Precision Spares and Tools initial organizational schema...");

  for (const cat of INITIAL_CATEGORIES) {
    await prisma.productCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, sortOrder: cat.sortOrder },
      create: cat
    });
  }

  await prisma.websiteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      companyName: "Precision Spares and Tools",
      tagline:
        "PRECISION SPARES AND TOOLS — ENGINEERING RELIABILITY FOR THE FUTURE OF RAILWAYS.",
      seoTitle:
        "Precision Spares and Tools | Railway & Industrial Components Manufacturer India",
      seoDescription:
        "Trusted manufacturer of high-grade electrical and mechanical components for Indian Railways, Metro Rail networks, and heavy industrial infrastructure."
    }
  });

  console.log("Seed completed: 7 organizational product categories and default WebsiteSettings initialized.");
  console.log("Note: No fake testimonials, invented company details, or hardcoded admin accounts were created.");
  console.log("Run `npm run admin:provision` to securely create the first administrator.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
