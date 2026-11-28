import { auth } from "@/lib/auth";
import isAdmin from "@/utils/isAdmin";
import { prisma } from "@/lib/prisma";
import CategoryRow from "@/components/CategoryRow";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Categories",
};

export default async function CategoriesPage() {
  const session = await auth();
  if (!isAdmin(session)) {
    return (
      <div className="w-full min-h-[50vh] flex flex-col items-center justify-center gap-2 p-8 text-center">
        <h1 className="text-2xl font-bold text-gray-200">Access denied</h1>
        <p className="text-gray-400">You need admin access to view this page.</p>
      </div>
    );
  }

  const categories = await prisma.category.findMany({
    orderBy: { title: "asc" },
    include: {
      _count: {
        select: { posts: true },
      },
    },
  });

  return (
    <section className="p-8 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Categories</h1>
        <Link href="/posts" className="text-sm text-gray-400 hover:text-gray-200 transition-colors">
          View all posts
        </Link>
      </div>

      {categories.length === 0 ? (
        <p className="text-gray-400">
          No categories yet — they are created automatically when you add a post with a category.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-800">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-800/60 text-gray-300">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Posts</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <CategoryRow
                  key={category.id}
                  category={{
                    title: category.title,
                    slug: category.slug,
                    postCount: category._count.posts,
                  }}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
