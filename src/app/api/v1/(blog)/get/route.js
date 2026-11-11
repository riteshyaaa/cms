import { logger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const posts = await prisma.post.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        title: true,
        slug: true,
        excerpt: true,
        thumbnail: true,
        catSlug: true,
        keywords: true,
        createdAt: true,
      },
    });
    return NextResponse.json({ posts }, { status: 200 });
  } catch (error) {
    logger.error("Error fetching posts", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
