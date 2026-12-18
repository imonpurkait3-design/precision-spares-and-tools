-- Precision Spares and Tools — Initial PostgreSQL Migration
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE "AdminRole" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'EDITOR');
CREATE TYPE "PublicationStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
CREATE TYPE "EnquiryStatus" AS ENUM ('NEW', 'IN_REVIEW', 'RESPONDED', 'ARCHIVED');
CREATE TYPE "QuoteStatus" AS ENUM ('PENDING', 'REVIEWED', 'QUOTED', 'CLOSED');
CREATE TYPE "MediaType" AS ENUM ('IMAGE', 'VIDEO');

CREATE TABLE "admin_users" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" VARCHAR(120) NOT NULL,
  "email" VARCHAR(255) NOT NULL,
  "password_hash" TEXT NOT NULL,
  "role" "AdminRole" NOT NULL DEFAULT 'ADMIN',
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "last_login_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "admin_users_email_key" UNIQUE ("email")
);

CREATE TABLE "password_reset_tokens" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "admin_id" UUID NOT NULL,
  "token_hash" TEXT NOT NULL,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "used_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "password_reset_tokens_token_hash_key" UNIQUE ("token_hash"),
  CONSTRAINT "password_reset_tokens_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "admin_users"("id") ON DELETE CASCADE
);

CREATE TABLE "product_categories" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" VARCHAR(120) NOT NULL,
  "slug" VARCHAR(140) NOT NULL,
  "description" TEXT,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "product_categories_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "product_categories_name_key" UNIQUE ("name"),
  CONSTRAINT "product_categories_slug_key" UNIQUE ("slug")
);

CREATE TABLE "products" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" VARCHAR(200) NOT NULL,
  "slug" VARCHAR(220) NOT NULL,
  "product_code" VARCHAR(80) NOT NULL,
  "category_id" UUID NOT NULL,
  "short_description" VARCHAR(400) NOT NULL,
  "description" TEXT NOT NULL,
  "specifications" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "material" VARCHAR(200),
  "applications" TEXT,
  "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
  "featured" BOOLEAN NOT NULL DEFAULT false,
  "meta_title" VARCHAR(200),
  "meta_description" VARCHAR(320),
  "published_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "products_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "products_slug_key" UNIQUE ("slug"),
  CONSTRAINT "products_product_code_key" UNIQUE ("product_code"),
  CONSTRAINT "products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "product_categories"("id") ON DELETE RESTRICT
);

CREATE TABLE "media_assets" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "title" VARCHAR(200) NOT NULL,
  "file_name" VARCHAR(255) NOT NULL,
  "url" TEXT NOT NULL,
  "storage_provider" VARCHAR(40) NOT NULL DEFAULT 'local',
  "storage_key" VARCHAR(500) NOT NULL,
  "mime_type" VARCHAR(100) NOT NULL,
  "size_bytes" INTEGER NOT NULL DEFAULT 0,
  "width" INTEGER,
  "height" INTEGER,
  "folder" VARCHAR(100) NOT NULL DEFAULT 'general',
  "category" VARCHAR(120) NOT NULL DEFAULT 'Product Photography',
  "alt_text" VARCHAR(300),
  "is_ai_generated" BOOLEAN NOT NULL DEFAULT false,
  "ai_prompt" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "product_images" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "product_id" UUID NOT NULL,
  "media_asset_id" UUID,
  "url" TEXT NOT NULL,
  "alt_text" VARCHAR(300) NOT NULL DEFAULT '',
  "is_primary" BOOLEAN NOT NULL DEFAULT false,
  "is_illustrative" BOOLEAN NOT NULL DEFAULT false,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "product_images_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "product_images_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE,
  CONSTRAINT "product_images_media_asset_id_fkey" FOREIGN KEY ("media_asset_id") REFERENCES "media_assets"("id") ON DELETE RESTRICT
);

CREATE TABLE "gallery_images" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "title" VARCHAR(200) NOT NULL,
  "caption" TEXT,
  "category" VARCHAR(120) NOT NULL,
  "media_type" "MediaType" NOT NULL DEFAULT 'IMAGE',
  "url" TEXT NOT NULL,
  "thumbnail_url" TEXT,
  "media_asset_id" UUID,
  "alt_text" VARCHAR(300) NOT NULL DEFAULT '',
  "is_illustrative" BOOLEAN NOT NULL DEFAULT false,
  "status" "PublicationStatus" NOT NULL DEFAULT 'PUBLISHED',
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "gallery_images_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "gallery_images_media_asset_id_fkey" FOREIGN KEY ("media_asset_id") REFERENCES "media_assets"("id") ON DELETE SET NULL
);

