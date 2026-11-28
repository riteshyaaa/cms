"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

// Mirrors the server-side state machine in src/lib/postStatus.js
const ACTIONS = {
  DRAFT: [
    { label: "Publish", next: "PUBLISHED", style: "text-green-400 hover:text-green-300" },
    { label: "Archive", next: "ARCHIVED", style: "text-yellow-400 hover:text-yellow-300" },
    { label: "Delete", next: "DELETED", style: "text-red-400 hover:text-red-300" },
  ],
  PUBLISHED: [
    { label: "Unpublish", next: "DRAFT", style: "text-yellow-400 hover:text-yellow-300" },
    { label: "Archive", next: "ARCHIVED", style: "text-gray-400 hover:text-gray-300" },
    { label: "Delete", next: "DELETED", style: "text-red-400 hover:text-red-300" },
  ],
  ARCHIVED: [
    { label: "Publish", next: "PUBLISHED", style: "text-green-400 hover:text-green-300" },
    { label: "Restore as Draft", next: "DRAFT", style: "text-blue-400 hover:text-blue-300" },
    { label: "Delete", next: "DELETED", style: "text-red-400 hover:text-red-300" },
  ],
  DELETED: [
    { label: "Restore as Draft", next: "DRAFT", style: "text-blue-400 hover:text-blue-300" },
  ],
};

export default function PostActions({ slug, status }) {
  const router = useRouter();
  const [busy, setBusy] = useState(null);

  const setStatus = async (next) => {
    setBusy(next);
    try {
      const res = await fetch(`/api/v1/update/${slug}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || "Update failed");
        return;
      }
      toast.success(next === "DELETED" ? "Post deleted" : `Post moved to ${next.toLowerCase()}`);
      router.refresh();
    } catch {
      toast.error("Update failed");
    } finally {
      setBusy(null);
    }
  };

  const actions = ACTIONS[status] ?? [];

  return (
    <div className="flex gap-3">
      {actions.map((action) => (
        <button
          key={action.next}
          onClick={() => setStatus(action.next)}
          disabled={busy !== null}
          className={`disabled:opacity-50 cursor-pointer ${action.style}`}
        >
          {busy === action.next ? "..." : action.label}
        </button>
      ))}
    </div>
  );
}
