"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { PhoneCall } from "lucide-react";
import { Button, Field, inputClass } from "@/components/ui";
import { specialties } from "@/lib/mock-data";

type LegalLineFormValues = {
  specialtyId: string;
  phone: string;
  issueSummary: string;
};

type IntakeDraft = {
  summary: string;
  urgency: string;
  suggestedSpecialty: string;
  questionsForLawyer: string[];
  safetyNote: string;
};

export function LegalLineForm() {
  const [status, setStatus] = useState<string | null>(null);
  const [draft, setDraft] = useState<IntakeDraft | null>(null);
  const { register, handleSubmit, formState, getValues } = useForm<LegalLineFormValues>({
    defaultValues: {
      specialtyId: "criminal-defense"
    }
  });

  async function generateDraft() {
    const values = getValues();

    if (!values.issueSummary || values.issueSummary.length < 20) {
      setStatus("Add at least 20 characters about the situation before generating an intake draft.");
      return;
    }

    setStatus("Generating OpenAI intake draft...");
    const response = await fetch("/api/openai/legal-intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        issueSummary: values.issueSummary,
        specialtyName: values.specialtyId
      })
    });

    if (!response.ok) {
      setStatus("OpenAI intake draft could not be generated. You can still continue to payment.");
      return;
    }

    setDraft((await response.json()) as IntakeDraft);
    setStatus("Intake draft generated for the lawyer.");
  }

  async function onSubmit(values: LegalLineFormValues) {
    setStatus("Creating Razorpay order for urgent Legal Line...");
    const response = await fetch("/api/legal-line", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...values,
        amountPaise: 399900
      })
    });

    if (!response.ok) {
      setStatus("Sign in first, then try again. In production this opens Razorpay checkout.");
      return;
    }

    const data = (await response.json()) as { razorpayOrderId: string };
    setStatus(`Order ${data.razorpayOrderId} created. Razorpay checkout handoff is ready for integration.`);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 rounded-md border border-ink/10 bg-white p-5">
      <Field label="Issue category">
        <select {...register("specialtyId")} className={inputClass}>
          {specialties.map((specialty) => (
            <option key={specialty} value={specialty.toLowerCase().replace(/[^a-z0-9]+/g, "-")}>
              {specialty}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Phone number">
        <input {...register("phone", { required: true })} className={inputClass} placeholder="+91..." />
      </Field>
      <Field label="What happened?">
        <textarea
          {...register("issueSummary", { required: true, minLength: 20 })}
          className={`${inputClass} min-h-32`}
          placeholder="Briefly explain the situation, location, and urgency."
        />
      </Field>
      <Button type="button" onClick={generateDraft} className="bg-sage hover:bg-sage/90">
        Generate OpenAI intake draft
      </Button>
      {draft ? (
        <div className="grid gap-2 rounded-md border border-ink/10 bg-[#f7f8f4] p-4 text-sm text-ink/75">
          <p className="font-semibold text-ink">OpenAI intake draft</p>
          <p>{draft.summary}</p>
          <p>
            Urgency: <span className="font-semibold">{draft.urgency}</span> · Suggested: {draft.suggestedSpecialty}
          </p>
          <ul className="list-inside list-disc">
            {draft.questionsForLawyer.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
          <p className="text-xs">{draft.safetyNote}</p>
        </div>
      ) : null}
      <Button disabled={formState.isSubmitting} className="bg-coral hover:bg-coral/90">
        <PhoneCall className="mr-2 h-4 w-4" />
        Pay INR 3,999 and connect
      </Button>
      {status ? <p className="text-sm text-ink/65">{status}</p> : null}
    </form>
  );
}
