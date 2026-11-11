"use client";
import Image from "next/image";
import { useState } from "react";

export default function ImageUpload({ returnImageURl, initialImage = "" }) {
  const [imageURL, setImageURL] = useState(initialImage);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = async (e) => {
    const image = e.target.files[0];
    if (image) {
      setUploading(true);
      setError("");
      try {
        const url = await uploadImage(image);
        setImageURL(url);
        returnImageURl(url);
      } catch (err) {
        setError(err.message);
        console.error("Error uploading image:", err);
      } finally {
        setUploading(false);
      }
    }
  };

  const uploadImage = async (image) => {
    const formData = new FormData();
    formData.append("file", image);

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Upload failed");
    }

    const data = await response.json();
    return data.url;
  };

  return (
    <div className=" mt-2">
      {uploading && <p className="text-gray-400">Uploading...</p>}
      {error && <p className="text-red-400 text-sm">{error}</p>}

      {!uploading && (
        <label className="block cursor-pointer">
          <span className="text-gray-400 border-2 border-gray-500 border-dashed rounded-md p-2 cursor-pointer focus:outline-none ">
            Upload cover image
          </span>
          <input type="file" accept="image/*" onChange={handleFileChange} hidden />
        </label>
      )}
      {imageURL && (
        <div className="mt-4">
          <p className="text-green-400 text-sm mb-4">Cover image set</p>
          <Image
            src={imageURL}
            alt="uploaded image"
            width={400}
            height={200}
            className="w-[30%] h-auto object-cover rounded-md mb-4"
          />
        </div>
      )}
    </div>
  );
}
