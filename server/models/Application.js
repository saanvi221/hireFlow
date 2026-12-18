import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: [true, "Job reference is required"],
    },
    applicantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Applicant reference is required"],
    },
    resumeUrl: {
      type: String,
      required: [true, "Resume URL is required"],
    },
    resumePublicId: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["Pending", "In Review", "Interview", "Accepted", "Rejected"],
      default: "Pending",
    },
        interviewLink: {
      type: String,
      trim: true,
      default: "",
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    recruiterFeedback: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },

  },
  {
    timestamps: true,
  }
);

// Prevent duplicate applications for the same job by the same candidate
applicationSchema.index({ jobId: 1, applicantId: 1 }, { unique: true });

const Application = mongoose.model("Application", applicationSchema);

export default Application;
