import { PrismaClient, Role, LawyerStatus } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await hash("password123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@lawnovice.test" },
    update: {},
    create: {
      email: "admin@lawnovice.test",
      name: "Lawnovice Admin",
      role: Role.ADMIN,
      passwordHash
    }
  });

  await prisma.clientProfile.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      userId: admin.id,
      phone: "+919999999999",
      city: "Mumbai",
      state: "Maharashtra"
    }
  });

  const specialties = [
    ["criminal-defense", "Criminal Defense"],
    ["family-law", "Family Law"],
    ["property", "Property"],
    ["employment", "Employment"],
    ["consumer-disputes", "Consumer Disputes"],
    ["startup-contracts", "Startup & Contracts"],
    ["tax", "Tax"],
    ["cyber-crime", "Cyber Crime"]
  ] as const;

  for (const [slug, name] of specialties) {
    await prisma.specialty.upsert({
      where: { slug },
      update: {},
      create: { slug, name }
    });
  }

  const criminal = await prisma.specialty.findUniqueOrThrow({ where: { slug: "criminal-defense" } });
  const cyber = await prisma.specialty.findUniqueOrThrow({ where: { slug: "cyber-crime" } });

  const lawyerUser = await prisma.user.upsert({
    where: { email: "aisha@lawnovice.test" },
    update: {},
    create: {
      email: "aisha@lawnovice.test",
      name: "Adv. Aisha Menon",
      role: Role.LAWYER,
      passwordHash
    }
  });

  const lawyer = await prisma.lawyerProfile.upsert({
    where: { userId: lawyerUser.id },
    update: {},
    create: {
      userId: lawyerUser.id,
      slug: "adv-aisha-menon",
      headline: "Criminal defense and cyber crime counsel",
      bio: "Mumbai-based advocate helping clients respond quickly to police notices, online fraud, and urgent criminal-law situations.",
      city: "Mumbai",
      state: "Maharashtra",
      phone: "+918888888888",
      languages: ["English", "Hindi", "Marathi"],
      barCouncilId: "MAH-2020-DEMO",
      enrolmentNumber: "MAH/1234/2020",
      experienceYears: 11,
      consultationFeePaise: 250000,
      legalLineFeePaise: 399900,
      isLegalLineAvailable: true,
      status: LawyerStatus.APPROVED,
      approvedAt: new Date(),
      averageRating: 4.8,
      reviewCount: 126
    }
  });

  await prisma.lawyerSpecialty.createMany({
    data: [
      { lawyerId: lawyer.id, specialtyId: criminal.id },
      { lawyerId: lawyer.id, specialtyId: cyber.id }
    ],
    skipDuplicates: true
  });

  await prisma.availabilitySlot.createMany({
    data: [
      {
        lawyerId: lawyer.id,
        startsAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        endsAt: new Date(Date.now() + 24 * 60 * 60 * 1000 + 30 * 60 * 1000)
      },
      {
        lawyerId: lawyer.id,
        startsAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        endsAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000)
      }
    ],
    skipDuplicates: true
  });
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
