import { prisma } from "@/lib/prisma";

export const revalidate = 3600;

export default async function sitemap() {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.AUTH_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");

  const staticRoutes = [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/blogs`, changeFrequency: "daily", priority: 0.8 },
  ];

  try {
    const posts = await prisma.post.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 1000,
    });

    const postRoutes = posts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post.createdAt,
      changeFrequency: "monthly",
      priority: 0.6,
    }));

    return [...staticRoutes, ...postRoutes];
  } catch {
    // DB unreachable — return static routes only rather than failing the build
    return staticRoutes;
  }
}
