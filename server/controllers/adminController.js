import Application from "../models/Application.js";
import User from "../models/User.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * GET /api/admin/applications
 * Master Applications Table across the platform with server-side status, search, and pagination.
 */
export const getAllApplications = async (req, res, next) => {
  try {
    const { status, search = "", page = "1", limit = "20" } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    const pipeline = [
      {
        $lookup: {
          from: "users",
          localField: "applicantId",
          foreignField: "_id",
          as: "applicant",
        },
      },
      { $unwind: { path: "$applicant", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "jobs",
          localField: "jobId",
          foreignField: "_id",
          as: "job",
        },
      },
      { $unwind: { path: "$job", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "companies",
          localField: "job.companyId",
          foreignField: "_id",
          as: "company",
        },
      },
      { $unwind: { path: "$company", preserveNullAndEmptyArrays: true } },
    ];

    const matchStage = {};
    if (status && status !== "all") {
      matchStage.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      matchStage.$or = [
        { "applicant.name": regex },
        { "applicant.email": regex },
        { "job.title": regex },
        { "company.name": regex },
      ];
    }

    if (Object.keys(matchStage).length > 0) {
      pipeline.push({ $match: matchStage });
    }

    pipeline.push(
      { $sort: { createdAt: -1 } },
      {
        $project: {
          _id: 1,
          resumeUrl: 1,
          resumePublicId: 1,
          status: 1,
          createdAt: 1,
          updatedAt: 1,
          applicantId: {
            _id: "$applicant._id",
            name: "$applicant.name",
            email: "$applicant.email",
          },
          jobId: {
            _id: "$job._id",
            title: "$job.title",
            workType: "$job.workType",
            companyId: {
              _id: "$company._id",
              name: "$company.name",
              logoUrl: "$company.logoUrl",
            },
          },
        },
      },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          applications: [{ $skip: (pageNum - 1) * limitNum }, { $limit: limitNum }],
        },
      }
    );

    const [result] = await Application.aggregate(pipeline);
    const total = result?.metadata[0]?.total || 0;
    const applications = result?.applications || [];

    res.status(200).json({
      success: true,
      data: {
        applications,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum) || 1,
        },
      },
      message: "Master applications table fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/users
 * Return all registered users (excluding passwords) with optional ?role= filter.
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.role && ["candidate", "recruiter", "admin"].includes(req.query.role)) {
      filter.role = req.query.role;
    }

    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { users },
      message: "Users fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};
