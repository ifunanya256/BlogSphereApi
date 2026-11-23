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
		.max(20, "Slug must be included"),

	body: z.string().trim(),
});

export type CreatePostDto = z.infer<typeof createPostsDto>
