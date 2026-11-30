import { Request, Response } from "express";
import { db } from "../config/db";
import { commentsTable, postsTable, userTable } from "../db/schema";
import { and, count, desc, eq } from "drizzle-orm";
import { AppError } from "../global/error";
import { CreateCommentsDTO } from "../dto/comments.dto";

export class CommentController {
  async createComment(req: Request, res: Response) {
    try {
      // get id
      const { id } = req.params;

      // get the body
      const commentBody = req.body as CreateCommentsDTO;

      const userRequest = req.user;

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

    //   validate if post exists
      const [post] = await db
        .select()
        .from(postsTable)
        .where(eq(postsTable.id, id.toString()));

      if (!post) {
        throw AppError.notFound({
          message: "Post not found",
        });
      }

      const createComment = await db.insert(commentsTable).values({
        body: commentBody.body,
        userId: user.id,
        postId: post.id,
      }).returning()

      return {
        message: "comment added",
        data: createComment
      }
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
