import { Request, Response } from "express";
import { db } from "../config/db";
import { postsTable, userTable } from "../db/schema";
import { and, count, desc, eq } from "drizzle-orm";
import { AppError } from "../global/error";
import { CreatePostDto } from "../dto/posts.dto";
import { id } from "zod/v4/locales";
import { paginationDto, PaginationDto } from "../dto/pagination.dto";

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
      const paginationQuery = paginationDto.parse(req.query);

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
        limit: paginationQuery.limit,
        offset: (paginationQuery.page - 1) * paginationQuery.limit,
      });

      const [postTotal] = await db
        .select({ total: count() })
        .from(postsTable)
        .where(eq(postsTable.published, true));

      return {
        data: posts,
        meta: {
          page: paginationQuery.page,
          limit: paginationQuery.limit,
          total: postTotal.total,
          totalPages: Math.ceil(postTotal.total / paginationQuery.limit),
        },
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

  async publishPost(req: Request, res: Response) {
    try {
      //get id from param
      const { id } = req.params;

      // get user from req
      const userRequest = req.user;

      // validate user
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

      // validate post
      const [post] = await db
        .select()
        .from(postsTable)
        .where(eq(postsTable.id, id.toString()));

      if (!post) {
        throw AppError.notFound({
          message: "Post not found",
        });
      }

      // make sure userid == authorid
      if (post.authorId != user.id) {
        throw AppError.unauthorized({
          message: "you are not the author",
        });
      }

      // make sure published = false if true throw an error saying post already published
      if (post.published === true) {
        throw AppError.badRequest({
          message: "post already published",
        });
      }

      // update the publish and set it to true
      const updatedPost = await db
        .update(postsTable)
        .set({
          published: true,
        })
        .where(eq(postsTable.id, post.id))
        .returning();

      return {
        message: "post updated",
        data: updatedPost,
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

  async getUserPosts(req: Request, res: Response) {
    try {
      const paginationQuery = paginationDto.parse(req.query);

      const userRequest = req.user;

      if (!userRequest) {
        throw AppError.forbidden({
          message: "forbidden",
        });
      }

      const [user] = await db
        .select()
        .from(userTable)
        .where(eq(userTable.id, userRequest.id));
      if (!user) {
        throw AppError.notFound({
          message: "user not found",
        });
      }

      const UserPosts = await db.query.postsTable.findMany({
        where: {
          authorId: user.id,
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
        orderBy: {
          createdAt: "desc",
        },
        limit: paginationQuery.limit,
        offset: (paginationQuery.page - 1) * paginationQuery.limit,
      });

      const [postsTotal] = await db
        .select({ total: count() })
        .from(postsTable)
        .where(eq(postsTable.authorId, user.id));

      return {
        data: UserPosts,
        meta: {
          page: paginationQuery.page,
          limit: paginationQuery.limit,
          total: postsTotal.total,
          totalPages: Math.ceil(postsTotal.total / paginationQuery.limit),
        },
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
