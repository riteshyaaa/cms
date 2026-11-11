"use client";
import { toast } from "sonner";
import Editor from "@/components/Editor";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DraftPage() {
  const { status: sessionStatus } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (sessionStatus === "unauthenticated") {
      router.replace("/sign-in");
    }
  }, [sessionStatus, router]);

  if (sessionStatus !== "authenticated") {
    return null;
  }
  const handleSave = async ({
    title,
    slug,
    ogimage,
    excerpt,
    content,
    category,
    keywords,
    metaDescription,
    status,
  }) => {
    // console.log(title, slug, excerpt, content, category, keywords, metaDescription, status);

    const res = await fetch(`/api/v1/create`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        title,
        slug,
        ogimage,
        excerpt,
        content,
        category,
        keywords,
        metaDescription,
        status,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      toast.error(err.message || "Post saving failed");
      throw new Error("Post saving failed");
    }
    toast.success("Blog post saved successfully!");
  };

  return (
    <>
      <div className="p-8">
        <Editor onSave={handleSave} />
      </div>
    </>
  );
}
