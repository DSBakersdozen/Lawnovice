"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button, Field, inputClass } from "@/components/ui";
import { specialties } from "@/lib/mock-data";

type ApplicationValues = {
  headline: string;
  bio: string;
  city: string;
  state: string;
  phone: string;
  languages: string;
  barCouncilId: string;
  enrolmentNumber: string;
  experienceYears: number;
  consultationFeeRupees: number;
  legalLineFeeRupees: number;
  specialtyIds: string[];
};

export function LawyerApplicationForm() {
  const [status, setStatus] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<ApplicationValues>();

  async function onSubmit(values: ApplicationValues) {
    setStatus("Submitting application for admin review...");
    const response = await fetch("/api/lawyers/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...values,
        languages: values.languages.split(",").map((language) => language.trim()).filter(Boolean),
        consultationFeePaise: Number(values.consultationFeeRupees) * 100,
        legalLineFeePaise: Number(values.legalLineFeeRupees) * 100
      })
    });

    if (!response.ok) {
      setStatus("Sign in first, then submit again. Applications remain unpublished until admin approval.");
      return;
    }

    setStatus("Application submitted. Admin approval is required before the profile appears publicly.");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 rounded-md border border-ink/10 bg-white p-5">
      <Field label="Headline">
        <input {...register("headline", { required: true })} className={inputClass} />
      </Field>
      <Field label="Bio">
        <textarea {...register("bio", { required: true, minLength: 80 })} className={`${inputClass} min-h-32`} />
      </Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="City">
          <input {...register("city", { required: true })} className={inputClass} />
        </Field>
        <Field label="State">
          <input {...register("state", { required: true })} className={inputClass} />
        </Field>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Phone">
          <input {...register("phone", { required: true })} className={inputClass} placeholder="+91..." />
        </Field>
        <Field label="Languages">
          <input {...register("languages", { required: true })} className={inputClass} placeholder="English, Hindi" />
        </Field>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Bar Council ID">
          <input {...register("barCouncilId", { required: true })} className={inputClass} />
        </Field>
        <Field label="Enrolment number">
          <input {...register("enrolmentNumber", { required: true })} className={inputClass} />
        </Field>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Experience years">
          <input type="number" {...register("experienceYears", { required: true, valueAsNumber: true })} className={inputClass} />
        </Field>
        <Field label="Zoom fee INR">
          <input type="number" {...register("consultationFeeRupees", { required: true, valueAsNumber: true })} className={inputClass} />
        </Field>
        <Field label="Legal Line fee INR">
          <input type="number" {...register("legalLineFeeRupees", { required: true, valueAsNumber: true })} className={inputClass} />
        </Field>
      </div>
      <Field label="Specialties">
        <select multiple {...register("specialtyIds", { required: true })} className={`${inputClass} min-h-32`}>
          {specialties.map((specialty) => (
            <option key={specialty} value={specialty.toLowerCase().replace(/[^a-z0-9]+/g, "-")}>
              {specialty}
            </option>
          ))}
        </select>
      </Field>
      <Button disabled={formState.isSubmitting}>Submit for approval</Button>
      {status ? <p className="text-sm text-ink/65">{status}</p> : null}
    </form>
  );
}
