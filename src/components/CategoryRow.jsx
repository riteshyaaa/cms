"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function CategoryRow({ category }) {
  const router = useRouter();
  const [title, setTitle] = useState(category.title);
  const [slug, setSlug] = useState(category.slug);
  const [busy, setBusy] = useState(false);

  const dirty = title !== category.title || slug !== category.slug;

  const save = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/v1/categories/${category.slug}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title, slug }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || "Could not update category");
        return;
      }
      toast.success("Category updated");
      router.refresh();
    } catch {
      toast.error("Could not update category");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (category.postCount > 0) {
      toast.error(`This category has ${category.postCount} post(s). Reassign them first.`);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/v1/categories/${category.slug}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || "Could not delete category");
        return;
      }
      toast.success("Category deleted");
      router.refresh();
    } catch {
      toast.error("Could not delete category");
    } finally {
      setBusy(false);
    }
  };

  return (
    <tr className="border-t border-gray-800">
      <td className="px-4 py-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="bg-transparent outline-none w-full py-1 text-gray-100 focus:bg-zinc-800 rounded px-1"
          aria-label="Category title"
        />
      </td>
      <td className="px-4 py-2">
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="bg-transparent outline-none w-full py-1 text-gray-400 focus:bg-zinc-800 rounded px-1"
          aria-label="Category slug"
        />
      </td>
      <td className="px-4 py-3 text-gray-400">{category.postCount}</td>
      <td className="px-4 py-3">
        <div className="flex gap-3">
          <button
            onClick={save}
            disabled={!dirty || busy}
            className="text-green-400 hover:text-green-300 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Save
          </button>
          <button
            onClick={remove}
            disabled={busy}
            className="text-red-400 hover:text-red-300 disabled:opacity-40 cursor-pointer"
          >
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}
