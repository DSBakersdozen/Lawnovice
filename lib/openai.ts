import { env } from "@/lib/config";

export type LegalIntakeDraft = {
  summary: string;
  urgency: "low" | "medium" | "high";
  suggestedSpecialty: string;
  questionsForLawyer: string[];
  safetyNote: string;
};

const fallbackDraft: LegalIntakeDraft = {
  summary: "OpenAI is not configured yet. The original client text should be forwarded to the lawyer.",
  urgency: "medium",
  suggestedSpecialty: "General Legal",
  questionsForLawyer: [
    "What happened and when?",
    "Where did it happen?",
    "Has any authority, employer, bank, or counterparty contacted the client?"
  ],
  safetyNote: "This is an intake summary only and is not legal advice."
};

function parseDraft(text: string): LegalIntakeDraft {
  try {
    return JSON.parse(text) as LegalIntakeDraft;
  } catch {
    return {
      ...fallbackDraft,
      summary: text || fallbackDraft.summary
    };
  }
}

export async function generateLegalIntakeDraft(input: {
  issueSummary: string;
  specialtyName?: string;
}): Promise<LegalIntakeDraft> {
  if (!env.OPENAI_API_KEY) {
    return fallbackDraft;
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      input: [
        {
          role: "system",
          content:
            "You prepare concise intake summaries for an India-first legal help marketplace. Do not provide legal advice. Return only valid JSON."
        },
        {
          role: "user",
          content: `Issue category: ${input.specialtyName ?? "Unknown"}\nClient description: ${input.issueSummary}`
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "legal_intake_draft",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              summary: { type: "string" },
              urgency: { type: "string", enum: ["low", "medium", "high"] },
              suggestedSpecialty: { type: "string" },
              questionsForLawyer: {
                type: "array",
                items: { type: "string" },
                minItems: 3,
                maxItems: 5
              },
              safetyNote: { type: "string" }
            },
            required: ["summary", "urgency", "suggestedSpecialty", "questionsForLawyer", "safetyNote"]
          }
        }
      }
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI intake request failed with ${response.status}`);
  }

  const data = (await response.json()) as {
    output_text?: string;
    output?: Array<{
      content?: Array<{
        type?: string;
        text?: string;
      }>;
    }>;
  };

  const outputText =
    data.output_text ??
    data.output?.flatMap((item) => item.content ?? []).find((content) => content.type === "output_text")?.text ??
    "";

  return parseDraft(outputText);
}
