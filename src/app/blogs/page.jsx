import { getPublishedPosts } from "@/lib/posts";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

// Bounds check lives in generateMetadata because it resolves BEFORE the
// response stream starts — a notFound() thrown there returns a real HTTP 404
// (one thrown later in the streamed body still renders the 404 page but with 200).
export async function generateMetadata({ searchParams }) {
  const { page } = await searchParams;
  const parsed = Number.parseInt(page ?? "1", 10);
  const currentPage = Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
  const { totalPages } = await getPublishedPosts(currentPage);
  if (currentPage > totalPages) {
    notFound();
  }
  return {
    title: "Blogs",
    description: "Read the latest posts published on GeekCMS.",
  };
}

export default async function Blogs({ searchParams }) {
  const { page } = await searchParams;
  const parsed = Number.parseInt(page ?? "1", 10);
  const currentPage = Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;

  const { posts, total, totalPages } = await getPublishedPosts(currentPage);

  if (currentPage > totalPages) {
    notFound();
  }

  if (total === 0) {
    return (
      <section className="p-8 flex flex-col items-center justify-center gap-2 min-h-[50vh] text-center">
        <h2 className="text-2xl font-bold text-gray-200">No posts yet</h2>
        <p className="text-gray-400 max-w-md">
          Nothing has been published so far. Check back soon, or sign in to start writing.
        </p>
      </section>
    );
  }

  return (
    <section className="p-8 flex flex-col gap-6">
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3">
        {posts.map((blog) => {
          return (
            <BlogCard
              key={blog.slug}
              title={blog.title}
              excerpt={blog.excerpt}
              image={blog.thumbnail}
              url={blog.slug}
            />
          );
        })}
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-center gap-4 text-sm text-gray-300"
        >
          {currentPage > 1 ? (
            <Link
              href={`/blogs?page=${currentPage - 1}`}
              className="px-4 py-2 rounded border border-gray-700 hover:bg-gray-800 transition-colors"
            >
              Previous
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="px-4 py-2 rounded border border-gray-800 text-gray-600 cursor-not-allowed"
            >
              Previous
            </span>
          )}
          <span>
            Page {currentPage} of {totalPages}
          </span>
          {currentPage < totalPages ? (
            <Link
              href={`/blogs?page=${currentPage + 1}`}
              className="px-4 py-2 rounded border border-gray-700 hover:bg-gray-800 transition-colors"
            >
              Next
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="px-4 py-2 rounded border border-gray-800 text-gray-600 cursor-not-allowed"
            >
              Next
            </span>
          )}
        </nav>
      )}
    </section>
  );
}

function BlogCard({ title, excerpt, image, url }) {
  return (
    <Link
      href={`/blog/${url}`}
      className="bg-gray-600/20 rounded-lg border flex flex-col p-1 gap-1 hover:scale-[1.03] transition-all delay-100 duration-300"
    >
      {image && (
        <Image className="w-full rounded-md" src={image} width={300} height={170} alt={title} />
      )}
      <h2 className="text-xl font-bold text-gray-200">{title}</h2>
      <p className="text-sm text-gray-400">{excerpt}</p>
      <span className="bg-zinc-600/70 py-2 px-3 rounded w-fit text-xs">Read More</span>
    </Link>
  );
}
