import { test, expect } from "@playwright/test";
import { BLOG_POSTS } from "@/data/blog";
import { DOWNLOAD_ITEMS } from "@/data/resources";
import { SERVICE_DETAILS } from "@/data/services";
import { TEST_ACCOUNTS } from "../../scripts/portal-test-fixtures.mjs";
import { waitForMagicLink } from "./helpers/inbucket";

const PUBLIC_ROUTES = [
  { path: "/", cta: "Get Started" },
  { path: "/about", text: "About" },
  { path: "/about/director", text: "Director" },
  { path: "/about/why-us", text: "Why" },
  { path: "/about/testimonials", text: "Testimonials" },
  { path: "/blog", text: "Blog" },
  { path: `/blog/${BLOG_POSTS[0].slug}`, text: BLOG_POSTS[0].title },
  { path: "/services", text: "Services" },
  { path: `/services/${SERVICE_DETAILS[0].slug}`, text: SERVICE_DETAILS[0].title },
  { path: "/resources", text: "Resources" },
  { path: "/resources/downloads", text: "Downloads" },
  { path: "/contact", text: "Contact" },
] as const;

test.describe("public smoke and assets", () => {
  test("renders the changed public routes", async ({ page }) => {
    for (const route of PUBLIC_ROUTES) {
      const response = await page.goto(route.path, { waitUntil: "networkidle" });
      expect(response?.ok(), `${route.path} should render successfully`).toBeTruthy();
      if ("cta" in route) {
        await expect(page.getByRole("link", { name: route.cta, exact: true })).toBeVisible();
      } else {
        await expect(page.locator("main").getByText(route.text).first()).toBeVisible();
      }
    }
  });

  test("desktop navigation exposes nested route groups", async ({ page, isMobile }) => {
    test.skip(isMobile, "Desktop navigation assertions only run on desktop.");

    await page.goto("/", { waitUntil: "networkidle" });
    const nav = page.locator("nav");
    await nav.locator(".desktop-nav").getByRole("link", { name: "Services", exact: true }).hover();
    await expect(nav.getByRole("link", { name: SERVICE_DETAILS[0].title, exact: true })).toBeVisible();
    await nav.locator(".desktop-nav").getByRole("link", { name: "Resources", exact: true }).hover();
    await expect(nav.getByRole("link", { name: "Compliance Dates", exact: true })).toBeVisible();
  });

  test("mobile navigation opens portfolio and resources links", async ({ page, isMobile }) => {
    test.skip(!isMobile, "Mobile navigation assertions only run on mobile.");

    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator(".mobile-hamburger").click();
    await expect(page.getByRole("link", { name: "Projects Handled" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Downloads" })).toBeVisible();
  });

  test("robots and sitemap expose the expected SEO metadata", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBeTruthy();
    const robotsText = await robots.text();
    expect(robotsText).toContain("Disallow: /portal\n");
    expect(robotsText).toContain("Disallow: /auth\n");
    expect(robotsText).toContain("Disallow: /api/");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    const sitemapText = await sitemap.text();
    expect(sitemapText).toContain("/services/");
    expect(sitemapText).toContain("/resources/compliance-dates");
    // Private routes are noindex + disallowed, so they must not be advertised.
    expect(sitemapText).not.toContain("/portal");
  });

  test("download assets resolve and remain OOXML docx files", async ({ request }) => {
    for (const item of DOWNLOAD_ITEMS) {
      expect(item.filename.endsWith(".docx")).toBeTruthy();
      const response = await request.get(`/downloads/${item.filename}`);
      expect(response.ok(), `${item.filename} should download`).toBeTruthy();
      expect(response.headers()["content-type"]).toContain("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      const body = await response.body();
      expect(body.subarray(0, 2).toString("utf8")).toBe("PK");
    }
  });

  test("accreditation images return PNG content", async ({ request }) => {
    for (const filename of ["acra.png", "cpa-australia.png", "icmai.png", "iras.png", "isca.png", "sctp.png"]) {
      const response = await request.get(`/images/accreditations/${filename}`);
      expect(response.ok(), `${filename} should load`).toBeTruthy();
      expect(response.headers()["content-type"]).toContain("image/png");
    }
  });

  test("portal login sends a magic-link email with an auth callback target", async ({ page, isMobile }) => {
    test.skip(isMobile, "The magic-link smoke only needs one browser project.");

    const clientEmail = TEST_ACCOUNTS.find((account) => account.email === "accounts@straitslabs.test")!.email;

    await page.goto("/portal/login", { waitUntil: "networkidle" });
    await page.getByLabel("Email").fill(clientEmail);
    await page.getByRole("button", { name: "Send Magic Link" }).click();
    await expect(page.getByText("Check your email")).toBeVisible();

    const message = await waitForMagicLink(clientEmail);
    // GoTrue's default subject wording varies across Supabase releases.
    expect(message.subject).toMatch(/magic link|sign-in link/i);
    expect(message.url).toContain("/auth/v1/verify");
    expect(decodeURIComponent(message.url)).toContain("/auth/callback");
  });
});
