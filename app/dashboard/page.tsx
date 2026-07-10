import Link from "next/link";
import { CalendarCheck, IndianRupee, PhoneCall, Video } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { featuredLawyers, formatInr } from "@/lib/mock-data";

export default function DashboardPage() {
  const firstLawyer = featuredLawyers[0];

  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="mt-2 text-ink/70">Prototype view for clients and lawyers to track consultations, calls, and payments.</p>
        </div>
        <Button asChild>
          <Link href="/">Book another consultation</Link>
        </Button>
      </div>

      <section className="grid gap-4 md:grid-cols-4">
        {[
          ["Upcoming", "2", CalendarCheck],
          ["Zoom ready", "1", Video],
          ["Legal Line", "3", PhoneCall],
          ["Payout pending", formatInr(520000), IndianRupee]
        ].map(([label, value, Icon]) => (
          <div key={String(label)} className="rounded-md border border-ink/10 bg-white p-4">
            <Icon className="mb-3 h-5 w-5 text-ochre" />
            <p className="text-sm text-ink/60">{label as string}</p>
            <p className="mt-1 text-2xl font-bold">{value as string}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-md border border-ink/10 bg-white p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Scheduled consultations</h2>
            <Badge>Zoom generated after payment</Badge>
          </div>
          <div className="grid gap-3">
            {[
              ["Confirmed", firstLawyer.name, "Tomorrow, 7:30 PM", formatInr(firstLawyer.consultationFeePaise)],
              ["Payment pending", "Adv. Rohan Sen", "Friday, 11:00 AM", "INR 1,800"]
            ].map(([status, lawyer, time, fee]) => (
              <div key={`${lawyer}-${time}`} className="grid gap-2 rounded-md border border-ink/10 p-4 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <p className="font-semibold">{lawyer}</p>
                  <p className="text-sm text-ink/65">{time} · {fee}</p>
                </div>
                <Badge>{status}</Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-md border border-ink/10 bg-white p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Legal Line</h2>
            <Badge>Exotel tracked</Badge>
          </div>
          <div className="grid gap-3">
            {[
              ["Connected", "Criminal Defense", "Attempt 2 completed"],
              ["Refund review", "Property", "No lawyer answered"],
              ["Calling", "Cyber Crime", "Attempt 1 ringing"]
            ].map(([status, category, detail]) => (
              <div key={`${category}-${status}`} className="rounded-md border border-ink/10 p-4">
                <p className="font-semibold">{category}</p>
                <p className="text-sm text-ink/65">{detail}</p>
                <Badge className="mt-3">{status}</Badge>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
