import { NextResponse } from "next/server";
import { BookingStatus, LegalLineStatus, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyRazorpayWebhook } from "@/lib/razorpay";
import { createZoomMeeting } from "@/lib/zoom";
import { startNextLegalLineAttempt } from "@/lib/legal-line-workflow";

type RazorpayPaymentCapturedPayload = {
  event: string;
  payload?: {
    payment?: {
      entity?: {
        id: string;
        order_id: string;
        status: string;
      };
    };
  };
};

export async function POST(request: Request) {
  const signature = request.headers.get("x-razorpay-signature");
  const body = await request.text();

  if (!signature || !verifyRazorpayWebhook(body, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(body) as RazorpayPaymentCapturedPayload;

  if (event.event !== "payment.captured") {
    return NextResponse.json({ received: true });
  }

  const paymentEntity = event.payload?.payment?.entity;

  if (!paymentEntity?.order_id) {
    return NextResponse.json({ error: "Missing payment entity" }, { status: 400 });
  }

  const payment = await prisma.payment.update({
    where: { razorpayOrderId: paymentEntity.order_id },
    data: {
      razorpayPaymentId: paymentEntity.id,
      status: PaymentStatus.CAPTURED
    },
    include: {
      booking: {
        include: {
          lawyer: { include: { user: true } },
          client: { include: { user: true } },
          zoomMeeting: true
        }
      },
      legalLineRequest: true
    }
  });

  if (payment.booking) {
    const booking = payment.booking;

    await prisma.consultationBooking.update({
      where: { id: booking.id },
      data: { status: BookingStatus.CONFIRMED }
    });

    if (!booking.zoomMeeting) {
      const meeting = await createZoomMeeting({
        topic: `Lawnovice consultation: ${booking.client.user.name ?? "Client"} with ${booking.lawyer.user.name ?? "Lawyer"}`,
        startsAt: booking.scheduledFor,
        durationMinutes: booking.durationMinutes
      });

      await prisma.zoomMeeting.create({
        data: {
          bookingId: booking.id,
          providerId: String(meeting.id),
          topic: meeting.topic,
          joinUrl: meeting.join_url,
          startUrl: meeting.start_url,
          password: meeting.password,
          startsAt: booking.scheduledFor
        }
      });
    }
  }

  if (payment.legalLineRequest) {
    await prisma.legalLineRequest.update({
      where: { id: payment.legalLineRequest.id },
      data: { status: LegalLineStatus.MATCHING }
    });

    await startNextLegalLineAttempt(payment.legalLineRequest.id);
  }

  return NextResponse.json({ received: true });
}
