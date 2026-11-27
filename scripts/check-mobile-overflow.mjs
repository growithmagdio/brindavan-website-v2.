#!/usr/bin/env node
// Loads every public route at 375px width and reports horizontal overflow
// (document scrollWidth > clientWidth), naming the elements that stick out.
//
// Usage: node scripts/check-mobile-overflow.mjs [baseUrl]
//   baseUrl defaults to $PLAYWRIGHT_BASE_URL or http://127.0.0.1:3000.
// Routes come from <baseUrl>/sitemap.xml, plus extras the sitemap omits (resources, a blog post, design system).
// Exits 1 if any route overflows.
import { chromium } from "@playwright/test";

const baseUrl = (process.argv[2] || process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const EXTRA_ROUTES = [
  "/design-system",
  "/resources",
  "/resources/compliance-dates",
  "/resources/downloads",
  "/resources/faq",
  "/resources/industries-served",
  "/resources/projects-handled",
  "/blog/singapore-the-best-country-to-incorporate-a-new-company",
];
const VIEWPORT = { width: 375, height: 812 };

async function getRoutes() {
  const response = await fetch(`${baseUrl}/sitemap.xml`);
  if (!response.ok) throw new Error(`Unable to fetch sitemap.xml (${response.status})`);
  const xml = await response.text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => {
    const url = new URL(match[1]);
    return url.pathname || "/";
  });
  return [...new Set([...paths, ...EXTRA_ROUTES])];
}

function findOverflowingElements(viewportWidth) {
  const describe = (el) => {
    const id = el.id ? `#${el.id}` : "";
    const classes = typeof el.className === "string" ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 4).join(".") : "";
    const text = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40);
    return `${el.tagName.toLowerCase()}${id}${classes ? `.${classes}` : ""}${text ? ` "${text}"` : ""}`;
  };
  const offenders = [];
  for (const el of document.body.querySelectorAll("*")) {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    if (rect.right <= viewportWidth + 1 && rect.left >= -1) continue;
    // Skip elements clipped by an ancestor with overflow hidden/auto/scroll (they do not widen the page).
    let clipped = false;
    for (let parent = el.parentElement; parent && parent !== document.documentElement; parent = parent.parentElement) {
      const style = getComputedStyle(parent);
      if (/(hidden|auto|scroll|clip)/.test(style.overflowX) && parent.getBoundingClientRect().right <= viewportWidth + 1) {
        clipped = true;
        break;
      }
    }
    if (clipped) continue;
    const position = getComputedStyle(el).position;
    if (position === "fixed") continue;
    offenders.push({ element: describe(el), left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width) });
  }
  // Keep the outermost offenders first (largest overflow), cap the noise.
  return offenders.sort((a, b) => b.right - a.right).slice(0, 8);
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await context.newPage();

const routes = await getRoutes();
let failures = 0;

for (const route of routes) {
  const response = await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" }).catch((error) => ({ error }));
  if (!response || "error" in response || !response.ok()) {
    console.log(`ERROR     ${route}  (${response && "error" in response ? response.error.message : response?.status()})`);
    failures += 1;
    continue;
  }
  // Let scroll-reveal / parallax settle.
  await page.waitForTimeout(400);
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    bodyScrollWidth: document.body.scrollWidth,
  }));
  const overflowing = metrics.scrollWidth > metrics.clientWidth || metrics.bodyScrollWidth > metrics.clientWidth;

  if (!overflowing) {
    console.log(`ok        ${route}  (scrollWidth ${metrics.scrollWidth} <= ${metrics.clientWidth})`);
    continue;
  }

  failures += 1;
  console.log(`OVERFLOW  ${route}  (scrollWidth ${metrics.scrollWidth} > clientWidth ${metrics.clientWidth})`);
  const offenders = await page.evaluate(findOverflowingElements, VIEWPORT.width);
  for (const offender of offenders) {
    console.log(`            - ${offender.element}  [left ${offender.left}, right ${offender.right}, width ${offender.width}]`);
  }
  if (offenders.length === 0) console.log("            - (no single element found; check pseudo-elements or transforms)");
}

await browser.close();
console.log(`\n${routes.length} routes checked at ${VIEWPORT.width}px, ${failures} with problems.`);
process.exit(failures > 0 ? 1 : 0);
