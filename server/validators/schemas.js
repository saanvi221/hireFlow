import { z } from "zod";

const safeHttpsUrl = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid https:// URL" }
  );

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(72, "Password is too long"),
  // Whitelist roles so no one can self-register as admin
  role: z.enum(["candidate", "recruiter"]).default("candidate"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const createJobSchema = z.object({
  companyId: z.string().trim().min(1, "Company is required"),
  title: z.string().trim().min(3, "Job title is too short").max(120),
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(5000),
  location: z.string().trim().min(2).max(100),
  workType: z.enum(["Remote", "Hybrid", "Onsite"]),
  stipendOrSalary: z.string().trim().max(80).optional().default(""),
  skills: z
    .union([
      z.array(z.string().trim().min(1).max(40)),
      z.string().transform((s) =>
        s
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ])
    .optional()
    .default([]),
});

export const updateApplicationStatusSchema = z.object({
  status: z.enum(["Pending", "In Review", "Interview", "Accepted", "Rejected"]),
  interviewLink: safeHttpsUrl,
  interviewDate: z
    .string()
    .datetime({ offset: true })
    .nullable()
    .optional()
    .or(z.literal("")),
  recruiterFeedback: z.string().trim().max(1000).optional().default(""),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  bio: z.string().trim().max(500).optional(),
  skills: z
    .union([
      z.array(z.string().trim().min(1).max(40)),
      z.string().transform((s) =>
        s
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ])
    .optional(),
  githubUrl: safeHttpsUrl,
  linkedinUrl: safeHttpsUrl,
  portfolioUrl: safeHttpsUrl,
  emailNotifications: z
    .preprocess(
      (value) =>
        value === "true" ? true : value === "false" ? false : value,
      z.boolean()
    )
    .optional(),
});
