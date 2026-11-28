import { auth } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import { deleteCloudinaryImage } from "@/lib/cloudinaryAssets";
import { isLegalTransition } from "@/lib/postStatus";
import { POSTS_CACHE_TAG } from "@/lib/posts";
import { parseBody, postUpdateSchema } from "@/lib/validators";
import canPublish from "@/utils/canPublish";
import isAdmin from "@/utils/isAdmin";
import rateLimit, { clientKey } from "@/utils/rateLimit";
import sameOrigin from "@/utils/sameOrigin";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

const upsertCategory = async (category) => {
  const slug = String(category).toLowerCase().trim();
  let existing = await prisma.category.findUnique({ where: { slug } });
  if (!existing) {
    existing = await prisma.category.create({
      data: {
        title: slug.charAt(0).toUpperCase() + slug.slice(1),
        slug,
      },
    });
  }
  return existing;
};

// PUT route to update post details
export async function PUT(request, { params }) {
  const { slug } = await params;

  if (!sameOrigin(request)) {
    return NextResponse.json({ message: "Invalid origin" }, { status: 403 });
  }
  const limit = await rateLimit(clientKey(request, "update-post"), 30, 60_000);
  if (!limit.success) {
    return NextResponse.json(
      { message: "Too many requests, please slow down" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = parseBody(postUpdateSchema, body);
  if (!parsed.data) {
    return NextResponse.json(parsed.response, { status: 400 });
  }
  const { title, ogimage, excerpt, content, category, keywords, metaDescription, status } =
    parsed.data;

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const post = await prisma.post.findUnique({
      where: {
        slug,
      },
      select: {
        authorId: true,
        status: true,
        thumbnail: true,
      },
    });
    if (!post) {
      return NextResponse.json({ message: "Post not found" }, { status: 404 });
    }
    if (status && !isLegalTransition(post.status, status)) {
      return NextResponse.json(
        {
          message: `Invalid status transition from ${post.status} to ${status}`,
        },
        { status: 400 },
      );
    }

    const admin = isAdmin(session);
    const isOwner = post.authorId === session.user.id;
    if (!admin && !isOwner) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }
    if (status === "PUBLISHED" && !canPublish(session)) {
      return NextResponse.json(
        { message: "Only authors and admins can publish posts" },
        { status: 403 },
      );
    }

    const categoryCheck = category ? await upsertCategory(category) : null;

    const updatedPost = await prisma.post.update({
      where: {
        slug,
      },
      data: {
        title,
        content,
        ...(ogimage !== undefined ? { thumbnail: ogimage || null } : {}),
        desc: metaDescription || null,
        excerpt: excerpt || null,
        keywords: keywords || null,
        catSlug: categoryCheck ? categoryCheck.slug : undefined,
        status,
      },
    });
    if (ogimage !== undefined && post.thumbnail && post.thumbnail !== (ogimage || null)) {
      // Thumbnail changed — clean up the orphaned Cloudinary asset
      await deleteCloudinaryImage(post.thumbnail);
    }
    revalidateTag(POSTS_CACHE_TAG, "max");
    return NextResponse.json({
      message: "Post updated successfully",
      post: updatedPost,
    });
  } catch (error) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { message: "A post with this slug already exists" },
        { status: 409 },
      );
    }
    logger.error("Failed to update post", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

// GET route to fetch post details for editing
export async function GET(request, { params }) {
  const { slug } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const post = await prisma.post.findUnique({
      where: {
        slug,
      },
    });
    if (!post) {
      return NextResponse.json({ message: "Post not found" }, { status: 404 });
    }
    const admin = isAdmin(session);
    const isOwner = post.authorId === session.user.id;
    if (!admin && !isOwner) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ post }, { status: 200 });
  } catch (error) {
    logger.error("Failed to fetch post for editing", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
