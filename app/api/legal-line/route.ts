import { NextResponse } from "next/server";
import { LegalLineStatus } from "@prisma/client";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { splitPlatformFee } from "@/lib/money";
import { getRazorpayClient } from "@/lib/razorpay";

const legalLineSchema = z.object({
  specialtyId: z.string().min(1),
  phone: z.string().min(10).max(16),
  issueSummary: z.string().min(20).max(2000),
  amountPaise: z.number().int().positive()
});

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const payload = legalLineSchema.parse(await request.json());
  const client = await prisma.clientProfile.findUnique({
    where: { userId: session.user.id }
  });

  if (!client) {
    return NextResponse.json({ error: "Client profile is required" }, { status: 400 });
  }

  const fees = splitPlatformFee(payload.amountPaise);
  const razorpay = getRazorpayClient();
  const order = await razorpay.orders.create({
    amount: payload.amountPaise,
    currency: "INR",
    receipt: `legal_line_${Date.now()}`
  });

  const requestRecord = await prisma.legalLineRequest.create({
    data: {
      clientId: client.id,
      specialtyId: payload.specialtyId,
      phone: payload.phone,
      issueSummary: payload.issueSummary,
      amountPaise: payload.amountPaise,
      platformFeePaise: fees.platformFeePaise,
      lawyerNetAmountPaise: fees.lawyerNetAmountPaise,
      status: LegalLineStatus.PAYMENT_PENDING,
      payment: {
        create: {
          razorpayOrderId: order.id,
          amountPaise: payload.amountPaise
        }
      }
    }
  });

  return NextResponse.json({
    legalLineRequestId: requestRecord.id,
    razorpayOrderId: order.id,
    amountPaise: payload.amountPaise,
    currency: "INR"
  });
}
