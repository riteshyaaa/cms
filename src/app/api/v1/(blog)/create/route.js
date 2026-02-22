import { getAuthsession } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(request) {
  const session = await getAuthsession();
  const body = await request.json();
  const {
    title,
    slug,
    ogimage,
    excerpt,
    content,
    category,
    keywords,
    metaDescription,
    status,
  } = body;
  if (!title || !content || !slug || !category || !session.user.id) {
    return NextResponse.json({ message: "Missing fields" }, { status: 400 });
  }

  const statusOfPost = status || "draft";
  try {
    let categoryCheck = await prisma.category.findUnique({
      where: {
        slug: category,
      },
    });
    if (!categoryCheck) {
      categoryCheck = await prisma.category.create({
        data: {
          title: category[0].toUpperCase() + category.slice(1),
          slug: category,
        },
      });
    }

    const post = await prisma.post.create({
      data: {
        title,
        slug,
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

    return NextResponse.json(
      { message: "Post created successfully", post },
      { status: 201 },
    );
  } catch (error) {
    console.log(error, "error from route");
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
