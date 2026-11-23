import { Request, Response } from "express";
import { db } from "../config/db";
import { postsTable, userTable } from "../db/schema";
import { and, eq } from "drizzle-orm";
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
				message: "something went wrongs",
			});
		}
	}
}
