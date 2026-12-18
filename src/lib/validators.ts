import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid administrator email."),
  password: z.string().min(8, "Password must be at least 8 characters.")
});

export const contactEnquirySchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(150),
  companyName: z.string().trim().max(200).optional().or(z.literal("")),
  email: z.string().trim().email("Please provide a valid email address."),
  phone: z.string().trim().min(7, "Please provide a valid phone number.").max(40),
  enquiryType: z.string().trim().min(2, "Please select an enquiry type.").max(100),
  productOfInterest: z.string().trim().max(200).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Please describe your requirement (at least 10 characters).").max(5000),
  website: z.string().max(0, "Spam detected.").optional() // honeypot
});

export const quoteRequestSchema = z.object({
  customerName: z.string().trim().min(2, "Customer name is required.").max(150),
  companyName: z.string().trim().min(2, "Company name is required.").max(200),
  email: z.string().trim().email("Valid business email is required."),
  phone: z.string().trim().min(7, "Valid phone number is required.").max(40),
  productId: z.string().uuid().optional().or(z.literal("")),
  productName: z.string().trim().min(2, "Product name or reference is required.").max(200),
  quantityRequired: z.string().trim().min(1, "Quantity required is mandatory.").max(120),
  technicalSpecifications: z.string().trim().min(10, "Please provide technical specifications.").max(5000),
  deliveryLocation: z.string().trim().min(2, "Delivery location is required.").max(255),
  additionalRequirements: z.string().trim().max(3000).optional().or(z.literal("")),
  website: z.string().max(0, "Spam detected.").optional() // honeypot
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(200),
  productCode: z.string().trim().min(2, "Product code is required.").max(80),
  categoryId: z.string().uuid("Valid category is required."),
  shortDescription: z.string().trim().min(10, "Short description is required.").max(400),
  description: z.string().trim().min(10, "Detailed description is required."),
  specifications: z.record(z.string(), z.string()).default({}),
  material: z.string().trim().max(200).optional().or(z.literal("")),
  applications: z.string().trim().optional().or(z.literal("")),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  featured: z.boolean().default(false),
  metaTitle: z.string().trim().max(200).optional().or(z.literal("")),
  metaDescription: z.string().trim().max(320).optional().or(z.literal("")),
  images: z
    .array(
      z.object({
        mediaAssetId: z.string().uuid().nullable().optional(),
        url: z.string().min(1),
        altText: z.string().max(300).default(""),
        isPrimary: z.boolean().default(false),
        isIllustrative: z.boolean().default(false)
      })
    )
    .default([])
});

export const galleryItemSchema = z.object({
  title: z.string().trim().min(2).max(200),
  caption: z.string().trim().max(1000).optional().or(z.literal("")),
  category: z.string().trim().min(2).max(120),
  mediaType: z.enum(["IMAGE", "VIDEO"]).default("IMAGE"),
  url: z.string().min(1),
  thumbnailUrl: z.string().optional().or(z.literal("")),
  mediaAssetId: z.string().uuid().nullable().optional(),
  altText: z.string().max(300).default(""),
  isIllustrative: z.boolean().default(false),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("PUBLISHED"),
  sortOrder: z.number().int().default(0)
});

export const testimonialSchema = z.object({
  clientName: z.string().trim().min(2).max(150),
  designation: z.string().trim().max(150).optional().or(z.literal("")),
  companyName: z.string().trim().min(2).max(200),
  sector: z.string().trim().max(120).optional().or(z.literal("")),
  quote: z.string().trim().min(15).max(2000),
  category: z.string().trim().max(120).default("Industrial Client Feedback"),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  featured: z.boolean().default(false)
});

export const websiteSettingsSchema = z.object({
  companyName: z.string().trim().min(2).max(200).optional(),
  tagline: z.string().trim().max(300).optional(),
  officialAddress: z.string().trim().max(1000).nullable().optional(),
  phoneNumber: z.string().trim().max(60).nullable().optional(),
  businessEmail: z.string().trim().email().nullable().optional().or(z.literal("")),
  whatsappNumber: z.string().trim().max(60).nullable().optional(),
  businessHours: z.string().trim().max(200).nullable().optional(),
  mapEmbedUrl: z.string().trim().max(1500).nullable().optional(),
  heroVideoUrl: z.string().trim().max(1500).nullable().optional(),
  seoTitle: z.string().trim().max(200).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  confirmedSectors: z.array(z.object({ name: z.string(), description: z.string() })).optional(),
  companyMilestones: z.array(z.object({ year: z.string(), title: z.string(), detail: z.string() })).optional(),
  certifications: z.array(z.object({ name: z.string(), issuer: z.string(), reference: z.string().optional() })).optional()
});
