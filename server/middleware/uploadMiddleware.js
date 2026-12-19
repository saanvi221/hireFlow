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
export const verifyPdfMagicBytes = (req, res, next) => {
  // Allow requests without a new file (e.g., 1-Click Apply using saved defaultResumeUrl)
  if (!req.file) return next();

  const buffer = req.file.buffer;
  if (!buffer || buffer.length < 5) {
    return res.status(400).json({
      success: false,
      message: "Uploaded file is empty or corrupted.",
    });
  }

  // Real PDF files always begin with ASCII "%PDF-" (hex: 25 50 44 46 2D)
  const header = buffer.subarray(0, 5).toString("utf8");
  if (header !== "%PDF-") {
    return res.status(400).json({
      success: false,
      message: "Invalid file signature. Only genuine PDF documents are allowed.",
    });
  }

  next();
};
