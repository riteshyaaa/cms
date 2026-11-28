import { auth } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import { POSTS_CACHE_TAG } from "@/lib/posts";
import { parseBody, postCreateSchema } from "@/lib/validators";
import canPublish from "@/utils/canPublish";
import rateLimit, { clientKey } from "@/utils/rateLimit";
import sameOrigin from "@/utils/sameOrigin";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ message: "Invalid origin" }, { status: 403 });
  }
  const limit = await rateLimit(clientKey(request, "create-post"), 10, 60_000);
  if (!limit.success) {
    return NextResponse.json(
      { message: "Too many requests, please slow down" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = parseBody(postCreateSchema, body);
  if (!parsed.data) {
    return NextResponse.json(parsed.response, { status: 400 });
  }
  const { title, slug, ogimage, excerpt, content, category, keywords, metaDescription, status } =
    parsed.data;

  const statusOfPost = status || "DRAFT";
  if (statusOfPost === "DELETED") {
    return NextResponse.json({ message: "Invalid status" }, { status: 400 });
  }
  if (statusOfPost === "PUBLISHED" && !canPublish(session)) {
    return NextResponse.json(
      { message: "Only authors and admins can publish posts" },
      { status: 403 },
    );
  }

  const normalizedSlug = slug;
  const slugTaken = await prisma.post.findUnique({
    where: { slug: normalizedSlug },
    select: { id: true },
  });
  if (slugTaken) {
    return NextResponse.json({ message: "A post with this slug already exists" }, { status: 409 });
  }

  const normalizedCategory = category.toLowerCase();
  try {
    let categoryCheck = await prisma.category.findUnique({
      where: {
        slug: normalizedCategory,
      },
    });
    if (!categoryCheck) {
      categoryCheck = await prisma.category.create({
        data: {
          title: normalizedCategory.charAt(0).toUpperCase() + normalizedCategory.slice(1),
          slug: normalizedCategory,
        },
      });
    }

    const post = await prisma.post.create({
      data: {
        title,
        slug: normalizedSlug,
        content,
        thumbnail: ogimage || null,
        desc: metaDescription || null,
        excerpt: excerpt || null,
        keywords: keywords || null,
        catSlug: categoryCheck.slug,
        status: statusOfPost,
        authorId: session.user.id,
      },
    });

    revalidateTag(POSTS_CACHE_TAG, "max");
    return NextResponse.json({ message: "Post created successfully", post }, { status: 201 });
  } catch (error) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { message: "A post with this slug already exists" },
        { status: 409 },
      );
    }
    logger.error("Failed to create post", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
