import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const applicationSchema = z.object({
  headline: z.string().min(10).max(120),
  bio: z.string().min(80).max(3000),
  city: z.string().min(2),
  state: z.string().min(2),
  phone: z.string().min(10).max(16),
  languages: z.array(z.string()).min(1),
  barCouncilId: z.string().min(3),
  enrolmentNumber: z.string().min(3),
  experienceYears: z.number().int().min(0).max(60),
  consultationFeePaise: z.number().int().positive(),
  legalLineFeePaise: z.number().int().positive(),
  specialtyIds: z.array(z.string()).min(1)
});

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const payload = applicationSchema.parse(await request.json());
  const slug = `${payload.enrolmentNumber}-${Date.now()}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const lawyer = await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: session.user.id },
      data: { role: Role.LAWYER }
    });

    return tx.lawyerProfile.create({
      data: {
        userId: session.user.id,
        slug,
        headline: payload.headline,
        bio: payload.bio,
        city: payload.city,
        state: payload.state,
        phone: payload.phone,
        languages: payload.languages,
        barCouncilId: payload.barCouncilId,
        enrolmentNumber: payload.enrolmentNumber,
        experienceYears: payload.experienceYears,
        consultationFeePaise: payload.consultationFeePaise,
        legalLineFeePaise: payload.legalLineFeePaise,
        specialties: {
          create: payload.specialtyIds.map((specialtyId) => ({ specialtyId }))
        }
      }
    });
  });

  return NextResponse.json({ lawyerId: lawyer.id, status: lawyer.status });
}
