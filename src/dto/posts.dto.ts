import { title } from "node:process";
import { z } from "zod";

export const createPostsDto = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title must be included")
    .max(50, "Title must not exceed 50 characters"),

  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Slug must be included")
    .max(20, "Slug must not exceed 20 characters"),

  body: z.string().trim(),
});

export type CreatePostDto = z.infer<typeof createPostsDto>;

export const updatePostDto = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title is mandatory")
    .max(100, "title must not exceed 100 characters")
    .optional(),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(5, "Slug is mandatory")
    .max(30, "Slug must not exceed 100 characters")
    .optional(),
  body: z.string().trim().optional(),
});

export type UpdatePostDTO = z.infer<typeof updatePostDto>;
