"use client";
import { Toaster, toast } from "sonner";
import Editor from "@/components/Editor";

export default function DraftPage() {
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

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/create`,
      {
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
      },
    );
    if (!res.ok) {
      console.log(res, "response from route");
      toast.error("Post saving failed");
      throw new Error("Post saving failed");
    }
    toast.success("Blog post saved successfully!");
  };

  return (
    <>
      <Toaster position="top-right" />
      <div className="p-8">
        <Editor onSave={handleSave} />
      </div>
    </>
  );
}
