"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";

import dynamic from "next/dynamic";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
});

import "react-quill-new/dist/quill.snow.css";

export default function Editor({ onSave}) {
  const [content, setContent] = useState("");
  const { register, handleSubmit } = useForm("");
  const handleForm = (data) => {
    console.log(data);
    onSave({ ...data})

  };

  return (
    <section>
      <form
        className="gap-4 flex flex-col "
        onSubmit={handleSubmit(handleForm)}
      >
        <input
          className="bg-zinc-600 font-bold text-xl px-4 py-2 rounded-sm w-full outline-none"
          type="text"
          placeholder="Enter your title "
          {...register("title")}
        />
        <ReactQuill
          value={content}
          onChange={setContent}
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
        <input
          className="bg-zinc-600 font-bold text-xl px-4 py-2 rounded-sm w-full outline-none"
          type="text"
          placeholder="Enter Keywords "
          {...register("keywords")}
        />
        <input
          className="bg-zinc-600 font-bold text-xl px-4 py-2 rounded-sm w-full outline-none"
          type="text"
          placeholder="Enter Meta Description "
          {...register("metaDescription")}
        />
        <div className="flex gap-2">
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
        </div>
      </form>
    </section>
  );
}
