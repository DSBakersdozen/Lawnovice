import type { LawyerProfile, LawyerStatus, LegalLineAttemptStatus } from "@prisma/client";

export type LegalLineCandidate = Pick<
  LawyerProfile,
  "id" | "status" | "isLegalLineAvailable" | "legalLineFeePaise" | "experienceYears" | "phone"
> & {
  averageRating: { toString(): string } | number;
  specialties: Array<{ specialtyId: string }>;
};

export function selectLegalLineCandidates(
  lawyers: LegalLineCandidate[],
  specialtyId: string,
  attemptedLawyerIds: string[] = []
) {
  const attempted = new Set(attemptedLawyerIds);

  return lawyers
    .filter((lawyer) => {
      const status = lawyer.status as LawyerStatus;

      return (
        status === "APPROVED" &&
        lawyer.isLegalLineAvailable &&
        !attempted.has(lawyer.id) &&
        lawyer.specialties.some((specialty) => specialty.specialtyId === specialtyId)
      );
    })
    .sort((a, b) => {
      const ratingDelta = Number(b.averageRating) - Number(a.averageRating);

      if (ratingDelta !== 0) {
        return ratingDelta;
      }

      return b.experienceYears - a.experienceYears;
    });
}

export function shouldRetryLegalLineAttempt(status: LegalLineAttemptStatus | string) {
  return ["BUSY", "NO_ANSWER", "FAILED"].includes(status);
}

export function mapExotelStatus(status: string): LegalLineAttemptStatus {
  const normalized = status.trim().toLowerCase();

  if (["completed", "completed_call"].includes(normalized)) {
    return "COMPLETED";
  }

  if (["in-progress", "in_progress", "answered"].includes(normalized)) {
    return "IN_PROGRESS";
  }

  if (["busy"].includes(normalized)) {
    return "BUSY";
  }

  if (["no-answer", "no_answer", "not_answered"].includes(normalized)) {
    return "NO_ANSWER";
  }

  if (["failed", "canceled", "cancelled"].includes(normalized)) {
    return "FAILED";
  }

  if (["ringing"].includes(normalized)) {
    return "RINGING";
  }

  return "INITIATED";
}
