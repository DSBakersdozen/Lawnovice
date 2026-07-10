import Link from "next/link";
import { Calendar, PhoneCall, Search, ShieldCheck, Star } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { featuredLawyers, formatInr, specialties } from "@/lib/mock-data";

export default function HomePage() {
  return (
    <main>
      <section className="border-b border-ink/10 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="grid gap-6">
            <div className="flex flex-wrap gap-2">
              <Badge>India-first legal marketplace</Badge>
              <Badge>Zoom consultations</Badge>
              <Badge>Exotel Legal Line</Badge>
            </div>
            <div className="grid gap-3">
              <h1 className="max-w-3xl text-4xl font-bold leading-tight text-ink md:text-6xl">
                Find a lawyer, pay upfront, and speak with confidence.
              </h1>
              <p className="max-w-2xl text-lg leading-7 text-ink/70">
                Lawnnovice connects clients with verified advocates for scheduled Zoom calls and urgent paid phone help.
              </p>
            </div>
            <div className="grid gap-3 rounded-md border border-ink/10 bg-[#f7f8f4] p-3 md:grid-cols-[1fr_auto]">
              <div className="flex items-center gap-2 rounded-md border border-ink/10 bg-white px-3">
                <Search className="h-5 w-5 text-ink/45" />
                <input
                  className="min-h-11 flex-1 bg-transparent text-sm outline-none"
                  placeholder="Search by specialty, city, language, or issue"
                />
              </div>
              <Button asChild>
                <Link href="#lawyers">Search Lawyers</Link>
              </Button>
            </div>
          </div>
          <div className="grid gap-3 rounded-md border border-coral/25 bg-coral/10 p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-md bg-coral text-white">
                <PhoneCall className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-xl font-bold">Urgent Legal Line</h2>
                <p className="text-sm text-ink/70">For police, cyber fraud, employment, family, or property situations.</p>
              </div>
            </div>
            <p className="text-sm leading-6 text-ink/75">
              Pay the urgent consultation fee and Lawnnovice will try available lawyers by category, retrying until someone connects or the case goes to admin review.
            </p>
            <Button asChild className="bg-coral hover:bg-coral/90">
              <Link href="/legal-line">Start Legal Line</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8">
        <div className="grid gap-3 md:grid-cols-3">
          {[
            ["Verified profiles", ShieldCheck, "Admin-approved lawyers with credentials and enrolment details."],
            ["Upfront payment", Calendar, "Razorpay orders track bookings, call fees, refunds, and manual payouts."],
            ["Reliable call flow", PhoneCall, "Exotel callbacks update urgent calls and trigger retries."]
          ].map(([title, Icon, body]) => (
            <div key={String(title)} className="rounded-md border border-ink/10 bg-white p-4">
              <Icon className="mb-3 h-5 w-5 text-ochre" />
              <h3 className="font-semibold">{title as string}</h3>
              <p className="mt-1 text-sm leading-6 text-ink/65">{body as string}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="lawyers" className="mx-auto grid max-w-7xl gap-5 px-4 pb-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">Available lawyers</h2>
            <p className="text-sm text-ink/65">Filter-ready marketplace cards for the prototype.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {specialties.slice(0, 5).map((specialty) => (
              <Badge key={specialty}>{specialty}</Badge>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {featuredLawyers.map((lawyer) => (
            <article key={lawyer.id} className="grid gap-4 rounded-md border border-ink/10 bg-white p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">{lawyer.name}</h3>
                    <p className="text-sm text-ink/65">
                      {lawyer.city}, {lawyer.state} · {lawyer.experienceYears} yrs
                    </p>
                  </div>
                  <span className="flex items-center gap-1 text-sm font-semibold">
                    <Star className="h-4 w-4 fill-ochre text-ochre" />
                    {lawyer.rating}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {lawyer.specialties.map((specialty) => (
                    <Badge key={specialty}>{specialty}</Badge>
                  ))}
                </div>
              </div>
              <div className="grid gap-2 text-sm text-ink/70">
                <p>Languages: {lawyer.languages.join(", ")}</p>
                <p>Next slot: {lawyer.nextAvailable}</p>
                <p>Video consultation: {formatInr(lawyer.consultationFeePaise)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild>
                  <Link href={`/lawyers/${lawyer.id}`}>View Profile</Link>
                </Button>
                {lawyer.isLegalLineAvailable ? (
                  <Button asChild className="bg-coral hover:bg-coral/90">
                    <Link href="/legal-line">Call Now</Link>
                  </Button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
