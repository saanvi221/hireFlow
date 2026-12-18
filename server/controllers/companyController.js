import Company from "../models/Company.js";
import { uploadCompanyLogo } from "../utils/cloudinaryUpload.js";
import { createHttpError } from "../utils/httpError.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * POST /api/companies
 * Register a new company (Recruiter only, starts unverified).
 */
export const registerCompany = async (req, res, next) => {
  try {
    const { name, website, location, description } = req.body;

    if (!name || !name.trim()) {
      return next(createHttpError("Company name is required", 400));
    }

    const trimmedName = name.trim();
    const existingCompany = await Company.findOne({
      name: new RegExp(`^${escapeRegex(trimmedName)}$`, "i"),
    });

    if (existingCompany) {
      return next(createHttpError("A company with this name already exists", 409));
    }

    let logoUrl = "";
    let logoPublicId = "";

    if (req.file) {
      const uploaded = await uploadCompanyLogo(req.file.buffer);
      logoUrl = uploaded.url;
      logoPublicId = uploaded.publicId;
    }

    const company = await Company.create({
      name: trimmedName,
      website: website?.trim() || "",
      location: location?.trim() || "",
      description: description?.trim() || "",
      logoUrl,
      logoPublicId,
      ownerId: req.user._id,
      isVerified: false,
    });

    res.status(201).json({
      success: true,
      data: { company },
      message: "Company registered successfully and pending admin verification",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/companies/my
 * List companies owned by the authenticated recruiter.
 */
export const getMyCompanies = async (req, res, next) => {
  try {
    const companies = await Company.find({ ownerId: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { companies },
      message: "Recruiter companies fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/companies
 * List all companies with optional verification filter (Admin only).
 */
export const getAllCompanies = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.isVerified === "true") {
      filter.isVerified = true;
    } else if (req.query.isVerified === "false") {
      filter.isVerified = false;
    }

    const companies = await Company.find(filter)
      .populate("ownerId", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { companies },
      message: "Companies fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/companies/:id/verify
 * Approve or revoke company verification status (Admin only).
 */
export const verifyCompany = async (req, res, next) => {
  try {
    const { isVerified } = req.body;

    if (typeof isVerified !== "boolean") {
      return next(createHttpError("isVerified must be a boolean (true or false)", 400));
    }

    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { isVerified },
      { new: true, runValidators: true }
    ).populate("ownerId", "name email");

    if (!company) {
      return next(createHttpError("Company not found", 404));
    }

    res.status(200).json({
      success: true,
      data: { company },
      message: `Company ${isVerified ? "approved" : "marked as unverified"} successfully`,
    });
  } catch (error) {
    next(error);
  }
};
