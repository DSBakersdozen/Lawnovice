import { LegalLineStatus } from "@prisma/client";
import { connectLegalLineCall } from "@/lib/exotel";
import { selectLegalLineCandidates } from "@/lib/legal-line";
import { prisma } from "@/lib/prisma";

const MAX_ATTEMPTS = 5;

export async function startNextLegalLineAttempt(legalLineRequestId: string) {
  const request = await prisma.legalLineRequest.findUnique({
    where: { id: legalLineRequestId },
    include: { attempts: true }
  });

  if (!request) {
    throw new Error("Legal Line request not found");
  }

  const attemptedLawyerIds = request.attempts.map((attempt) => attempt.lawyerId);

  if (attemptedLawyerIds.length >= MAX_ATTEMPTS) {
    await prisma.legalLineRequest.update({
      where: { id: legalLineRequestId },
      data: { status: LegalLineStatus.REFUND_REVIEW }
    });

    return null;
  }

  const lawyers = await prisma.lawyerProfile.findMany({
    where: {
      status: "APPROVED",
      isLegalLineAvailable: true,
      specialties: {
        some: { specialtyId: request.specialtyId }
      }
    },
    include: {
      specialties: {
        select: { specialtyId: true }
      }
    }
  });

  const [candidate] = selectLegalLineCandidates(lawyers, request.specialtyId, attemptedLawyerIds);

  if (!candidate) {
    await prisma.legalLineRequest.update({
      where: { id: legalLineRequestId },
      data: { status: LegalLineStatus.REFUND_REVIEW }
    });

    return null;
  }

  const attempt = await prisma.legalLineAttempt.create({
    data: {
      legalLineRequestId,
      lawyerId: candidate.id,
      sequence: attemptedLawyerIds.length + 1,
      status: "INITIATED",
      exotelCall: {
        create: {
          fromNumber: request.phone,
          toNumber: candidate.phone,
          status: "initiated"
        }
      }
    }
  });

  await prisma.legalLineRequest.update({
    where: { id: legalLineRequestId },
    data: { status: LegalLineStatus.CALLING }
  });

  const call = await connectLegalLineCall({
    attemptId: attempt.id,
    clientPhone: request.phone,
    lawyerPhone: candidate.phone
  });

  await prisma.exotelCall.update({
    where: { attemptId: attempt.id },
    data: {
      callSid: call.Call?.Sid,
      rawStatus: call.Call?.Status,
      status: call.Call?.Status ?? "initiated"
    }
  });

  return attempt;
}