CREATE TABLE "testimonials" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "client_name" VARCHAR(150) NOT NULL,
  "designation" VARCHAR(150),
  "company_name" VARCHAR(200) NOT NULL,
  "sector" VARCHAR(120),
  "quote" TEXT NOT NULL,
  "category" VARCHAR(120) NOT NULL DEFAULT 'Industrial Client Feedback',
  "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
  "featured" BOOLEAN NOT NULL DEFAULT false,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "testimonials_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "customer_enquiries" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "full_name" VARCHAR(150) NOT NULL,
  "company_name" VARCHAR(200),
  "email" VARCHAR(255) NOT NULL,
  "phone" VARCHAR(40) NOT NULL,
  "enquiry_type" VARCHAR(100) NOT NULL,
  "product_of_interest" VARCHAR(200),
  "message" TEXT NOT NULL,
  "status" "EnquiryStatus" NOT NULL DEFAULT 'NEW',
  "admin_notes" TEXT,
  "ip_address" VARCHAR(64),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "customer_enquiries_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "quote_requests" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "enquiry_number" VARCHAR(40) NOT NULL,
  "customer_name" VARCHAR(150) NOT NULL,
  "company_name" VARCHAR(200) NOT NULL,
  "email" VARCHAR(255) NOT NULL,
  "phone" VARCHAR(40) NOT NULL,
  "product_id" UUID,
  "product_name" VARCHAR(200) NOT NULL,
  "quantity_required" VARCHAR(120) NOT NULL,
  "technical_specifications" TEXT NOT NULL,
  "delivery_location" VARCHAR(255) NOT NULL,
  "additional_requirements" TEXT,
  "drawing_url" TEXT,
  "drawing_file_name" VARCHAR(255),
  "status" "QuoteStatus" NOT NULL DEFAULT 'PENDING',
  "admin_notes" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "quote_requests_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "quote_requests_enquiry_number_key" UNIQUE ("enquiry_number"),
  CONSTRAINT "quote_requests_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE SET NULL
);

CREATE TABLE "admin_activity_logs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "admin_id" UUID,
  "action" VARCHAR(120) NOT NULL,
  "entity_type" VARCHAR(80) NOT NULL,
  "entity_id" VARCHAR(100),
  "details" JSONB,
  "ip_address" VARCHAR(64),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "admin_activity_logs_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "admin_activity_logs_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "admin_users"("id") ON DELETE SET NULL
);

CREATE TABLE "website_settings" (
  "id" VARCHAR(40) NOT NULL DEFAULT 'default',
  "company_name" VARCHAR(200) NOT NULL DEFAULT 'Precision Spares and Tools',
  "tagline" VARCHAR(300) NOT NULL DEFAULT 'PRECISION SPARES AND TOOLS — ENGINEERING RELIABILITY FOR THE FUTURE OF RAILWAYS.',
  "official_address" TEXT,
  "phone_number" VARCHAR(60),
  "business_email" VARCHAR(255),
  "whatsapp_number" VARCHAR(60),
  "business_hours" VARCHAR(200),
  "map_embed_url" TEXT,
  "hero_video_url" TEXT,
  "seo_title" VARCHAR(200) NOT NULL DEFAULT 'Precision Spares and Tools | Railway & Industrial Components Manufacturer India',
  "seo_description" VARCHAR(320) NOT NULL DEFAULT 'Trusted manufacturer of high-grade electrical and mechanical components for Indian Railways, Metro Rail networks, and heavy industrial infrastructure.',
  "confirmed_sectors" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "company_milestones" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "certifications" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "website_settings_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "admin_users_email_idx" ON "admin_users"("email");
CREATE INDEX "product_categories_slug_idx" ON "product_categories"("slug");
CREATE INDEX "product_categories_sort_order_idx" ON "product_categories"("sort_order");
CREATE INDEX "products_category_id_idx" ON "products"("category_id");
CREATE INDEX "products_status_featured_idx" ON "products"("status", "featured");
CREATE INDEX "products_product_code_idx" ON "products"("product_code");
CREATE INDEX "products_slug_idx" ON "products"("slug");
CREATE INDEX "media_assets_folder_idx" ON "media_assets"("folder");
CREATE INDEX "media_assets_category_idx" ON "media_assets"("category");
CREATE INDEX "product_images_product_id_is_primary_idx" ON "product_images"("product_id", "is_primary");
CREATE INDEX "gallery_images_category_status_idx" ON "gallery_images"("category", "status");
CREATE INDEX "testimonials_status_featured_idx" ON "testimonials"("status", "featured");
CREATE INDEX "customer_enquiries_status_created_at_idx" ON "customer_enquiries"("status", "created_at");
CREATE INDEX "quote_requests_status_created_at_idx" ON "quote_requests"("status", "created_at");
CREATE INDEX "admin_activity_logs_admin_id_created_at_idx" ON "admin_activity_logs"("admin_id", "created_at");
