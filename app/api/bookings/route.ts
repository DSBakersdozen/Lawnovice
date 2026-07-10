import { NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getRazorpayClient } from "@/lib/razorpay";
import { splitPlatformFee } from "@/lib/money";

const createBookingSchema = z.object({
  lawyerId: z.string().min(1),
  availabilitySlotId: z.string().optional(),
  scheduledFor: z.string().datetime(),
  durationMinutes: z.number().int().min(15).max(120).default(30),
  issueSummary: z.string().min(20).max(2000),
  amountPaise: z.number().int().positive()
});

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const payload = createBookingSchema.parse(await request.json());
  const client = await prisma.clientProfile.findUnique({
    where: { userId: session.user.id }
  });

  if (!client) {
    return NextResponse.json({ error: "Client profile is required" }, { status: 400 });
  }

  const lawyer = await prisma.lawyerProfile.findFirst({
    where: { id: payload.lawyerId, status: "APPROVED" }
  });

  if (!lawyer) {
    return NextResponse.json({ error: "Lawyer is not available" }, { status: 404 });
  }

  const fees = splitPlatformFee(payload.amountPaise);
  const razorpay = getRazorpayClient();
  const order = await razorpay.orders.create({
    amount: payload.amountPaise,
    currency: "INR",
    receipt: `booking_${Date.now()}`
  });

  const booking = await prisma.consultationBooking.create({
    data: {
      clientId: client.id,
      lawyerId: lawyer.id,
      availabilitySlotId: payload.availabilitySlotId,
      scheduledFor: new Date(payload.scheduledFor),
      durationMinutes: payload.durationMinutes,
      issueSummary: payload.issueSummary,
      amountPaise: payload.amountPaise,
      platformFeePaise: fees.platformFeePaise,
      lawyerNetAmountPaise: fees.lawyerNetAmountPaise,
      status: BookingStatus.PAYMENT_PENDING,
      payment: {
        create: {
          razorpayOrderId: order.id,
          amountPaise: payload.amountPaise
        }
      }
    },
    include: { payment: true }
  });

  return NextResponse.json({
    bookingId: booking.id,
    razorpayOrderId: order.id,
    amountPaise: payload.amountPaise,
    currency: "INR"
  });
}
