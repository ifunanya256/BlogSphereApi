import z, { email } from "zod";

const usernameRegex = /^(?=[a-zA-Z0-9._]{3,20}$)(?!.*[_.]{2})[^_.].*[^_.]$/;

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const signupDto = z.object({
  username: z
    .string()
    .toLowerCase()
    .regex(
      usernameRegex,
      "Username can only contain letters, numbers, dots, and underscores, and cannot start or end with a dot or underscore",
    )
    .min(3, "Username must have at least 3 characters")
    .max(30, "Username must not exceed 30 characters"),

  password: z
    .string()
    .regex(
      passwordRegex,
      "Password must include uppercase, lowercase, a number, and a special character (@$!%*?&)",
    )
    .min(10, "Password must not be less than 10 characters")
    .max(20, "Password must not exceed 20 characters"),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .regex(emailRegex, "Please enter a valid email address"),
});

export type SignupDto = z.infer<typeof signupDto>;

export const loginDto = z.object({
  email: z.string().toLowerCase(),

  password: z.string(),
});

export type LoginDto = z.infer<typeof loginDto>;