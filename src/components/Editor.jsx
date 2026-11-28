"use client";
import { generateSlug } from "@/lib/slug";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import dynamic from "next/dynamic";
import { toast } from "sonner";
const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
});
import "react-quill-new/dist/quill.snow.css";
import ImageUpload from "./ImageUpload";

const parseTags = (keywords) =>
  (keywords ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

export default function Editor({ onSave, initialPost, onAutosave }) {
  const [content, setContent] = useState(initialPost?.content ?? "");
  const [tags, setTags] = useState(() => parseTags(initialPost?.keywords));
  const [tagInput, setTagInput] = useState("");
  const [slugInput, setSlugInput] = useState(initialPost?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialPost?.slug));
  const [autosaveState, setAutosaveState] = useState("idle"); // idle | saving | saved | error
  const { register, handleSubmit, control, reset } = useForm({
    defaultValues: {
      title: initialPost?.title ?? "",
      excerpt: initialPost?.excerpt ?? "",
      category: initialPost?.catSlug ?? "",
      metaDescription: initialPost?.desc ?? "",
      status: initialPost?.status ?? "DRAFT",
    },
  });
  const [ogimage, setogImage] = useState(initialPost?.thumbnail ?? "");

  const titleValue = useWatch({ control, name: "title" });
  const watched = useWatch({ control });
  const slugValue = slugTouched ? slugInput : generateSlug(titleValue ?? "");

  const addTag = (raw) => {
    const tag = raw.trim().replace(/,+$/, "");
    if (tag && !tags.includes(tag)) {
      setTags((prev) => [...prev, tag]);
    }
    setTagInput("");
  };

  const removeTag = (tag) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleTagKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
    } else if (e.key === "Backspace" && tagInput === "" && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1));
    }
  };

  const handleForm = async (data) => {
    const finalData = {
      ...data,
      slug: slugValue || generateSlug(data.title),
      keywords: tags.join(", "),
      ogimage,
      content,
    };
    try {
      await onSave(finalData);
      // Reset form after successful save
      reset({
        title: "",
        excerpt: "",
        category: "",
        metaDescription: "",
        status: "DRAFT",
      });
      setContent("");
      setTags([]);
      setTagInput("");
      setOgImage("");
      setSlugInput("");
      setSlugTouched(false);
      setTags([]);
      setTagInput("");
      toast.success("Blog post saved successfully! Form cleared for new post.");
    } catch (error) {
      toast.error("Post saving failed");
      throw error;
    }
  };

  const handleAutosave = async () => {
    if (!onAutosave) {
      return;
    }
    const data = watched;
    try {
      setAutosaveState("saving");
      await onAutosave({
        ...data,
        slug: slugValue || generateSlug(data.title ?? ""),
        keywords: tags.join(", "),
        ogimage,
        content,
      });
      setAutosaveState("saved");
    } catch {
      setAutosaveState("error");
    }
  };

  const handleAutosaveRef = useRef(handleAutosave);
  useEffect(() => {
    handleAutosaveRef.current = handleAutosave;
  });

  // Debounced autosave — only when editing an existing post (initialPost set)
  useEffect(() => {
    if (!onAutosave || !initialPost?.slug) {
      return;
    }
    const timeout = setTimeout(() => {
      handleAutosaveRef.current();
    }, 2000);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    watched?.title,
    watched?.excerpt,
    watched?.category,
    watched?.metaDescription,
    watched?.status,
    content,
    ogimage,
    tags,
    slugValue,
  ]);

  return (
    <section>
      <form className="gap-4 flex flex-col " onSubmit={handleSubmit(handleForm)}>
        <input
          className="bg-zinc-600 font-bold text-xl px-4 py-2 rounded-sm w-full outline-none"
          type="text"
          placeholder="Enter your title "
          {...register("title")}
        />
        <div className="flex items-center  text-sm text-gray-400">
          <span></span>
          <input
            className="bg-zinc-800 rounded px-2 py-1 outline-none w-full focus:ring-1 ring-gray-600"
            type="text"
            placeholder="post-url-slug"
            value={slugValue}
            onChange={(e) => {
              setSlugTouched(true);
              setSlugInput(generateSlug(e.target.value));
            }}
            aria-label="Post slug"
          />
        </div>
        <ReactQuill
          value={content}
          onChange={(value) => {
            setContent(value);
          }}
          modules={{
            toolbar: [
              [{ header: "1" }, { header: "2" }, { header: "3" }],

              [{ size: [] }],
              ["bold", "italic", "underline", "strike"],
              [{ list: "ordered" }, { list: "bullet" }],
              ["link", "image", "code-block"],
            ],
          }}
          formats={[
            "header",
            "font",
            "size",
            "bold",
            "italic",
            "underline",
            "strike",
            "list",
            "link",
            "image",
            "code-block",
          ]}
        />
        <input
          className="bg-zinc-600 font-bold text-xl px-4 py-2 rounded-sm w-full outline-none"
          type="text"
          placeholder="Enter Excerpt "
          {...register("excerpt")}
        />
        <input
          className="bg-zinc-600 font-bold text-xl px-4 py-2 rounded-sm w-full outline-none"
          type="text"
          placeholder="Enter Category "
          {...register("category")}
        />

        <h2 className="text-xl font-bold"> SEO Data</h2>
        <ImageUpload returnImageURl={setogImage} initialImage={ogimage} />

        <div>
          <div className="flex flex-wrap gap-2 mb-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 bg-zinc-700 text-gray-200 rounded-full px-3 py-1 text-sm"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="text-gray-400 hover:text-white"
                  aria-label={`Remove tag ${tag}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <input
            className="bg-zinc-600 font-bold text-xl px-4 py-2 rounded-sm w-full outline-none"
            type="text"
            placeholder="Add keywords (press Enter or comma)"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            onBlur={() => tagInput.trim() && addTag(tagInput)}
          />
        </div>

        <input
          className="bg-zinc-600 font-bold text-xl px-4 py-2 rounded-sm w-full outline-none"
          type="text"
          placeholder="Enter Meta Description "
          {...register("metaDescription")}
        />
        <div className="flex gap-2 items-center">
          <select
            {...register("status")}
            className="bg-zinc-600 font-bold text-xl px-4 py-2 rounded-sm  outline-none"
          >
            <option value={"DRAFT"}>Draft</option>
            <option value={"PUBLISHED"}>Publish</option>
          </select>
          <button
            className=" bg-gray-800 py-2 text-lg font-bold rounded w-28 cursor-pointer
         hover:bg-gray-700 transition-colors duration-300"
            type="submit"
          >
            {" "}
            Save draft
          </button>
          {onAutosave && (
            <button
              type="button"
              onClick={handleAutosave}
              className="text-xs text-gray-400 hover:text-gray-200 transition-colors underline underline-offset-2"
            >
              {autosaveState === "saving"
                ? "Saving..."
                : autosaveState === "saved"
                  ? "Saved"
                  : autosaveState === "error"
                    ? "Autosave failed — retry"
                    : "Save now"}
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
