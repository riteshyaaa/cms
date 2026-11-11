import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  const { slug } = await params;
  try {
    const post = await prisma.post.findUnique({
      where: {
        slug: slug,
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

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    //   console.log("Fetched post:", post);
    return NextResponse.json(post, { status: 200 });
  } catch (error) {
    logger.error("Error while fetching post", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
