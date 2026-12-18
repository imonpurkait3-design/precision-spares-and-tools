import { test, expect } from "@playwright/test";

test.describe("Public Website & Security Verification", () => {
  const publicRoutes = [
    { path: "/", text: "ENGINEERED WITH PRECISION" },
    { path: "/about", text: "ENGINEERING RELIABILITY" },
    { path: "/products", text: "PRECISION COMPONENTS" },
    { path: "/manufacturing", text: "BUILT ON PRECISION" },
    { path: "/industries", text: "INDIAN RAILWAYS" },
    { path: "/gallery", text: "INDUSTRIAL & PRODUCT GALLERY" },
    { path: "/testimonials", text: "CLIENT TESTIMONIALS" },
    { path: "/contact", text: "CONTACT PRECISION SPARES AND TOOLS" },
    { path: "/request-quote", text: "REQUEST A QUOTE" },
    { path: "/privacy-policy", text: "PRIVACY POLICY" }
  ];

  for (const route of publicRoutes) {
    test(`loads ${route.path} cleanly`, async ({ page }) => {
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("body")).toContainText(route.text);
    });
  }

  test("blocks unauthorized access to admin dashboard and protected APIs", async ({ page, request }) => {
    await page.goto("/admin/dashboard");
    await expect(page).toHaveURL(/\/admin\/login/);

    const apiRes = await request.get("/api/admin/products");
    expect(apiRes.status()).toBe(401);
  });
});
