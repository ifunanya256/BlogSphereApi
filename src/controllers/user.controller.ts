import { Request, Response } from "express";
import { userTable } from "../db/schema";
import { db } from "../config/db";
import { and, count, eq } from "drizzle-orm";
import { AppError } from "../global/error";
import { HashingProvider } from "../global/hashing";
import fs from "node:fs/promises";

export class UserController {
  constructor(private readonly hashingProvider: HashingProvider) {}

  async whoami(req: Request, res: Response) {
    try {
      // get the user
      const userRequest = req.user;

      // validate the user
      if (!userRequest) {
        throw AppError.forbidden({
          message: "forbidden",
        });
      }

      const [user] = await db
        .select({
          id: userTable.id,
          username: userTable.username,
          email: userTable.email,
          role: userTable.role,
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
      // validate that a file is passed
      const file = req.file;
      if (!file) {
        throw AppError.badRequest({
          message: "No file attached",
        });
      }

      // validate the user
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

      const [updatedUser] = await db
        .update(userTable)
        .set({ avatarUrl: filePath })
        .where(eq(userTable.id, user.id))
        .returning({
          id: userTable.id,
          email: userTable.email,
          username: userTable.username,
          avatarUrl: userTable.avatarUrl,
        });

      return updatedUser;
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
