import type { MetadataRoute } from "next";
import { readRuntimeWorks } from "../lib/runtime-content";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://yito-visual.com";

// 新专题页尚未发布。打开前必须先有可访问的 200 页面，再改为 true，并重新提交 sitemap。
const INCLUDE_AI_TVC_PAGES = false;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const works = await readRuntimeWorks();

  return [
    {
      url: siteUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/works`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...works.map((work) => ({
      url: `${siteUrl}/works/${work.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: work.featured ? 0.85 : 0.7,
    })),
    ...(INCLUDE_AI_TVC_PAGES
      ? [
          {
            url: `${siteUrl}/ai-tvc`,
            lastModified: now,
            changeFrequency: "monthly" as const,
            priority: 0.8,
          },
          {
            url: `${siteUrl}/en/ai-tvc`,
            lastModified: now,
            changeFrequency: "monthly" as const,
            priority: 0.7,
          },
        ]
      : []),
  ];
}
