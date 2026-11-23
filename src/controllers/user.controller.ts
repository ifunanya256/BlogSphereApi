import { Request, Response } from "express";
import { userTable } from "../db/user.schema";
import { db } from "../config/db";
import { count, eq } from "drizzle-orm";
import { CreateUserDTO, updateUserDto, UpdateUserDTO } from "../dto/user.dto";
import { AppError } from "../global/error";
import { profile } from "node:console";
import { HashingProvider } from "../global/hashing";
import { create } from "node:domain";
import { createUserDto } from "../dto/user.dto";
import { request } from "node:http";
import { email } from "zod";

export class UserController {
  constructor(private readonly hashingProvider: HashingProvider) {}

  async whoami(req: Request, res: Response) {
    try {
      const user = req.user;

      if (!user) {
        throw AppError.unauthorized({
          message: "unauthorized",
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

  async createUserDto(req: Request, res: Response) {
    try {
      const requestBody = req.body as CreateUserDTO;

      const userInsert: typeof userTable.$inferInsert = {
        username: requestBody.username,
        email: requestBody.email,
        password: requestBody.password,
      };

      const [existingUsername] = await db
        .select()
        .from(userTable)
        .where(eq(userTable.username, requestBody.username));

      if (existingUsername) {
        throw AppError.conflict({
          message: "Username already exists",
        });
      }

      const [existingEmail] = await db
        .select()
        .from(userTable)
        .where(eq(userTable.email, requestBody.email));

      if (existingEmail) {
        throw AppError.conflict({
          message: "Email already exist",
        });
      }

      const [savedUser] = await db
        .insert(userTable)
        .values(userInsert)
        .returning({
          id: userTable.id,
          username: userTable.username,
          email: userTable.email,
        });

      return {
        message: "You have successfully signed up",
        data: savedUser,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw AppError.internalServerError({
        message: "Something Went Wrong",
      });
    }
  }

  async updateSingleProfile(req: Request, res: Response) {
    const user = req.user;
    const updateBody = req.body as UpdateUserDTO;

    if (!user) {
      throw AppError.unauthorized({
        message: "You're not authorized to update this profile",
      });
    }

    if (updateBody.email) {
      if (updateBody.email === user.email) {
        throw AppError.badRequest({
          message: "A new email must be assigned",
          details: "Your new email must not be the same as old",
        });
      }

      const [existingEmail] = await db
        .select()
        .from(userTable)
        .where(eq(userTable.email, updateBody.email));

      if (existingEmail) {
        throw AppError.conflict({
          message: `Email: ${email} already exist`,
        });
      }
    }

    if (updateBody.username) {
      if (updateBody.username) {
        const [existingUsername] = await db
          .select()
          .from(userTable)
          .where(eq(userTable.username, updateBody.username));

        if (existingUsername) {
          throw AppError.conflict({
            message: "Username exists",
          });
        }
      }

      const updatedUser = await db
        .update(userTable)
        .set({
          username: updateBody.username,
          email: updateBody.email,
        })
        .where(eq(userTable.id, user.id.toString()))
        .returning({
          id: userTable.id,
          username: userTable.username,
          email: userTable.email,
        });

      return {
        message: "User Updated Successfully",
        data: updatedUser,
      };
    }
  }
}
