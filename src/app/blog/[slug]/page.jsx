import { getPublishedPost } from "@/lib/posts";
import DateFormat from "@/utils/dateFormat";
import DOMPurify from "isomorphic-dompurify";
import { Calendar } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";
import "@/styles/blog.css";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);

  return {
    title: post?.title || "Blog Post",
    description: post?.desc || "Read our latest blog post.",
    openGraph: {
      type: "article",
      title: post?.title || "Blog Post",
      description: post?.desc || "Read our latest blog post.",
      ...(post?.createdAt ? { publishedTime: post.createdAt } : {}),
      images: post?.thumbnail ? [post.thumbnail] : [],
    },
  };
}

export default async function SingleBlog({ params }) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <section className="w-full flex justify-center px-4 py-10">
      {/* Main Container */}
      <div className="w-full md:w-[85%] flex flex-col items-center gap-8">
        {/* Thumbnail */}
        {post.thumbnail && (
          <Image
            src={post.thumbnail}
            alt="Blog Image"
            width={1200}
            height={600}
            className="rounded-xl border border-gray-600 w-full max-w-4xl object-cover"
          />
        )}

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-bold text-center max-w-3xl">{post.title}</h1>

        {/* Meta Section */}
        <div className="meta-of-blog w-full max-w-3xl flex flex-col space-y-5">
          {/* Date (Centered) */}
          <div className="flex items-center justify-center gap-1 text-gray-400">
            <Calendar className="size-4" />
            <p>Created on: {DateFormat(post.createdAt)}</p>
          </div>

          {/* Category */}
          <div className="flex items-start  text-gray-400">
            <p className="text-sm text-gray-500 min-w-[90px]">Category</p>
            <p className="border border-gray-500 bg-gray-700/30 rounded-md px-4 py-1 text-sm">
              {post.catSlug}
            </p>
          </div>

          {/* Tags */}
          {post.keywords && (
            <div className="flex items-start  text-gray-400">
              <p className="text-sm text-gray-500 min-w-[90px]">Tags</p>
              <div className="flex flex-wrap gap-2">
                {post.keywords
                  .split(",")
                  .slice(0, 3)
                  .map((tag) => (
                    <span
                      key={tag}
                      className=" border px-3 py-1 text-xs bg-gray-800 text-gray-400 rounded-md hover:bg-gray-700 transition"
                    >
                      {tag.trim()}
                    </span>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Blog Content */}
        <div
          className="blogContent"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(post.content || ""),
          }}
        ></div>
      </div>
    </section>
  );
}
