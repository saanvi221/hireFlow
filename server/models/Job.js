import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Job description is required"],
      trim: true,
    },
    skills: {
      type: [String],
      default: [],
    },
    workType: {
      type: String,
      enum: ["Remote", "Hybrid", "Onsite"],
      required: [true, "Work type is required"],
    },
    location: {
      type: String,
      required: [true, "Job location is required"],
      trim: true,
    },
    stipendOrSalary: {
      type: String,
      required: [true, "Stipend or salary is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["Open", "Closed"],
      default: "Open",
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: [true, "Company reference is required"],
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Posted by user reference is required"],
    },
  },
  {
    timestamps: true,
  }
);

const Job = mongoose.model("Job", jobSchema);

export default Job;
