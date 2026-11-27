import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";

// Run against `npm run start`. No Supabase fixtures, browser, or credentials needed.
const baseUrl = new URL(process.env.SEO_BASE_URL || "http://127.0.0.1:3200");
const fixture = JSON.parse(await fs.readFile(new URL("./fixtures/wordpress-urls.json", import.meta.url), "utf8"));
const redirects = new Set([301, 302, 303, 307, 308]);
let checks = 0;

function decode(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt);/gi, (_, entity) => {
    if (entity.startsWith("#")) {
      return String.fromCodePoint(entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : Number(entity.slice(1)));
    }
    return { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">" }[entity.toLowerCase()];
  });
}

function elements(html, tag) {
  return [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, "gi"))].map(([element]) =>
    Object.fromEntries([...element.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(([, key, double, single]) => [key, decode(double ?? single)])),
  );
}

async function request(route) {
  const url = new URL(route, baseUrl);
  assert.equal(url.origin, baseUrl.origin, `Refusing external request: ${url}`);
  return fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20_000) });
}

async function resolve(route) {
  let url = new URL(route, baseUrl);
  const seen = new Set();
  for (let hop = 0; hop <= 4; hop++) {
    assert(!seen.has(url.href), `Redirect loop for ${route}: ${url}`);
    seen.add(url.href);
    const response = await request(url);
    if (!redirects.has(response.status)) {
      assert.equal(response.status, 200, `${route} ended at ${url.pathname}: HTTP ${response.status}`);
      return { response, url, hops: hop };
    }
    const location = response.headers.get("location");
    assert(location, `${route}: redirect has no Location`);
    await response.body?.cancel();
    url = new URL(location, url);
  }
  assert.fail(`Too many redirects for ${route}`);
}

function variants(route) {
  return route === "/" ? ["/"] : [...new Set([route.replace(/\/$/, ""), `${route.replace(/\/$/, "")}/`])];
}

function metaValues(html, attribute, value) {
  return elements(html, "meta").filter((meta) => meta[attribute] === value).map((meta) => meta.content);
}

async function verifyLegacy({ source, destination }, download = false) {
  for (const variant of variants(source)) {
    const { response, url, hops } = await resolve(variant);
    const expected = destination === "/portal" ? "/portal/login" : destination;
    assert.equal(url.pathname, expected, `${variant}: wrong destination`);
    if (destination === "/portal") assert.equal(url.searchParams.get("next"), "/portal");
    if (variant.replace(/\/$/, "") !== destination.replace(/\/$/, "")) {
      assert(hops > 0, `${variant}: expected a redirect`);
      const first = await request(variant);
      assert([301, 308].includes(first.status), `${variant}: migration redirect should be permanent`);
      await first.body?.cancel();
    }
    if (download) {
      const bytes = new Uint8Array(await response.arrayBuffer());
      assert(bytes.length > 100, `${variant}: empty download`);
      assert.equal(String.fromCharCode(...bytes.slice(0, 2)), "PK", `${variant}: expected a DOCX ZIP file`);
    } else {
      await response.body?.cancel();
    }
    checks++;
  }
}

async function verifyMetadata(route, siteUrl, noindex = false) {
  const { response, url } = await resolve(route);
  assert.equal(url.pathname, route, `${route}: public route unexpectedly redirects`);
  const html = await response.text();
  const canonical = elements(html, "link").filter((link) => link.rel === "canonical");
  assert.equal(canonical.length, 1, `${route}: expected exactly one canonical`);
  const expectedUrl = new URL(route, siteUrl).href;
  assert.equal(new URL(canonical[0].href).href, expectedUrl, `${route}: incorrect canonical`);
  assert.deepEqual(metaValues(html, "property", "og:url").map((value) => new URL(value).href), [expectedUrl], `${route}: incorrect OG URL`);
  const title = decode(html.match(/<title>([^<]+)<\/title>/)?.[1] || "");
  assert(title.length > 0, `${route}: missing title`);
  assert.deepEqual(metaValues(html, "property", "og:title"), [title], `${route}: OG title differs from page title`);
  assert(metaValues(html, "property", "og:image").includes(new URL("/images/logo.png", siteUrl).href), `${route}: lost default OG image`);
  const robots = metaValues(html, "name", "robots").join(",");
  assert.equal(/\bnoindex\b/.test(robots), noindex, `${route}: unexpected robots metadata: ${robots}`);
  checks++;
}

