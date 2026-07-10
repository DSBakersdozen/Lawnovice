import { Badge, Button } from "@/components/ui";
import { featuredLawyers, formatInr } from "@/lib/mock-data";

export default function AdminPage() {
  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold">Admin operations</h1>
        <p className="mt-2 text-ink/70">
          Manage approval queues, marketplace health, bookings, Legal Line failures, and manual payouts.
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-4">
        {[
          ["Pending lawyers", "7"],
          ["Confirmed bookings", "42"],
          ["Legal Line failures", "3"],
          ["Manual payouts", formatInr(1840000)]
        ].map(([label, value]) => (
          <div key={label} className="rounded-md border border-ink/10 bg-white p-4">
            <p className="text-sm text-ink/60">{label}</p>
            <p className="mt-1 text-2xl font-bold">{value}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-md border border-ink/10 bg-white p-5">
          <h2 className="mb-4 text-xl font-bold">Lawyer approval queue</h2>
          <div className="grid gap-3">
            {featuredLawyers.map((lawyer) => (
              <div key={lawyer.id} className="grid gap-3 rounded-md border border-ink/10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{lawyer.name}</p>
                    <p className="text-sm text-ink/65">
                      {lawyer.city} · {lawyer.specialties.join(", ")}
                    </p>
                  </div>
                  <Badge>Credential review</Badge>
                </div>
                <div className="flex gap-2">
                  <Button className="bg-sage hover:bg-sage/90">Approve</Button>
                  <Button className="bg-coral hover:bg-coral/90">Reject</Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-md border border-ink/10 bg-white p-5">
          <h2 className="mb-4 text-xl font-bold">Manual payout desk</h2>
          <div className="grid gap-3">
            {[
              ["Consultation", "Adv. Aisha Menon", "INR 2,000 net", "Pending"],
              ["Legal Line", "Adv. Rohan Sen", "INR 2,399 net", "Held"],
              ["Consultation", "Adv. Meera Iyer", "INR 2,560 net", "Paid"]
            ].map(([type, lawyer, amount, status]) => (
              <div key={`${type}-${lawyer}`} className="grid gap-2 rounded-md border border-ink/10 p-4 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <p className="font-semibold">{lawyer}</p>
                  <p className="text-sm text-ink/65">{type} · {amount}</p>
                </div>
                <Badge>{status}</Badge>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
