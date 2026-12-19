import mongoose from "mongoose";
import User from "../models/User.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import {
  uploadResumePdf,
  deleteFromCloudinary,
} from "../utils/cloudinaryUpload.js";

/**
 * Normalize skills whether sent as an array, JSON array string (FormData), or comma-separated text.
 */
const parseSkills = (rawSkills) => {
  if (!rawSkills) return [];

  let list = [];
  if (Array.isArray(rawSkills)) {
    list = rawSkills;
  } else if (typeof rawSkills === "string") {
    const trimmed = rawSkills.trim();
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) list = parsed;
      } catch {
        list = trimmed.split(",");
      }
    } else {
      list = trimmed.split(",");
    }
  }

  const seen = new Set();
  const cleaned = [];
  for (const item of list) {
    const skill = String(item).trim();
    if (skill && !seen.has(skill.toLowerCase())) {
      seen.add(skill.toLowerCase());
      cleaned.push(skill);
    }
  }
  return cleaned;
};

// GET /api/users/profile
export const getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.json({
      success: true,
      data: user,
      message: "Profile fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/profile
export const updateMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const { name, bio, skills, githubUrl, linkedinUrl } = req.body;

    if (name !== undefined && name.trim()) user.name = name.trim();
    if (bio !== undefined) user.bio = String(bio).trim().slice(0, 500);
    if (skills !== undefined) user.skills = parseSkills(skills);
    if (githubUrl !== undefined) user.githubUrl = String(githubUrl).trim();
    if (linkedinUrl !== undefined) user.linkedinUrl = String(linkedinUrl).trim();

    if (req.body.emailNotifications !== undefined) {
      const value = req.body.emailNotifications;
      user.emailNotifications =
        value === true || value === "true";
    }

    if (req.file) {
      const oldPublicId = user.defaultResumePublicId;
      const uploaded = await uploadResumePdf(
        req.file.buffer,
        req.file.originalname
      );

      user.defaultResumeUrl = uploaded.secure_url || uploaded.url;
      user.defaultResumePublicId = uploaded.public_id || uploaded.publicId || "";

      if (oldPublicId && !oldPublicId.startsWith("demo/")) {
        try {
          await deleteFromCloudinary(oldPublicId, "raw");
        } catch (cleanupErr) {
          console.warn("[Cloudinary Cleanup Warning]", cleanupErr.message);
        }
      }
    }

    await user.save();

    const safeUser = user.toObject();
    delete safeUser.password;

    res.json({
      success: true,
      data: safeUser,
      message: "Profile updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/saved-jobs
export const getSavedJobs = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "savedJobs",
      populate: {
        path: "companyId",
        select: "name logoUrl location isVerified",
      },
    });

    const jobs = (user?.savedJobs || []).filter(Boolean);

    res.json({
      success: true,
      data: jobs,
      message: "Saved jobs fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/users/saved-jobs/:jobId
export const toggleSavedJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ success: false, message: "Invalid job ID" });
    }

    const jobExists = await Job.exists({ _id: jobId });
    if (!jobExists) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    const user = await User.findById(req.user._id);
    const alreadySaved = user.savedJobs.some(
      (id) => id.toString() === jobId.toString()
    );

    if (alreadySaved) {
      user.savedJobs = user.savedJobs.filter(
        (id) => id.toString() !== jobId.toString()
      );
    } else {
      user.savedJobs.push(jobId);
    }

    await user.save();

    res.json({
      success: true,
      data: {
        saved: !alreadySaved,
        savedJobs: user.savedJobs,
      },
      message: alreadySaved
        ? "Job removed from saved list"
        : "Job saved successfully",
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/users/me
export const deleteMyAccount = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.defaultResumePublicId && !user.defaultResumePublicId.startsWith("demo/")) {
      try {
        await deleteFromCloudinary(user.defaultResumePublicId, "raw");
      } catch (cleanupErr) {
        console.warn("[Cloudinary Cleanup Warning]", cleanupErr.message);
      }
    }

    const applications = await Application.find({ applicantId: user._id }).select("resumePublicId");
    const applicationResumeIds = applications
      .map((application) => application.resumePublicId)
      .filter((publicId) => publicId && !publicId.startsWith("demo/"));

    for (const publicId of applicationResumeIds) {
      try {
        await deleteFromCloudinary(publicId, "raw");
      } catch (cleanupErr) {
        console.warn("[Cloudinary Cleanup Warning]", cleanupErr.message);
      }
    }

    await Application.deleteMany({ applicantId: user._id });
    await User.deleteOne({ _id: user._id });

    res.clearCookie("token");
    res.json({
      success: true,
      data: null,
      message: "Account and applications deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
