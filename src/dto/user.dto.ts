import { z } from "zod"

const usernameRegex = /^(?=[a-zA-Z0-9._]{3,20}$)(?!.*[_.]{2})[^_.].*[^_.]$/;

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const createUserDto = z.object({
    username: z
    .string()
    .toLowerCase()
    .regex(
      usernameRegex,
      "Username can only contain letters, numbers, dots, and underscores, and cannot start or end with a dot or underscore",
    ),

    email: z
    .string()
    .toLowerCase()
    .regex(emailRegex, "Please enter a valid email address"),

    password: z
    .string()
    .regex(
      passwordRegex,
      "Password must include uppercase, lowercase, a number, and a special character (@$!%*?&)",
    )
    .min(10, "Password must not be less than 8 characters")
    .max(20, "Password must not exceed 20 characters"),
})

export type CreateUserDTO = z.infer<typeof createUserDto>

export const updateUserDto = z.object({
   username: z
    .string()
    .toLowerCase()
    .regex(
      usernameRegex,
      "Username can only contain letters, numbers, dots, and underscores, and cannot start or end with a dot or underscore",
    )
    .min(6, "Username must have at least 6 characters")
    .max(20, "Username must not exceed 20 characters")
    .optional(),


    email: z
    .string()
    .trim()
    .toLowerCase()
    .regex(emailRegex, "Please enter a valid email address")
    .optional(),
})

export type UpdateUserDTO = z.infer<typeof updateUserDto>