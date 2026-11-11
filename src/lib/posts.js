import { unstable_cache } from "next/cache";
import { prisma } from "./prisma";

export const POSTS_PER_PAGE = 9;
export const POSTS_CACHE_TAG = "posts";

export const getPublishedPosts = unstable_cache(
  async (page) => {
    const skip = (page - 1) * POSTS_PER_PAGE;
    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { createdAt: "desc" },
        skip,
        take: POSTS_PER_PAGE,
        select: {
          title: true,
          slug: true,
          excerpt: true,
          thumbnail: true,
          createdAt: true,
        },
      }),
      prisma.post.count({ where: { status: "PUBLISHED" } }),
    ]);
    const totalPages = Math.max(1, Math.ceil(total / POSTS_PER_PAGE));
    return { posts, total, totalPages, page };
  },
  ["published-posts"],
  { revalidate: 60, tags: [POSTS_CACHE_TAG] },
);

export const getPublishedPost = unstable_cache(
  async (slug) => {
    return prisma.post.findUnique({
      where: {
        slug,
        status: "PUBLISHED",
      },
      include: {
        author: {
          select: {
            name: true,
            image: true,
          },
        },
      },
    });
  },
  ["published-post"],
  { revalidate: 60, tags: [POSTS_CACHE_TAG] },
);
