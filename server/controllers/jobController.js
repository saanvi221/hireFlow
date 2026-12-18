import Job from "../models/Job.js";
import Company from "../models/Company.js";
import Application from "../models/Application.js";
import { createHttpError } from "../utils/httpError.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeSkills = (skills) => {
  if (Array.isArray(skills)) {
    return skills.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof skills === "string") {
    return skills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

/**
 * GET /api/jobs
 * Public job listing with server-side search, filtering, sorting, and pagination.
 */
export const getJobs = async (req, res, next) => {
  try {
    const {
      search = "",
      workType,
      status = "Open",
      sort = "newest",
      page = "1",
      limit = "10",
    } = req.query;

    const filter = {};

    if (status && status !== "all") {
      filter.status = status;
    }

    if (workType && ["Remote", "Hybrid", "Onsite"].includes(workType)) {
      filter.workType = workType;
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ title: regex }, { location: regex }, { skills: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const sortOrder = sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate("companyId", "name logoUrl location isVerified")
        .sort(sortOrder)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Job.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        jobs,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum) || 1,
        },
      },
      message: "Jobs fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/jobs/my
 * List jobs posted by the authenticated recruiter with applicant counts.
 */
export const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ postedBy: req.user._id })
      .populate("companyId", "name logoUrl location isVerified")
      .sort({ createdAt: -1 })
      .lean();

    const jobIds = jobs.map((job) => job._id);
    const counts = await Application.aggregate([
      { $match: { jobId: { $in: jobIds } } },
      { $group: { _id: "$jobId", count: { $sum: 1 } } },
    ]);

    const countMap = new Map(counts.map((item) => [item._id.toString(), item.count]));
    const jobsWithCounts = jobs.map((job) => ({
      ...job,
      applicantCount: countMap.get(job._id.toString()) || 0,
    }));

    res.status(200).json({
      success: true,
      data: { jobs: jobsWithCounts },
      message: "Recruiter jobs fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/jobs/:id
 * Fetch a single job with populated company details.
 */
export const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      "companyId",
      "name logoUrl website location description isVerified"
    );

    if (!job) {
      return next(createHttpError("Job not found", 404));
    }

    res.status(200).json({
      success: true,
      data: { job },
      message: "Job fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/jobs
 * Create a new job posting (Recruiter must own the company and it must be verified).
 */
export const createJob = async (req, res, next) => {
  try {
    const { title, description, skills, workType, location, stipendOrSalary, companyId, status } =
      req.body;

    if (!title || !description || !workType || !location || !stipendOrSalary || !companyId) {
      return next(
        createHttpError(
          "Title, description, workType, location, stipendOrSalary, and companyId are required",
          400
        )
      );
    }

    const company = await Company.findById(companyId);
    if (!company) {
      return next(createHttpError("Company not found", 404));
    }

    if (company.ownerId.toString() !== req.user._id.toString()) {
      return next(createHttpError("Forbidden: you do not own this company", 403));
    }

    if (!company.isVerified) {
      return next(
        createHttpError(
          "Company is pending admin verification. You can post jobs once approved.",
          403
        )
      );
    }

    const job = await Job.create({
      title: title.trim(),
      description: description.trim(),
      skills: normalizeSkills(skills),
      workType,
      location: location.trim(),
      stipendOrSalary: stipendOrSalary.trim(),
      status: status === "Closed" ? "Closed" : "Open",
      companyId: company._id,
      postedBy: req.user._id,
    });

    await job.populate("companyId", "name logoUrl location isVerified");

    res.status(201).json({
      success: true,
      data: { job },
      message: "Job posted successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/jobs/:id
 * Update an existing job posting (Recruiter owner or Admin only).
 */
export const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return next(createHttpError("Job not found", 404));
    }

    if (req.user.role !== "admin" && job.postedBy.toString() !== req.user._id.toString()) {
      return next(createHttpError("Forbidden: you can only update your own jobs", 403));
    }

    const allowedFields = ["title", "description", "workType", "location", "stipendOrSalary", "status"];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        job[field] = typeof req.body[field] === "string" ? req.body[field].trim() : req.body[field];
      }
    }

    if (req.body.skills !== undefined) {
      job.skills = normalizeSkills(req.body.skills);
    }

    await job.save();
    await job.populate("companyId", "name logoUrl location isVerified");

    res.status(200).json({
      success: true,
      data: { job },
      message: "Job updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/jobs/:id
 * Delete a job and its associated applications (Recruiter owner or Admin only).
 */
export const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return next(createHttpError("Job not found", 404));
    }

    if (req.user.role !== "admin" && job.postedBy.toString() !== req.user._id.toString()) {
      return next(createHttpError("Forbidden: you can only delete your own jobs", 403));
    }

    await Application.deleteMany({ jobId: job._id });
    await job.deleteOne();

    res.status(200).json({
      success: true,
      data: null,
      message: "Job deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
