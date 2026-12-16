# Gowri Uniforms (Next.js + Supabase)

Multi-page website for **Gowri Uniforms & Workwear** — school uniforms (Grades 3–12), bags, books, calculators, nursing scrubs and doctor coats for India.

## Stack

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS 4
- **Supabase** (Postgres, Auth, Storage) — project `rftxywguttzmqszlejth`

## Routes

| Path | Page |
|------|------|
| `/` | Home + popular products |
| `/shop` | Catalog with filters |
| `/shop/[slug]` | Product detail |
| `/medical` | Scrubs & coats |
| `/schools` | School finder |
| `/size-guide` | Indian size charts |
| `/cart` | Cart placeholder |

## Setup

```bash
npm install
npm install @supabase/supabase-js @supabase/ssr
cp .env.example .env.local
```

Fill `.env.local` from Supabase → **Project Settings → API Keys** (or **Connect**):

- `NEXT_PUBLIC_SUPABASE_URL` = `https://rftxywguttzmqszlejth.supabase.co`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon / publishable key
- `SUPABASE_SERVICE_ROLE_KEY` = service_role (server only)

Run the schema once:

1. Open [Supabase SQL Editor](https://supabase.com/dashboard/project/rftxywguttzmqszlejth/sql)
2. Paste `supabase/schema.sql` → Run

```bash
npm run dev
```

## Next steps

1. Auth (parent + school admin)
2. School CSV → `students` table
3. Cart + Razorpay
4. Deploy on Vercel (add the same env vars)

## License

Private — Gowri Uniforms
