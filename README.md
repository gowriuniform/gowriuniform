# Gowri Uniforms (Next.js)

Multi-page website for **Gowri Uniforms & Workwear** — school uniforms (Grades 3–12), bags, books, calculators, nursing scrubs and doctor coats for India.

## Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS 4**
- React 19

## Routes

| Path | Page |
|------|------|
| `/` | Home + popular products |
| `/shop` | Catalog with category, grade, region filters |
| `/shop/[slug]` | Product detail + sizes |
| `/medical` | Scrubs & doctor coats |
| `/schools` | School finder + kits + winter tips |
| `/size-guide` | Indian numeric size charts |
| `/cart` | Cart placeholder (checkout next) |

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Data

- `src/lib/products.ts` — full catalog (region tags, CBSE flags)
- `src/lib/schools.ts` — school finder entries
- `src/lib/size.ts` — Indian chest-based size chart + recommend helper

## Next steps

1. Cart context + localStorage or server session  
2. Auth (parents + school admin)  
3. School CSV student import  
4. Razorpay checkout  
5. Deploy on Vercel  

## License

Private — Gowri Uniforms
