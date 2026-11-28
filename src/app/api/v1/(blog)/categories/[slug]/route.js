import { auth } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import sameOrigin from "@/utils/sameOrigin";
import rateLimit, { clientKey } from "@/utils/rateLimit";
import isAdmin from "@/utils/isAdmin";
import { z } from "zod";
import { NextResponse } from "next/server";

const updateSchema = z.object({
  title: z.string().trim().min(1).max(100).optional(),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers and dashes")
    .optional(),
});

// PUT — rename a category's title/slug (cascades Post.catSlug)
export async function PUT(request, { params }) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ message: "Invalid origin" }, { status: 403 });
  }
  const limit = await rateLimit(clientKey(request, "categories"), 30, 60_000);
  if (!limit.success) {
    return NextResponse.json({ message: "Too many requests" }, { status: 429 });
  }

  const session = await auth();
  if (!isAdmin(session)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { slug } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 },
    );
  }

  const { title, slug: nextSlug } = parsed.data;
  if (!title && !nextSlug) {
    return NextResponse.json({ message: "Nothing to update" }, { status: 400 });
  }

  try {
    const current = await prisma.category.findUnique({ where: { slug } });
    if (!current) {
      return NextResponse.json({ message: "Category not found" }, { status: 404 });
    }

    if (nextSlug && nextSlug !== slug) {
      const taken = await prisma.category.findUnique({
        where: { slug: nextSlug },
        select: { id: true },
      });
      if (taken) {
        return NextResponse.json(
          { message: "That slug is already used by another category" },
          { status: 409 },
        );
      }
    }

    // Cascade the new slug onto posts first, then update the category itself
    if (nextSlug && nextSlug !== slug) {
      await prisma.post.updateMany({
        where: { catSlug: slug },
        data: { catSlug: nextSlug },
      });
    }

    const updated = await prisma.category.update({
      where: { slug },
      data: {
        title: title ?? current.title,
        slug: nextSlug ?? slug,
      },
    });

    return NextResponse.json({ message: "Category updated", category: updated });
  } catch (error) {
    logger.error("Failed to update category", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE — refuses when posts still reference the category
export async function DELETE(request, { params }) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ message: "Invalid origin" }, { status: 403 });
  }
  const limit = await rateLimit(clientKey(request, "categories"), 30, 60_000);
  if (!limit.success) {
    return NextResponse.json({ message: "Too many requests" }, { status: 429 });
  }

  const session = await auth();
  if (!isAdmin(session)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { slug } = await params;

  try {
    const inUse = await prisma.post.count({ where: { catSlug: slug } });
    if (inUse > 0) {
      return NextResponse.json(
        {
          message: `Category has ${inUse} post${inUse === 1 ? "" : "s"}. Reassign or delete them first.`,
        },
        { status: 409 },
      );
    }
    await prisma.category.delete({ where: { slug } });
    return NextResponse.json({ message: "Category deleted" });
  } catch (error) {
    if (error?.code === "P2025") {
      return NextResponse.json({ message: "Category not found" }, { status: 404 });
    }
    logger.error("Failed to delete category", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
