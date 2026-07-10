import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Languages, MapPin, PhoneCall } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { featuredLawyers, formatInr } from "@/lib/mock-data";

export default async function LawyerProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lawyer = featuredLawyers.find((item) => item.id === slug);

  if (!lawyer) {
    notFound();
  }

  return (
    <main className="mx-auto grid max-w-5xl gap-6 px-4 py-8">
      <section className="grid gap-6 rounded-md border border-ink/10 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="grid gap-2">
            <h1 className="text-3xl font-bold">{lawyer.name}</h1>
            <p className="text-ink/70">
              {lawyer.specialties.join(", ")} · {lawyer.experienceYears} years of practice
            </p>
            <div className="flex flex-wrap gap-2">
              {lawyer.specialties.map((specialty) => (
                <Badge key={specialty}>{specialty}</Badge>
              ))}
            </div>
          </div>
          <div className="rounded-md border border-ink/10 bg-[#f7f8f4] p-4 text-sm">
            <p className="font-semibold">Consultation fee</p>
            <p className="mt-1 text-2xl font-bold">{formatInr(lawyer.consultationFeePaise)}</p>
            <p className="text-ink/60">30 minute Zoom call</p>
          </div>
        </div>

        <div className="grid gap-3 text-sm text-ink/70 md:grid-cols-3">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            {lawyer.city}, {lawyer.state}
          </p>
          <p className="flex items-center gap-2">
            <Languages className="h-4 w-4" />
            {lawyer.languages.join(", ")}
          </p>
          <p className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4" />
            {lawyer.nextAvailable}
          </p>
        </div>

        <p className="leading-7 text-ink/75">
          Verified advocate profile prepared for the prototype. Production data will come from approved lawyer applications,
          credential review, ratings, availability slots, and successful consultations.
        </p>

        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/dashboard">Book Zoom Consultation</Link>
          </Button>
          {lawyer.isLegalLineAvailable ? (
            <Button asChild className="bg-coral hover:bg-coral/90">
              <Link href="/legal-line">
                <PhoneCall className="mr-2 h-4 w-4" />
                Legal Line
              </Link>
            </Button>
          ) : null}
        </div>
      </section>
    </main>
  );
}
