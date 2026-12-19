import type { APIRoute } from "astro";
import { categories, stories, storyPath } from "../data/stories";

const site = "https://www.foodsexalcohol.com";

const escapeXml = (value: string) => value
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&apos;");

export const GET: APIRoute = () => {
  const urls = [
    ...["/journal","/privacy","/report"].map(path=>({path,lastModified:"2026-12-19",priority:"0.8"})),
    { path: "/last-24-hours", lastModified: "2026-12-18", priority: "0.9" },
    { path: "/", lastModified: "2026-12-19", priority: "1.0" },
    ...categories.map((category) => ({
      path: `/${category.toLowerCase()}`,
      lastModified: "2026-08-06",
      priority: "0.8",
    })),
    ...stories
      .filter((story) => story.publicationStatus === "published")
      .map((story) => ({
        path: storyPath(story),
        lastModified: story.publicationDate,
        priority: story.featured ? "0.8" : "0.7",
      })),
  ];

  const body = urls.map(({ path, lastModified, priority }) => [
    "  <url>",
    `    <loc>${escapeXml(new URL(path, site).href)}</loc>`,
    `    <lastmod>${lastModified}</lastmod>`,
    "    <changefreq>weekly</changefreq>",
    `    <priority>${priority}</priority>`,
    "  </url>",
  ].join("\n")).join("\n");

  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    body,
    "</urlset>",
  ].join("\n"), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
