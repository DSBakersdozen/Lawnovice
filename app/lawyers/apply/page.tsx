import { LawyerApplicationForm } from "@/components/lawyer-application-form";

export default function LawyerApplyPage() {
  return (
    <main className="mx-auto grid max-w-4xl gap-5 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold">Lawyer application</h1>
        <p className="mt-2 text-ink/70">
          Applications are kept private until admin approval. Credential file upload storage is scaffolded through S3-compatible environment variables.
        </p>
      </div>
      <LawyerApplicationForm />
    </main>
  );
}
