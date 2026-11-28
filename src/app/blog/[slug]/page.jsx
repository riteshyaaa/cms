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
      {/* Background decorative elements for depth */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-10 w-72 h-72 bg-purple-500/5 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 right-1/4 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl animate-pulse delay-2000" />
      </div>

      {/* Main Container */}
      <div className="relative z-10 w-full md:w-[85%] flex flex-col items-center gap-8  ">
        {/* Thumbnail with elevation */}
        {post.thumbnail && (
          <div className="relative group w-full max-w-4xl">
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-black/50">
              <Image
                src={post.thumbnail}
                alt="Blog Image"
                width={1200}
                height={600}
                className="rounded-xl w-full max-w-4xl object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </div>
          </div>
        )}

        {/* Title with elevation */}
        <div className="relative w-full max-w-3xl">
          <div className="absolute -inset-2 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl blur-xl opacity-50" />
          <h1 className="relative text-3xl md:text-4xl lg:text-5xl font-bold text-center max-w-3xl text-white drop-shadow-lg">
            {post.title}
          </h1>
        </div>

        {/* Meta Section with elevation cards */}
        <div className="meta-of-blog w-full max-w-3xl flex flex-col space-y-4">
          {/* Date Card */}
          <div className="group relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-300" />
            <div className="relative flex items-center justify-center gap-2 text-gray-300 p-4 bg-gray-900/50 backdrop-blur-sm rounded-xl border border-gray-700/50 shadow-lg shadow-black/30 transition-all duration-300 hover:shadow-xl hover:shadow-black/50 hover:border-gray-600/50">
              <Calendar className="size-4 text-blue-400" />
              <p className="text-gray-200">Created on: {DateFormat(post.createdAt)}</p>
            </div>
          </div>

          {/* Category Card */}
          <div className="group relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 rounded-lg blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-300" />
            <div className="relative flex items-start text-gray-300 p-4 bg-gray-900/50 backdrop-blur-sm rounded-xl border border-gray-700/50 shadow-lg shadow-black/30 transition-all duration-300 hover:shadow-xl hover:shadow-black/50 hover:border-emerald-500/50">
              <p className="text-sm text-gray-400 min-w-[90px]">Category</p>
              <p className="bg-emerald-500/10 text-emerald-300 rounded-md px-3 py-1 text-sm border border-emerald-500/20">
                {post.catSlug}
              </p>
            </div>
          </div>

          {/* Tags */}
          {post.keywords && (
            <div className="group relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-lg blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-300" />
              <div className="relative flex items-start text-gray-300 p-4 bg-gray-900/50 backdrop-blur-sm rounded-xl border border-gray-700/50 shadow-lg shadow-black/30 transition-all duration-300 hover:shadow-xl hover:shadow-black/50 hover:border-amber-500/50">
                <p className="text-sm text-gray-400 min-w-[90px]">Tags</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {post.keywords
                    .split(",")
                    .slice(0, 5)
                    .map((tag) => (
                      <span
                        key={tag}
                        className="group relative px-3 py-1 text-xs bg-gray-800/50 text-gray-300 rounded-full border border-gray-600/50 transition-all duration-200 hover:bg-blue-500/20 hover:text-blue-300 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/20"
                      >
                        {tag.trim()}
                      </span>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Blog Content with elevation */}
        <div className="relative w-full max-w-3xl">
          <div className="absolute -inset-4 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-2xl blur-3xl opacity-30" />
          <div className="relative bg-gray-950/60 backdrop-blur-xl rounded-2xl p-8 md:p-12 border border-gray-800/50 shadow-2xl shadow-black/50 ring-1 ring-inset ring-white/5">
            <div
              className="blogContent prose prose-invert prose-lg max-w-none focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:rounded-xl transition-all duration-300"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(post.content || ""),
              }}
            ></div>
          </div>
        </div>

        {/* Bottom decorative glow */}
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-32 bg-gradient-to-t from-gray-950 via-gray-900/50 to-transparent pointer-events-none -z-10" />
      </div>
    </section>
  );
}