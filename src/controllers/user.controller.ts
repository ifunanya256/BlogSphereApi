import { Request, Response } from "express";
import { userTable } from "../db/schema";
import { db } from "../config/db";
import { and, count, eq } from "drizzle-orm";
import { AppError } from "../global/error";
import fs from "node:fs/promises";

export class UserController {
	async whoami(req: Request, res: Response) {
		try {
			const userRequest = req.user;

			// validating the user
			if (!userRequest) {
				throw AppError.forbidden({
					message: "forbidden",
				});
			}

			const [user] = await db
				.select({
					id: userTable.id,
					email: userTable.email,
					username: userTable.username,
					avatarUrl: userTable.avatarUrl,
					createdAt: userTable.createdAt,
				})
				.from(userTable)
				.where(
					and(eq(userTable.id, userRequest.id), eq(userTable.role, "user")),
				);

			if (!user) {
				throw AppError.notFound({
					message: "user not found",
				});
			}

			return user;
		} catch (error) {
			if (error instanceof AppError) {
				throw error;
			}

			throw AppError.internalServerError({
				message: "something went wrong",
			});
		}
	}

	async uploadAvatar(req: Request, res: Response) {
		try {
			// validating that a file is passed
			const file = req.file;

			if (!file) {
				throw AppError.badRequest({
					message: "No file attached",
				});
			}

			// validating the user
			const userRequest = req.user;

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
				// clean up the file we no longer need
				await fs.unlink(file.path);

				throw AppError.notFound({
					message: "user not found",
				});
			}

			console.log({ file });

			const filename = file.filename;
			const filePath = `/uploads/avatar/${filename}`;

			const [updated] = await db
				.update(userTable)
				.set({ avatarUrl: filePath })
				.where(eq(userTable.id, user.id))
				.returning({
					id: userTable.id,
					email: userTable.email,
					username: userTable.username,
					avatarUrl: userTable.avatarUrl,
				});

			return updated;
		} catch (error) {
			if (error instanceof AppError) {
				throw error;
			}

			throw AppError.internalServerError({
				message: "something went wrong",
			});
		}
	}
}

// async (req: Request, res: Response) => {
//   if (!req.file) throw new AppError(400, "Send an image in the 'image' field");

//   const id = Number(req.params.id);
//   const post = await db.query.posts.findFirst({ where: eq(posts.id, id) });
//   if (!post || post.authorId !== req.user!.id) {
//     await fs.unlink(req.file.path); // clean up the file we no longer need
//     throw new AppError(post ? 403 : 404, post ? "Not allowed" : "Post not found");
//   }

//   const [updated] = await db
//     .update(posts)
//     .set({ coverImageUrl: `/uploads/${req.file.filename}` })
//     .where(eq(posts.id, id))
//     .returning();

//   if (post.coverImageUrl) {
//     await fs.unlink(path.join(UPLOAD_DIR, path.basename(post.coverImageUrl))).catch(() => {});
//   }
//   res.json(updated);
