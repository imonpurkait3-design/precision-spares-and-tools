import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateEnquiryNumber, slugify } from "@/lib/utils";
import { contactEnquirySchema, quoteRequestSchema } from "@/lib/validators";
import { getAiImageProviderStatus } from "@/lib/ai-image";

describe("Security, Validation & Core Utilities", () => {
  it("hashes and verifies passwords with scrypt timing-safe comparison", () => {
    const hash = hashPassword("StrongRail#2026!");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(verifyPassword("StrongRail#2026!", hash)).toBe(true);
    expect(verifyPassword("WrongPassword123!", hash)).toBe(false);
  });

  it("enforces sliding-window rate limiting", () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);
  });

  it("generates unique RFQ enquiry numbers and clean slugs", () => {
    const rfq = generateEnquiryNumber();
    expect(rfq).toMatch(/^PST-RFQ-\d{8}-[A-F0-9]{4}$/);
    expect(slugify("Railway Brake Coupling #12")).toBe("railway-brake-coupling-12");
  });

  it("rejects spam honeypot submissions on contact and quote forms", () => {
    const spamContact = contactEnquirySchema.safeParse({
      fullName: "Bot User",
      email: "bot@example.com",
      phone: "9999999999",
      enquiryType: "General",
      message: "Automated spam submission test message",
      website: "http://spam.example"
    });
    expect(spamContact.success).toBe(false);

    const validQuote = quoteRequestSchema.safeParse({
      customerName: "Anil Deshmukh",
      companyName: "Western Rail Works",
      email: "procurement@westernrail.in",
      phone: "+91 9820000000",
      productName: "Copper Busbar Assembly",
      quantityRequired: "100 units",
      technicalSpecifications: "Electrolytic grade copper, 12mm thickness, silver-plated terminals",
      deliveryLocation: "Mumbai, Maharashtra"
    });
    expect(validQuote.success).toBe(true);
  });

  it("reports unconfigured AI image provider gracefully when env vars are absent", () => {
    const orig = process.env.AI_IMAGE_PROVIDER;
    delete process.env.AI_IMAGE_PROVIDER;
    const status = getAiImageProviderStatus();
    expect(status.configured).toBe(false);
    expect(status.message).toContain("Manual image upload");
    if (orig) process.env.AI_IMAGE_PROVIDER = orig;
  });
});
