"use client";
import { Toaster, toast } from "sonner";
import Editor from "@/components/Editor";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function EditDraftPage() {
  const { slug } = useParams();
  const [post, setPost] = useState();

  useEffect(() => {
    const fetchPost = async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/update/${slug}`,
      );
      if (!res.ok) {
        toast.error("Failed to fetch post details");
        throw new Error("Failed to fetch post details");
      }
      const data = await res.json();
      setPost(data.post);
    };
    fetchPost();
  }, [slug]);

  const handleSave = async ({
    title,
    ogimage,
    excerpt,
    content,
    keywords,
    metaDescription,
    status,
  }) => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/update/${slug}`,
      {
        method: "PUT",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          title,
          ogimage,
          excerpt,
          content,
          keywords,
          metaDescription,
          status,
        }),
      },
    );
    if (!res.ok) {
      console.log(res, "response from route");
      toast.error("Post saving failed");
      throw new Error("Post saving failed");
    }
    toast.success("Blog post saved successfully!");
  };
  if (!post) {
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
