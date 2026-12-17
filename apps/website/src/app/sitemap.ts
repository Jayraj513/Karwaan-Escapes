import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site";
import { DEMO_TRIPS } from "@/data/trips";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/trips",
    "/enquiry",
    "/about",
    "/gallery",
    "/contact",
    "/faqs",
    "/policies",
  ].map((route) => ({
    url: `${siteConfig.url}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const tripRoutes = DEMO_TRIPS.map((trip) => ({
    url: `${siteConfig.url}/trips/${trip.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...tripRoutes];
}
