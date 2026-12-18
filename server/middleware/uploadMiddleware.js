import multer from "multer";
import { createHttpError } from "../utils/httpError.js";

const storage = multer.memoryStorage();

const ALLOWED_IMAGE_MIME_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

const logoUpload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
      return cb(createHttpError("Logo must be a PNG, JPG, or WEBP image", 400), false);
    }
    cb(null, true);
  },
});

const resumeUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(createHttpError("Resume must be a PDF file", 400), false);
    }
    cb(null, true);
  },
});

export const uploadLogo = logoUpload.single("logo");
export const uploadResume = resumeUpload.single("resume");
