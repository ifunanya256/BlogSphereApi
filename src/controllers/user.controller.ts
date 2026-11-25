import { Request, Response } from "express";
import { userTable } from "../db/schema";
import { db } from "../config/db";
import { and, count, eq } from "drizzle-orm";
import { CreateUserDTO, updateUserDto, UpdateUserDTO } from "../dto/user.dto";
import { AppError } from "../global/error";
import { HashingProvider } from "../global/hashing";
import { email } from "zod";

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

	  return user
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
