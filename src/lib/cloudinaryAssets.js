import { logger } from "@/lib/logger";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const cloudinaryPublicIdFromUrl = (url) => {
  try {
    const u = new URL(url);
    if (u.hostname !== "res.cloudinary.com") {
      return null;
    }
    const segments = u.pathname.split("/").filter(Boolean);
    const uploadIndex = segments.indexOf("upload");
    if (uploadIndex === -1) {
      return null;
    }
    let rest = segments.slice(uploadIndex + 1);
    // Skip optional version segment like "v1234567890"
    if (rest[0]?.startsWith("v") && /^\d+$/.test(rest[0].slice(1))) {
      rest = rest.slice(1);
    }
    const last = rest.pop();
    if (!last) {
      return null;
    }
    const base = last.replace(/\.[^.]+$/, "");
    return [...rest, base].join("/");
  } catch {
    return null;
  }
};

// Deletes a Cloudinary image by its delivery URL. No-op for foreign URLs.
// Never throws — asset cleanup must not fail the request.
export const deleteCloudinaryImage = async (url) => {
  const publicId = cloudinaryPublicIdFromUrl(url);
  if (!publicId) {
    return;
  }
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    logger.info("Deleted Cloudinary image", { publicId });
  } catch (error) {
    logger.warn("Failed to delete Cloudinary image", {
      publicId,
      error: error?.message,
    });
  }
};
