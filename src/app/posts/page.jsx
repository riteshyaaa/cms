import { auth } from "@/lib/auth";
import isAdmin from "@/utils/isAdmin";
import PostActions from "@/components/PostActions";
import { prisma } from "@/lib/prisma";
import dateFormat from "@/utils/dateFormat";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "All Posts",
};

export default async function PostsPage() {
  const session = await auth();
  if (!isAdmin(session)) {
    return (
      <div className="w-full min-h-[50vh] flex flex-col items-center justify-center gap-2 p-8 text-center">
        <h1 className="text-2xl font-bold text-gray-200">Access denied</h1>
        <p className="text-gray-400">You need admin access to view this page.</p>
      </div>
    );
  }

  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      author: {
        select: { name: true, email: true },
      },
    },
  });

  return (
    <section className="p-8 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">All Posts</h1>
        <Link
          href="/draft"
          className="bg-gray-800 hover:bg-gray-700 transition-colors px-4 py-2 rounded text-sm font-semibold"
        >
          + New Post
        </Link>
      </div>

      {posts.length === 0 ? (
        <p className="text-gray-400">No posts have been created yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-800">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-800/60 text-gray-300">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className="border-t border-gray-800">
                  <td className="px-4 py-3 font-medium text-gray-100 max-w-xs truncate">
                    {post.title}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        post.status === "PUBLISHED"
                          ? "bg-green-900/50 text-green-300"
                          : post.status === "DRAFT"
                            ? "bg-yellow-900/50 text-yellow-300"
                            : "bg-gray-800 text-gray-400"
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">
                    {post.author?.name || post.author?.email || "Unknown"}
                  </td>
                  <td className="px-4 py-3 text-gray-400">{dateFormat(post.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3">
                      <Link
                        href={`/draft/${post.slug}`}
                        className="text-blue-400 hover:text-blue-300"
                      >
                        Edit
                      </Link>
                      {post.status === "PUBLISHED" && (
                        <Link
                          href={`/blog/${post.slug}`}
                          className="text-green-400 hover:text-green-300"
                        >
                          View
                        </Link>
                      )}
                      <PostActions slug={post.slug} status={post.status} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
