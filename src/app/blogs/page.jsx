"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useBlogs } from "@/hooks/useBlogs";

export default function Blogs({ searchParams }) {
  const searchParamsResolved = React.use(searchParams);
  const { page } = searchParamsResolved || {};
  const initialPage = Number.parseInt(page ?? "1", 10);
  const [currentPage, setCurrentPage] = useState(
    Number.isFinite(Number.parseInt(page ?? "1", 10)) && Number.parseInt(page ?? "1", 10) >= 1
      ? Number.parseInt(page ?? "1", 10)
      : 1
  );

  const { posts, loading, error, refetch } = useBlogs([]);

  const POSTS_PER_PAGE = 9;
  const totalPosts = posts.length;
  const totalPages = Math.max(1, Math.ceil(posts.length / 9));

  const startIndex = (currentPage - 1) * 9;
  const endIndex = startIndex + 9;
  const paginatedPosts = posts.slice(startIndex, startIndex + 9);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    const url = new URL(window.location.href);
    url.searchParams.set("page", newPage.toString());
    window.history.pushState({}, "", url);
  };

  if (loading) {
    return (
      <section className="p-8 flex flex-col items-center justify-center gap-2 min-h-[50vh] text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-gray-600 border-t-transparent" />
        <p className="text-gray-400 mt-2">Loading posts...</p>
      </section>
    );
  }

  if (posts.length === 0) {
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
        {posts.slice((currentPage - 1) * 9, currentPage * 9).map((blog) => {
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

      {posts.length > 9 && (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-center gap-4 text-sm text-gray-300"
        >
          {currentPage > 1 && (
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              className="px-4 py-2 rounded border border-gray-700 hover:bg-gray-800 transition-colors"
            >
              Previous
            </button>
          )}
          <span>
            Page {currentPage} of {Math.max(1, Math.ceil(posts.length / 9))}
          </span>
          {currentPage < Math.max(1, Math.ceil(posts.length / 9)) ? (
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              className="px-4 py-2 rounded border border-gray-700 hover:bg-gray-800 transition-colors"
            >
              Next
            </button>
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
    <a
      href={`/blog/${url}`}
      className="bg-gray-600/20 rounded-lg border flex flex-col p-1 gap-1 hover:scale-[1.03] transition-all delay-100 duration-300"
    >
      {image && (
        <Image
          className="w-full rounded-md"
          src={image}
          width={300}
          height={170}
          alt={title}
        />
      )}
      <h2 className="text-xl font-bold text-gray-200">{title}</h2>
      <p className="text-sm text-gray-400">{excerpt}</p>
      <span className="bg-zinc-600/70 py-2 px-3 rounded w-fit text-xs">Read More</span>
    </a>
  );
}