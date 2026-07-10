import { Badge } from "@/components/ui";

export default function SignInPage() {
  return (
    <main className="mx-auto grid max-w-xl gap-5 px-4 py-10">
      <Badge>Prototype auth</Badge>
      <h1 className="text-3xl font-bold">Sign in</h1>
      <div className="rounded-md border border-ink/10 bg-white p-5 text-sm leading-6 text-ink/70">
        <p>Auth.js credentials are wired at `/api/auth/[...nextauth]`.</p>
        <p className="mt-3">Seed credentials after running `pnpm run db:seed`:</p>
        <ul className="mt-2 list-inside list-disc">
          <li>admin@lawnovice.test / password123</li>
          <li>aisha@lawnovice.test / password123</li>
        </ul>
      </div>
    </main>
  );
}
