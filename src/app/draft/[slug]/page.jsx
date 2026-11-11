"use client";
import { toast } from "sonner";
import Editor from "@/components/Editor";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function EditDraftPage() {
  const { slug } = useParams();
  const { status: sessionStatus } = useSession();
  const router = useRouter();
  const [post, setPost] = useState();

  useEffect(() => {
    if (sessionStatus === "unauthenticated") {
      router.replace("/sign-in");
    }
  }, [sessionStatus, router]);

  useEffect(() => {
    if (sessionStatus !== "authenticated") return;
    const fetchPost = async () => {
      const res = await fetch(`/api/v1/update/${slug}`);
      if (!res.ok) {
        toast.error("Failed to fetch post details");
        return;
      }
      const data = await res.json();
      setPost(data.post);
    };
    fetchPost();
  }, [slug, sessionStatus]);

  const handleSave = async ({
    title,
    ogimage,
    excerpt,
    content,
    category,
    keywords,
    metaDescription,
    status,
  }) => {
    const res = await fetch(`/api/v1/update/${slug}`, {
      method: "PUT",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        title,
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

  if (sessionStatus !== "authenticated" || !post) {
    return <> </>;
  }

  return (
    <>
      <div className="p-8">
        <Editor onSave={handleSave} initialPost={post} />
      </div>
    </>
  );
}
