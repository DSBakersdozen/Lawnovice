import { NextResponse } from "next/server";
import { z } from "zod";
import { generateLegalIntakeDraft } from "@/lib/openai";

const intakeSchema = z.object({
  issueSummary: z.string().min(20).max(3000),
  specialtyName: z.string().optional()
});

export async function POST(request: Request) {
  const payload = intakeSchema.parse(await request.json());
  const draft = await generateLegalIntakeDraft(payload);

  return NextResponse.json(draft);
}
