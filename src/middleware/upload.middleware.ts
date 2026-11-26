import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import { AppError } from "../global/error";

export const AVATAR_UPLOAD_DIR = path.join(process.cwd(), "uploads/avatar");
fs.mkdirSync(AVATAR_UPLOAD_DIR, { recursive: true });

const allowed = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

export const avatarUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, AVATAR_UPLOAD_DIR),

    // random name: never trust the original file name
    filename: (_req, file, cb) =>
      cb(null, `${crypto.randomUUID()}${allowed.get(file.mimetype)}`),
  }),

  // 2MB
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    allowed.has(file.mimetype)
      ? cb(null, true)
      : cb(
          AppError.badRequest({
            message: "only JPG, PNG or WEBP images are allowed",
          }),
        ),
});
