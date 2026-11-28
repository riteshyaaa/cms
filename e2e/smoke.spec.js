import { expect, test } from "@playwright/test";

test("landing page renders hero and CTA", async ({ page }) => {
  const response = await page.goto("/");
  expect(response.status()).toBe(200);
  await expect(page.getByRole("heading", { name: /manage your content with ease/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /try it out/i }).first()).toBeVisible();
});

test("sign-in page shows Google and email options", async ({ page }) => {
  const response = await page.goto("/sign-in");
  expect(response.status()).toBe(200);
  await expect(page.getByRole("button", { name: /sign in with google/i })).toBeVisible();
  await expect(page.getByPlaceholder("Email")).toBeVisible();
  await expect(page.getByRole("button", { name: /sign in with email/i })).toBeVisible();

  // Switch to create-account mode
  await page.getByRole("button", { name: /create one/i }).click();
  await expect(page.getByRole("button", { name: /create account/i })).toBeVisible();
});

test("unknown route returns 404", async ({ page }) => {
  const response = await page.goto("/this-route-does-not-exist");
  expect(response.status()).toBe(404);
});

test("robots.txt disallows admin areas and references sitemap", async ({ request }) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain("Disallow: /draft");
  expect(body).toContain("Disallow: /api/");
  expect(body).toContain("Sitemap:");
});

test("sitemap.xml is a valid urlset", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain("<urlset");
  expect(body).toContain("<loc>");
});

test("invalid registration payload returns 400", async ({ request }) => {
  const response = await request.post("/api/register", {
    data: { email: "not-an-email" },
  });
  expect(response.status()).toBe(400);
});

test("upload endpoint rejects unauthenticated requests", async ({ request }) => {
  const response = await request.post("/api/upload", {
    multipart: {
      file: {
        name: "pixel.png",
        mimeType: "image/png",
        buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47]),
      },
    },
  });
  expect(response.status()).toBe(401);
});

test("create endpoint rejects unauthenticated requests", async ({ request }) => {
  const response = await request.post("/api/v1/create", {
    data: { title: "x", slug: "x", content: "y", category: "c" },
  });
  expect(response.status()).toBe(401);
});
