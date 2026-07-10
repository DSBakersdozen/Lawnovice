# Lawnnovice

India-first legal services marketplace prototype for scheduled Zoom consultations and urgent Exotel-powered Legal Line calls.

## Stack

- Next.js App Router
- TypeScript
- Prisma and Postgres
- Auth.js credentials auth
- OpenAI API intake summaries
- Razorpay payments
- Zoom meeting creation
- Exotel call bridging
- Vercel deployment connected through GitHub

## Local Setup

```bash
pnpm install
cp .env.example .env
pnpm run db:migrate
pnpm run db:seed
pnpm run dev
```

Seed users:

- `admin@lawnovice.test` / `password123`
- `aisha@lawnovice.test` / `password123`

## Vercel + GitHub

1. Create a GitHub repository and push this code.
2. Import the GitHub repository into Vercel.
3. Add a managed Postgres database, such as Neon, Supabase, Vercel Postgres, or another Postgres provider.
4. Copy the variables from `.env.example` into Vercel Project Settings.
5. Set `APP_BASE_URL` to the Vercel production domain or custom domain.
6. Configure Razorpay and Exotel webhooks:
   - `/api/webhooks/razorpay`
   - `/api/webhooks/exotel`

OpenAI setup:

- Add `OPENAI_API_KEY` only in `.env` locally and in Vercel Project Settings for production.
- Do not expose the key with a `NEXT_PUBLIC_` prefix.
- `OPENAI_MODEL` defaults to `gpt-5.6-mini` and is used by the server-side Legal Line intake assistant.

The app uses standard Next.js and Prisma commands so it can later move to another Postgres-backed host.
