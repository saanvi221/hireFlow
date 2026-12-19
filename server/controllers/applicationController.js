import Application from "../models/Application.js";
import Job from "../models/Job.js";
import User from "../models/User.js";
import { uploadResumePdf, deleteFromCloudinary } from "../utils/cloudinaryUpload.js";
import { sendApplicationStatusEmail } from "../utils/sendEmail.js";
import { createHttpError } from "../utils/httpError.js";

const VALID_APPLICATION_STATUSES = [
  "Pending",
  "In Review",
  "Interview",
  "Accepted",
  "Rejected",
];

/**
 * POST /api/applications
 * Candidate submits an application with an uploaded PDF resume OR their saved default profile resume.
 */
export const applyToJob = async (req, res, next) => {
  let uploadedResume = null;

  try {
    const { jobId, useDefaultResume } = req.body;
    const wantsDefaultResume =
      useDefaultResume === true || useDefaultResume === "true";

    if (!jobId) {
      return next(createHttpError("jobId is required", 400));
    }

    if (!req.file && !wantsDefaultResume) {
      return next(
        createHttpError(
          "Please upload a PDF resume or use your saved profile resume",
          400
        )
      );
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return next(createHttpError("Job not found", 404));
    }

    if (job.status !== "Open") {
      return next(
        createHttpError(
          "This job is closed and no longer accepting applications",
          400
        )
      );
    }

    const existingApplication = await Application.findOne({
      jobId,
      applicantId: req.user._id,
    });

    if (existingApplication) {
      return next(createHttpError("You have already applied to this job", 400));
    }

    let resumeUrl = "";
    let resumePublicId = "";

    if (req.file) {
      uploadedResume = await uploadResumePdf(req.file.buffer);
      resumeUrl = uploadedResume.url;
      resumePublicId = uploadedResume.publicId;
    } else {
      const candidate = req.user.defaultResumeUrl
        ? req.user
        : await User.findById(req.user._id).select(
            "defaultResumeUrl defaultResumePublicId"
          );

      if (!candidate?.defaultResumeUrl) {
        return next(
          createHttpError(
            "No saved default resume found. Please upload a PDF resume or add one in your profile.",
            400
          )
        );
      }

      resumeUrl = candidate.defaultResumeUrl;
      resumePublicId = candidate.defaultResumePublicId || "";
    }

    const application = await Application.create({
      jobId,
      applicantId: req.user._id,
      resumeUrl,
      resumePublicId,
      status: "Pending",
    });

    await application.populate({
      path: "jobId",
      select: "title workType location stipendOrSalary status companyId",
      populate: { path: "companyId", select: "name logoUrl location" },
    });

    res.status(201).json({
      success: true,
      data: { application },
      message: "Application submitted successfully",
    });
  } catch (error) {
    // Only clean up a freshly uploaded file—never delete the user's saved default resume
    if (uploadedResume?.publicId) {
      await deleteFromCloudinary(uploadedResume.publicId, "raw");
    }

    if (error.code === 11000) {
      return next(createHttpError("You have already applied to this job", 400));
    }

    next(error);
  }
};

/**
 * GET /api/applications/my
 * List applications submitted by the authenticated candidate.
 */
export const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ applicantId: req.user._id })
      .populate({
        path: "jobId",
        select: "title workType location stipendOrSalary status companyId",
        populate: { path: "companyId", select: "name logoUrl location" },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { applications },
      message: "Your applications fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/applications/job/:jobId
 * List all applicants for a specific job (Recruiter owner only).
 */
export const getJobApplications = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return next(createHttpError("Job not found", 404));
    }

    if (job.postedBy.toString() !== req.user._id.toString()) {
      return next(createHttpError("Forbidden: you do not own this job", 403));
    }

    const applications = await Application.find({ jobId: job._id })
      .populate("applicantId", "name email skills githubUrl linkedinUrl")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { applications },
      message: "Job applicants fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/applications/recruiter
 * List applications for all jobs posted by the authenticated recruiter (or all for admin).
 */
export const getRecruiterApplications = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.role === "recruiter") {
      const recruiterJobs = await Job.find({ postedBy: req.user._id }).select("_id");
      const jobIds = recruiterJobs.map((job) => job._id);
      filter = { jobId: { $in: jobIds } };
    }

    const applications = await Application.find(filter)
      .populate({
        path: "jobId",
        select: "title workType location status companyId",
        populate: { path: "companyId", select: "name logoUrl" },
      })
      .populate({ path: "applicantId", select: "name email skills" })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { applications },
      message: "Applications fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/applications/:id/status
 * Update a candidate's application status in MongoDB (Recruiter job owner only)
 * and attempt Resend email notification safely without failing the DB update.
 */

export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, interviewLink, interviewDate, recruiterFeedback } = req.body;

    if (!status || !VALID_APPLICATION_STATUSES.includes(status)) {
      return next(
        createHttpError(
          `Invalid status. Allowed values: ${VALID_APPLICATION_STATUSES.join(", ")}`,
          400
        )
      );
    }

    const application = await Application.findById(req.params.id)
      .populate({
        path: "jobId",
        select: "title companyId postedBy",
        populate: { path: "companyId", select: "name ownerId" },
      })
      .populate({
        path: "applicantId",
        select: "name email skills githubUrl linkedinUrl emailNotifications",
      });

    const companyOwnerId =
  application.jobId?.companyId?.recruiterId ||
  application.jobId?.companyId?.createdBy ||
  application.jobId?.createdBy;

if (
  req.user.role !== "admin" &&
  String(companyOwnerId) !== String(req.user._id)
) {
  return res.status(403).json({
    success: false,
    message: "Forbidden: You do not own this job posting.",
  });
}

    application.status = status;

    if (interviewLink !== undefined) {
      const cleanedLink = String(interviewLink).trim();
      application.interviewLink =
        cleanedLink && !/^https?:\/\//i.test(cleanedLink)
          ? `https://${cleanedLink}`
          : cleanedLink;
    }

    if (interviewDate !== undefined) {
      if (!interviewDate) {
        application.interviewDate = null;
      } else {
        const parsedDate = new Date(interviewDate);
        if (Number.isNaN(parsedDate.getTime())) {
          return next(createHttpError("Invalid interviewDate format", 400));
        }
        application.interviewDate = parsedDate;
      }
    }

    if (recruiterFeedback !== undefined) {
      application.recruiterFeedback = String(recruiterFeedback)
        .trim()
        .slice(0, 1000);
    }

    await application.save();

    let emailNotification = { sent: false, skipped: true };

    if (application.applicantId?.emailNotifications !== false) {
      emailNotification = await sendApplicationStatusEmail({
        to: application.applicantId?.email,
        candidateName: application.applicantId?.name,
        jobTitle: application.jobId?.title,
        companyName: application.jobId?.companyId?.name,
        status: application.status,
        interviewLink: application.interviewLink,
        interviewDate: application.interviewDate,
        recruiterFeedback: application.recruiterFeedback,
      });
    }

    const message = emailNotification.skipped
      ? `Application updated to "${application.status}"; notification emails are disabled for this candidate`
      : emailNotification.sent
      ? `Application updated to "${application.status}" and notification email sent`
      : `Application updated to "${application.status}", but notification email was not delivered`;

    res.status(200).json({
      success: true,
      data: {
        application,
        emailNotification,
      },
      message,
    });
  } catch (error) {
    next(error);
  }
};