async function publicStaticRoutes(directory = "src/app") {
  const result = [];
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory() && !["api", "portal", "auth", "design-system"].includes(entry.name) && !entry.name.startsWith("[")) {
      result.push(...await publicStaticRoutes(filename));
    } else if (entry.isFile() && entry.name === "page.tsx") {
      result.push(`/${path.relative("src/app", directory).split(path.sep).join("/")}`);
    }
  }
  return result;
}

assert.equal(fixture.pages.length, 41, "Expected the 32 WordPress sitemap paths plus 8 /document/ pages and 1 category archive");
assert.equal(fixture.downloads.length, 8, "Expected the captured eight WordPress downloads");
for (const entry of fixture.pages) await verifyLegacy(entry);
for (const entry of fixture.downloads) await verifyLegacy(entry, true);
for (const source of ["/sitemap_index.xml", "/wp-sitemap.xml"]) await verifyLegacy({ source, destination: "/sitemap.xml" });
await verifyLegacy({ source: "/services/audit-coordination", destination: "/services/audit-co-ordination" });

const sitemapResponse = await request("/sitemap.xml");
assert.equal(sitemapResponse.status, 200);
const sitemap = await sitemapResponse.text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, value]) => new URL(decode(value)));
assert(urls.length > 0, "Empty sitemap");
const siteUrl = new URL(process.env.SEO_SITE_URL || urls[0].origin);
assert.equal(new Set(urls.map((url) => url.href)).size, urls.length, "Duplicate sitemap URLs");
const sitemapPaths = new Set(urls.map((url) => url.pathname));
const expectedPaths = new Set([
  ...await publicStaticRoutes(),
  ...fixture.pages.map(({ destination }) => destination).filter((route) => !route.startsWith("/portal")),
]);
assert.deepEqual(sitemapPaths, expectedPaths, "Sitemap must cover every public page and migrated service/article");
for (const url of urls) {
  assert.equal(url.origin, siteUrl.origin, `Sitemap origin mismatch: ${url}`);
  assert(!/\/\//.test(url.pathname), `Double slash in sitemap URL: ${url}`);
  assert(!/^\/(portal|auth|api)(\/|$)/.test(url.pathname), `Private route in sitemap: ${url}`);
  await verifyMetadata(url.pathname, siteUrl);
}
await verifyMetadata("/design-system", siteUrl, true);

for (const route of ["/portal", "/portal/login", "/portal/admin", "/portal/admin/audit", "/portal/admin/clients/00000000-0000-0000-0000-000000000000", "/auth/callback"]) {
  const direct = await request(route);
  assert(/\bnoindex\b/.test(direct.headers.get("x-robots-tag") || ""), `${route}: missing noindex response header`);
  await direct.body?.cancel();
  const { response } = await resolve(route);
  const html = await response.text();
  assert(metaValues(html, "name", "robots").some((value) => /\bnoindex\b/.test(value)), `${route}: missing noindex HTML`);
  assert.equal(elements(html, "link").filter((link) => link.rel === "canonical").length, 0, `${route}: inherited public canonical`);
  checks++;
}
const robotsResponse = await request("/robots.txt");
assert.equal(robotsResponse.status, 200);
const robots = await robotsResponse.text();
assert(robots.includes(`Sitemap: ${new URL("/sitemap.xml", siteUrl).href}`), "Incorrect robots sitemap URL");
console.log(`PASS: ${fixture.pages.length} WordPress URLs, ${fixture.downloads.length} DOCX URLs (both slash variants), sitemap aliases, ${urls.length} sitemap pages, canonicals, OG defaults, and private noindex (${checks} checks).`);
