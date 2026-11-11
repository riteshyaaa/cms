import { z } from "zod";

export const POST_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED", "DELETED"];

const statusField = z
  .string()
  .trim()
  .transform((v) => v.toUpperCase())
  .pipe(z.enum(POST_STATUSES))
  .optional();

const urlOrEmpty = z
  .union([z.string().url(), z.literal("")])
  .optional()
  .nullable();

export const postCreateSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .max(200)
    .transform((v) => v.toLowerCase())
    .pipe(
      z
        .string()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers and dashes"),
    ),
  content: z.string().min(1, "Content is required"),
  excerpt: z.string().trim().max(500).optional().nullable(),
  ogimage: urlOrEmpty,
  category: z.string().trim().min(1, "Category is required").max(60),
  keywords: z.string().trim().max(300).optional().nullable(),
  metaDescription: z.string().trim().max(300).optional().nullable(),
  status: statusField,
});

export const postUpdateSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
  excerpt: z.string().trim().max(500).optional().nullable(),
  ogimage: urlOrEmpty,
  category: z.string().trim().min(1).max(60).optional(),
  keywords: z.string().trim().max(300).optional().nullable(),
  metaDescription: z.string().trim().max(300).optional().nullable(),
  status: statusField,
});

// Returns { data } on success or { response } with a ready-to-send 400.
export const parseBody = (schema, body) => {
  const result = schema.safeParse(body);
  if (result.success) {
    return { data: result.data };
  }
  const first = result.error.issues[0];
  return {
    response: {
      message: first
        ? `${first.path.join(".") || "body"}: ${first.message}`
        : "Invalid request body",
    },
  };
};
