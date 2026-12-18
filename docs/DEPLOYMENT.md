# Production Deployment Guide — Precision Spares and Tools

## 1. Prerequisites
- Node.js 18.18+ or 20 LTS
- PostgreSQL 15+ (Supabase PostgreSQL, Neon, RDS, or self-hosted)
- Media storage account: Cloudinary or Supabase Storage (recommended for production)
- Optional: OpenAI or Gemini API key for server-side AI product image generation
- Optional: SMTP credentials for enquiry & RFQ email notifications

## 2. Environment Variables
Copy `.env.example` to `.env` (or configure secrets in Vercel / Docker / Render):
- `DATABASE_URL` & `DIRECT_URL`: PostgreSQL connection strings
- `AUTH_SECRET`: Generate with `openssl rand -hex 32`
- `STORAGE_PROVIDER`: `"cloudinary"` or `"supabase"` (with corresponding keys)
- `AI_IMAGE_PROVIDER` & `AI_IMAGE_API_KEY`: Optional (`openai` or `gemini`)
- `SMTP_*` & `ADMIN_NOTIFICATION_EMAIL`: Optional transactional alerts

## 3. Database Migration & Initial Seed
```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm run db:seed
```
`db:seed` initializes only the 7 organizational product categories and baseline `website_settings` row. No fake testimonials or hardcoded credentials are created.

## 4. Secure First Administrator Provisioning
Run once from a secure server shell:
```bash
npm run admin:provision
```
Provide a strong unique password (minimum 12 characters with upper, lower, number, and symbol). Remove `INITIAL_ADMIN_PASSWORD` from environment variables immediately after provisioning.

## 5. Build, Verify & Start
```bash
npm run typecheck
npm test
npm run build
npm start
```
