import { NextResponse } from "next/server";

export async function GET(request,{ params }) {
   
  const { slug } = await params;
  console.log("Received slug:", slug);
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
  return NextResponse.json(post , { status: 200 });
    
  } catch (error) {
    console.error(" Error while fetching post:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    
  }

}
