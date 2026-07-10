import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const payoutSchema = z.object({
  type: z.enum(["BOOKING", "LEGAL_LINE"]),
  id: z.string().min(1),
  status: z.enum(["PENDING", "PAID", "HELD", "DISPUTED"]),
  notes: z.string().optional()
});

export async function PATCH(request: Request) {
  const session = await auth();

  if (session?.user?.role !== Role.ADMIN) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const payload = payoutSchema.parse(await request.json());
  const data = {
    payoutStatus: payload.status,
    payoutNotes: payload.notes,
    payoutPaidAt: payload.status === "PAID" ? new Date() : null
  };

  if (payload.type === "BOOKING") {
    const booking = await prisma.consultationBooking.update({
      where: { id: payload.id },
      data
    });

    return NextResponse.json({ id: booking.id, payoutStatus: booking.payoutStatus });
  }

  const requestRecord = await prisma.legalLineRequest.update({
    where: { id: payload.id },
    data
  });

  return NextResponse.json({ id: requestRecord.id, payoutStatus: requestRecord.payoutStatus });
}
