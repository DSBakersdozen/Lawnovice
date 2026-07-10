import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const approvalSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED", "SUSPENDED"]),
  rejectedReason: z.string().optional()
});

export async function PATCH(request: Request, { params }: { params: Promise<{ lawyerId: string }> }) {
  const session = await auth();

  if (session?.user?.role !== Role.ADMIN) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { lawyerId } = await params;
  const payload = approvalSchema.parse(await request.json());
  const lawyer = await prisma.lawyerProfile.update({
    where: { id: lawyerId },
    data: {
      status: payload.status,
      rejectedReason: payload.status === "REJECTED" ? payload.rejectedReason : null,
      approvedAt: payload.status === "APPROVED" ? new Date() : null
    }
  });

  return NextResponse.json({ lawyerId: lawyer.id, status: lawyer.status });
}
