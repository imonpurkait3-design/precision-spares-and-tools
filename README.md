# Precision Spares and Tools — Corporate Website & Admin CMS

Production-oriented, database-connected industrial manufacturing corporate website and private administrator CMS built with **Next.js 14 (App Router, TypeScript)**, **PostgreSQL / Prisma**, **Tailwind CSS**, **GSAP**, **Framer Motion**, **Three.js (React Three Fiber)**, **Lenis**, and **Swiper.js**.

## Key Features
- **10 Public Corporate Pages + Individual Product Detail Pages**: Home, About Us, Products Catalogue (live search, 7 expandable categories, sorting, pagination), Product Detail (zoom gallery, specifications table, related products), Manufacturing & Capabilities (animated 6-stage workflow), Industries We Serve, Gallery (masonry + lightbox + video), Testimonials (verified-only), Contact Us (validated + honeypot + rate-limited), B2B Request a Quote (unique `PST-RFQ-...` tracking + drawing upload), and Privacy Policy.
- **Private Administrator System (`/admin/login` & `/admin/dashboard`)**: Server-side `scrypt` password hashing, signed HTTP-only JWT cookies, Next.js edge middleware protection, RBAC, rate limiting, and audit logs. No public registration and no hardcoded credentials.
- **Real-Time Database Sync**: All 10 PostgreSQL tables + unified Media Asset library. Publishing, editing, unpublishing, or deleting products and gallery items immediately revalidates public pages.
- **AI Product Image Generator + Image Library**: Server-side OpenAI / Gemini Imagen integration with preview, regenerate, approve, and product assignment—plus graceful unconfigured fallback and full manual upload.

## Quickstart
```bash
cp .env.example .env
# Edit .env with your PostgreSQL DATABASE_URL and a 64-char AUTH_SECRET
npm install
npx prisma migrate deploy
npm run db:seed
npm run admin:provision
npm run dev
```

See `docs/DEPLOYMENT.md` and `docs/BACKUP_AND_RECOVERY.md` for production deployment and database backup procedures.
