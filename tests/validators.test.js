import { describe, expect, it } from "vitest";
import { postCreateSchema, postUpdateSchema, parseBody } from "../src/lib/validators";

const validPost = {
  title: "My post",
  slug: "my-post",
  content: "<p>Hello</p>",
  category: "tech",
};

describe("postCreateSchema", () => {
  it("accepts a valid payload", () => {
    const result = postCreateSchema.safeParse(validPost);
    expect(result.success).toBe(true);
    expect(result.data.status).toBeUndefined(); // defaults applied in route, not schema
  });

  it("normalizes slug casing", () => {
    const result = postCreateSchema.safeParse({ ...validPost, slug: "My-Post" });
    expect(result.success).toBe(true);
    expect(result.data.slug).toBe("my-post");
  });

  it("accepts lowercase status and normalizes it", () => {
    const result = postCreateSchema.safeParse({ ...validPost, status: "draft" });
    expect(result.success).toBe(true);
    expect(result.data.status).toBe("DRAFT");
  });

  it("rejects invalid status", () => {
    expect(postCreateSchema.safeParse({ ...validPost, status: "bogus" }).success).toBe(false);
  });

  it("rejects invalid slug characters", () => {
    expect(postCreateSchema.safeParse({ ...validPost, slug: "bad slug!" }).success).toBe(false);
  });

  it("requires title and content", () => {
    const { title, ...noTitle } = validPost;
    expect(postCreateSchema.safeParse(noTitle).success).toBe(false);
    const { content, ...noContent } = validPost;
    expect(postCreateSchema.safeParse(noContent).success).toBe(false);
  });

  it("rejects over-long titles", () => {
    expect(postCreateSchema.safeParse({ ...validPost, title: "x".repeat(201) }).success).toBe(
      false,
    );
  });

  it("accepts empty-string ogimage and real URLs", () => {
    expect(postCreateSchema.safeParse({ ...validPost, ogimage: "" }).success).toBe(true);
    expect(
      postCreateSchema.safeParse({ ...validPost, ogimage: "https://example.com/x.png" }).success,
    ).toBe(true);
    expect(postCreateSchema.safeParse({ ...validPost, ogimage: "not-a-url" }).success).toBe(false);
  });
});

describe("postUpdateSchema", () => {
  it("allows partial payloads", () => {
    expect(postUpdateSchema.safeParse({}).success).toBe(true);
    expect(postUpdateSchema.safeParse({ title: "Only title" }).success).toBe(true);
  });

  it("rejects invalid status", () => {
    expect(postUpdateSchema.safeParse({ status: "bogus" }).success).toBe(false);
  });
});

describe("parseBody", () => {
  it("returns data on success", () => {
    const { data, response } = parseBody(postCreateSchema, validPost);
    expect(data).toBeTruthy();
    expect(response).toBeUndefined();
  });

  it("returns a 400-shaped response on failure", () => {
    const { data, response } = parseBody(postCreateSchema, { title: "" });
    expect(data).toBeUndefined();
    expect(response.message).toBeTruthy();
  });
});
