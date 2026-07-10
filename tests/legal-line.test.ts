import { describe, expect, it } from "vitest";
import { mapExotelStatus, selectLegalLineCandidates, shouldRetryLegalLineAttempt } from "@/lib/legal-line";

const specialtyId = "criminal-defense";

describe("Legal Line matching", () => {
  it("selects approved available lawyers by specialty, rating, and experience", () => {
    const candidates = selectLegalLineCandidates(
      [
        {
          id: "lawyer-low-rating",
          status: "APPROVED",
          isLegalLineAvailable: true,
          legalLineFeePaise: 300000,
          phone: "+911111111111",
          averageRating: 4.2,
          experienceYears: 20,
          specialties: [{ specialtyId }]
        },
        {
          id: "lawyer-high-rating",
          status: "APPROVED",
          isLegalLineAvailable: true,
          legalLineFeePaise: 300000,
          phone: "+912222222222",
          averageRating: 4.9,
          experienceYears: 8,
          specialties: [{ specialtyId }]
        },
        {
          id: "pending-lawyer",
          status: "PENDING",
          isLegalLineAvailable: true,
          legalLineFeePaise: 300000,
          phone: "+913333333333",
          averageRating: 5,
          experienceYears: 30,
          specialties: [{ specialtyId }]
        }
      ],
      specialtyId
    );

    expect(candidates.map((candidate) => candidate.id)).toEqual(["lawyer-high-rating", "lawyer-low-rating"]);
  });

  it("excludes already attempted lawyers", () => {
    const candidates = selectLegalLineCandidates(
      [
        {
          id: "first-lawyer",
          status: "APPROVED",
          isLegalLineAvailable: true,
          legalLineFeePaise: 300000,
          phone: "+914444444444",
          averageRating: 5,
          experienceYears: 10,
          specialties: [{ specialtyId }]
        },
        {
          id: "second-lawyer",
          status: "APPROVED",
          isLegalLineAvailable: true,
          legalLineFeePaise: 300000,
          phone: "+915555555555",
          averageRating: 4,
          experienceYears: 10,
          specialties: [{ specialtyId }]
        }
      ],
      specialtyId,
      ["first-lawyer"]
    );

    expect(candidates).toHaveLength(1);
    expect(candidates[0].id).toBe("second-lawyer");
  });
});

describe("Exotel status mapping", () => {
  it("maps retryable statuses", () => {
    expect(mapExotelStatus("busy")).toBe("BUSY");
    expect(mapExotelStatus("no-answer")).toBe("NO_ANSWER");
    expect(mapExotelStatus("failed")).toBe("FAILED");
    expect(shouldRetryLegalLineAttempt("BUSY")).toBe(true);
  });

  it("maps connected and completed statuses", () => {
    expect(mapExotelStatus("answered")).toBe("IN_PROGRESS");
    expect(mapExotelStatus("completed")).toBe("COMPLETED");
    expect(shouldRetryLegalLineAttempt("COMPLETED")).toBe(false);
  });
});
