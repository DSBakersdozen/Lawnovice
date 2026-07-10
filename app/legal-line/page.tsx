import { Clock, PhoneCall, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui";
import { LegalLineForm } from "@/components/legal-line-form";

export default function LegalLinePage() {
  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="grid content-start gap-5">
        <Badge>Urgent paid legal help</Badge>
        <h1 className="text-4xl font-bold leading-tight">Pay once, then Lawnnovice starts calling available lawyers.</h1>
        <p className="leading-7 text-ink/70">
          The prototype creates a Razorpay order, confirms payment through webhook, then uses Exotel to bridge your phone
          number with an approved lawyer matching the selected issue category.
        </p>
        <div className="grid gap-3">
          {[
            [ShieldAlert, "Designed for urgent situations where fast legal direction matters."],
            [PhoneCall, "Retries eligible lawyers if the first attempt is busy or unanswered."],
            [Clock, "Failed requests move to admin review for follow-up or refund handling."]
          ].map(([Icon, text]) => (
            <div key={String(text)} className="flex gap-3 rounded-md border border-ink/10 bg-white p-4 text-sm text-ink/70">
              <Icon className="h-5 w-5 shrink-0 text-coral" />
              <p>{text as string}</p>
            </div>
          ))}
        </div>
      </section>
      <LegalLineForm />
    </main>
  );
}
