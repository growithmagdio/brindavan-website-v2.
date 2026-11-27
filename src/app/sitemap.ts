import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/data/blog";
import { SERVICE_DETAILS } from "@/data/services";
import { getPublicSiteUrl } from "@/lib/env";

const STATIC_ROUTES = [
  "/",
  "/about",
  "/about/director",
  "/about/why-us",
  "/about/testimonials",
  "/blog",
  "/contact",
  "/services",
  "/resources",
  "/resources/compliance-dates",
  "/resources/downloads",
  "/resources/faq",
  "/resources/industries-served",
  "/resources/projects-handled",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getPublicSiteUrl();
  const serviceRoutes = SERVICE_DETAILS.map((service) => `/services/${service.slug}`);

  const blogRoutes = BLOG_POSTS.map((post) => `/blog/${post.slug}`);

  return [...STATIC_ROUTES, ...serviceRoutes, ...blogRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route.startsWith("/services") ? 0.8 : 0.6,
  }));
}
