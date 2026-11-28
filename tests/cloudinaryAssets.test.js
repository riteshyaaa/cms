import { describe, expect, it } from "vitest";
import { cloudinaryPublicIdFromUrl } from "../src/lib/cloudinaryAssets";

describe("cloudinaryPublicIdFromUrl", () => {
  it("extracts public_id with version segment", () => {
    expect(
      cloudinaryPublicIdFromUrl(
        "https://res.cloudinary.com/demo/image/upload/v1234567890/cms-images/abc123.png",
      ),
    ).toBe("cms-images/abc123");
  });

  it("extracts nested folders", () => {
    expect(
      cloudinaryPublicIdFromUrl(
        "https://res.cloudinary.com/demo/image/upload/v1/cms-images/nested/deep-image.jpg",
      ),
    ).toBe("cms-images/nested/deep-image");
  });

  it("returns null for non-cloudinary hosts", () => {
    expect(cloudinaryPublicIdFromUrl("https://example.com/image/upload/x.png")).toBeNull();
    expect(cloudinaryPublicIdFromUrl("https://lh3.googleusercontent.com/photo.jpg")).toBeNull();
  });

  it("returns null for malformed URLs", () => {
    expect(cloudinaryPublicIdFromUrl("not a url")).toBeNull();
    expect(cloudinaryPublicIdFromUrl("")).toBeNull();
  });

  it("returns null when the upload segment is missing", () => {
    expect(cloudinaryPublicIdFromUrl("https://res.cloudinary.com/demo/v123/foo.png")).toBeNull();
  });
});
