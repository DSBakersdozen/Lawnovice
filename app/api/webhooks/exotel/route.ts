import { NextResponse } from "next/server";
import { LegalLineStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { mapExotelStatus, shouldRetryLegalLineAttempt } from "@/lib/legal-line";
import { startNextLegalLineAttempt } from "@/lib/legal-line-workflow";

type ExotelPayload = {
  CallSid?: string;
  Sid?: string;
  CallStatus?: string;
  Status?: string;
  RecordingUrl?: string;
  Duration?: string;
};

async function parsePayload(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return (await request.json()) as ExotelPayload;
  }

  const form = await request.formData();

  return Object.fromEntries(form.entries()) as ExotelPayload;
}

export async function POST(request: Request) {
  const url = new URL(request.url);
  const attemptId = url.searchParams.get("attemptId");

  if (!attemptId) {
    return NextResponse.json({ error: "Missing attemptId" }, { status: 400 });
  }

  const payload = await parsePayload(request);
  const rawStatus = payload.CallStatus ?? payload.Status ?? "initiated";
  const status = mapExotelStatus(rawStatus);

  const attempt = await prisma.legalLineAttempt.update({
    where: { id: attemptId },
    data: {
      status,
      exotelCall: {
        update: {
          callSid: payload.CallSid ?? payload.Sid,
          rawStatus,
          status: rawStatus,
          recordingUrl: payload.RecordingUrl,
          durationSeconds: payload.Duration ? Number(payload.Duration) : undefined
        }
      }
    },
    include: {
      legalLineRequest: true
    }
  });

  if (status === "COMPLETED") {
    await prisma.legalLineRequest.update({
      where: { id: attempt.legalLineRequestId },
      data: { status: LegalLineStatus.COMPLETED }
    });
  } else if (status === "IN_PROGRESS") {
    await prisma.legalLineRequest.update({
      where: { id: attempt.legalLineRequestId },
      data: { status: LegalLineStatus.CONNECTED }
    });
  } else if (shouldRetryLegalLineAttempt(status)) {
    await startNextLegalLineAttempt(attempt.legalLineRequestId);
  }

  return NextResponse.json({ received: true });
}
