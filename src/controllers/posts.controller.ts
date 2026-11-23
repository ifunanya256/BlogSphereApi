import { Request, Response } from "express";
import { db } from "../config/db";
import { postsTable, userTable } from "../db/schema";
import { and, count, desc, eq } from "drizzle-orm";
import { AppError } from "../global/error";
import { CreatePostDto } from "../dto/posts.dto";

export class PostController {
	async createPost(req: Request, res: Response) {
		try {
			// get the user
			const userRequest = req.user;

			// get the body
			const post = req.body as CreatePostDto;

			// validate the user
			if (!userRequest) {
				throw AppError.forbidden({
					message: "forbidden",
				});
			}

			const [user] = await db
				.select()
				.from(userTable)
				.where(
					and(eq(userTable.id, userRequest.id), eq(userTable.role, "user")),
				);

			if (!user) {
				throw AppError.notFound({
					message: "user not found",
				});
			}

			const [existingSlug] = await db
				.select()
				.from(postsTable)
				.where(eq(postsTable.slug, post.slug));

			if (existingSlug) {
				throw AppError.conflict({
					message: "slug already exists",
				});
			}

			// create the post
			const createdPost = await db
				.insert(postsTable)
				.values({
					authorId: user.id,
					body: post.body,
					slug: post.slug,
					title: post.title,
				})
				.returning();

			return {
				message: "post was uploaded",
				data: createdPost,
			};
		} catch (error) {
			if (error instanceof AppError) {
				throw error;
			}

			throw AppError.internalServerError({
				message: "something went wrong",
			});
		}
	}

	async getPosts(req: Request, res: Response) {
		try {
			const posts = await db.query.postsTable.findMany({
				where: {
					published: true,
				},
				columns: {
					id: true,
					title: true,
					slug: true,
					body: true,
					coverImageUrl: true,
					published: true,
					createdAt: true,
				},
				with: {
					author: {
						columns: {
							id: true,
							username: true,
							avatarUrl: true,
						},
					},
				},
				orderBy: {
					createdAt: "desc",
				},
			});

			const [postTotal] = await db
				.select({ total: count() })
				.from(postsTable)
				.where(eq(postsTable.published, true));

			return {
				data: posts,
				total: postTotal.total,
			};
		} catch (error) {
			console.log({ error });
			if (error instanceof AppError) {
				throw error;
			}

			throw AppError.internalServerError({
				message: "something went wrong",
			});
		}
	}
}
