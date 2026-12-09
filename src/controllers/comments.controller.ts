import { Request, Response } from "express";
import { db } from "../config/db";
import { commentsTable, postsTable, userTable } from "../db/schema";
import { and, count, desc, eq } from "drizzle-orm";
import { AppError } from "../global/error";
import { CreateCommentsDTO, UpdateCommentsDTO } from "../dto/comments.dto";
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

      const createComment = await db
        .insert(commentsTable)
        .values({
          body: commentBody.body,
          userId: user.id,
          postId: post.id,
        })
        .returning();

      return {
        message: "comment added",
        data: createComment,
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

  async getAllUserComments(req: Request, res: Response) {
    try {
      //  get the user
      const userRequest = req.user;

      // get user id
      const { id } = req.params;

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

      // validate user id
      if (!id) {
        throw AppError.badRequest({
          message: "Invalid user id",
        });
      }

      if (userRequest.id !== id) {
        throw AppError.forbidden({
          message: "You are not allowed to view these comments",
        });
      }

      const UserComments = await db.query.commentsTable.findMany({
        where: {
          userId: user.id,
        },
        columns: {
          id: true,
          body: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      const [commentsTotal] = await db
        .select({ total: count() })
        .from(commentsTable)
        .where(eq(commentsTable.userId, user.id));

      return {
        data: UserComments,
        total: commentsTotal.total,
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

  async updateUserComment(req: Request, res: Response) {
    try {
      // get id
      const { id } = req.params;

      // get user from req
      const userRequest = req.user;

      const updateRequest = req.body as UpdateCommentsDTO;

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

      // validate comment
      const [comment] = await db
        .select()
        .from(commentsTable)
        .where(eq(commentsTable.id, id.toString()));

      if (!comment) {
        throw AppError.notFound({
          message: "Comment not found",
        });
      }

      // validate if comment exists
      const [userComment] = await db
        .select()
        .from(commentsTable)
        .where(eq(commentsTable.id, id.toString()));

      if (!userComment) {
        throw AppError.notFound({
          message: "comment not found",
        });
      }

      if (userComment.userId !== user.id) {
        throw AppError.forbidden({
          message: "Forbidden",
          details: "You are not allowed to update this comment",
        });
      }

      const updatedComment = await db
        .update(commentsTable)
        .set({ body: updateRequest.body })
        .where(eq(commentsTable.id, id.toString()))
        .returning();

      return {
        message: "Comment Updated Successfully",
        data: updatedComment,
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

  async deleteUserComment ( req: Request, res: Response) {
    try {
 // get id
      const { id } = req.params;

      // get user from req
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

      // validate comment
      const [comment] = await db
        .select()
        .from(commentsTable)
        .where(eq(commentsTable.id, id.toString()));

      if (!comment) {
        throw AppError.notFound({
          message: "Comment not found",
        });
      }

      // validate if comment exists
      const [userComment] = await db
        .select()
        .from(commentsTable)
        .where(eq(commentsTable.id, id.toString()));

      if (!userComment) {
        throw AppError.notFound({
          message: "comment not found",
        });
      }

      if (userComment.userId !== user.id) {
        throw AppError.forbidden({
          message: "Forbidden",
          details: "You are not allowed to delete this comment",
        });
      }

      // delete comment
      await db.delete(commentsTable).where(eq(commentsTable.id, id.toString()))
 
      return {
        message: "Comment deleted"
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


