import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Company from "../models/Company.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";

dotenv.config();

const DEMO_EMAILS = [
  "candidate@hireflow.com",
  "recruiter@amazon.com",
  "admin@hireflow.com",
];

const DEMO_COMPANIES = ["Amazon", "NovaTech Labs"];

const DEMO_RESUME_URL =
  "https://res.cloudinary.com/m0qxkque/image/upload/metric-resume-template-blue.pdf";

/**
 * Remove only previously seeded demo records so user-created data remains intact.
 */
const clearDemoData = async () => {
  const existingUsers = await User.find({ email: { $in: DEMO_EMAILS } }).select(
    "_id"
  );
  const demoUserIds = existingUsers.map((u) => u._id);

  const existingCompanies = await Company.find({
    $or: [{ name: { $in: DEMO_COMPANIES } }, { ownerId: { $in: demoUserIds } }],
  }).select("_id");
  const demoCompanyIds = existingCompanies.map((c) => c._id);

  const existingJobs = await Job.find({
    $or: [
      { companyId: { $in: demoCompanyIds } },
      { postedBy: { $in: demoUserIds } },
    ],
  }).select("_id");
  const demoJobIds = existingJobs.map((j) => j._id);

  await Application.deleteMany({
    $or: [{ jobId: { $in: demoJobIds } }, { applicantId: { $in: demoUserIds } }],
  });
  await Job.deleteMany({ _id: { $in: demoJobIds } });
  await Company.deleteMany({ _id: { $in: demoCompanyIds } });
  await User.deleteMany({ _id: { $in: demoUserIds } });
};

/**
 * Seed demo users, companies, jobs, saved bookmarks, and applications idempotently.
 */
const seedDemo = async () => {
  await connectDB();

  try {
    await clearDemoData();

    const [demoCandidate, demoRecruiter, demoAdmin] = await User.create([
      {
        name: "Alex Rivera",
        email: "candidate@hireflow.com",
        password: "Demo@1234",
        role: "candidate",
        bio: "B.Tech CS student focused on MERN stack web applications, REST APIs, and scalable cloud tools.",
        skills: [
          "React",
          "Node.js",
          "Express",
          "MongoDB",
          "JavaScript",
          "Tailwind CSS",
          "Git",
        ],
        githubUrl: "https://github.com/alexrivera-dev",
        linkedinUrl: "https://linkedin.com/in/alexrivera-dev",
        defaultResumeUrl: DEMO_RESUME_URL,
        defaultResumePublicId: "demo/default_resume_alex",
      },
      {
        name: "Priya Sharma",
        email: "recruiter@amazon.com",
        password: "Demo@1234",
        role: "recruiter",
      },
      {
        name: "Jordan Lee",
        email: "admin@hireflow.com",
        password: "Demo@1234",
        role: "admin",
      },
    ]);

    const amazon = await Company.create({
      name: "Amazon",
      logoUrl:
        "https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg",
      logoPublicId: "demo/amazon_logo",
      website: "https://www.amazon.jobs",
      location: "Seattle, WA",
      description:
        "Global technology and e-commerce leader building cloud, AI, and scalable consumer platforms.",
      ownerId: demoRecruiter._id,
      isVerified: true,
    });

    const novaTech = await Company.create({
      name: "NovaTech Labs",
      logoUrl: "",
      logoPublicId: "",
      website: "https://novatechlabs.example.com",
      location: "Bengaluru, India",
      description:
        "Emerging developer tools and workflow automation startup awaiting platform verification.",
      ownerId: demoRecruiter._id,
      isVerified: false,
    });

    const jobs = await Job.insertMany([
      {
        title: "SDE Intern",
        description:
          "Design and build scalable distributed services, write clean automated tests, and collaborate with senior engineers on customer-facing APIs.",
        skills: ["JavaScript", "Node.js", "Data Structures", "Algorithms", "AWS"],
        workType: "Onsite",
        location: "Seattle, WA",
        stipendOrSalary: "$8,500 / month",
        status: "Open",
        companyId: amazon._id,
        postedBy: demoRecruiter._id,
      },
      {
        title: "Frontend Intern",
        description:
          "Build accessible, high-performance React user interfaces, optimize bundle performance, and partner with product designers on interactive dashboards.",
        skills: ["React", "JavaScript", "Tailwind CSS", "HTML", "CSS"],
        workType: "Remote",
        location: "Remote (US / India)",
        stipendOrSalary: "$6,500 / month",
        status: "Open",
        companyId: amazon._id,
        postedBy: demoRecruiter._id,
      },
      {
        title: "Backend Developer Intern",
        description:
          "Develop RESTful microservices using Node.js and MongoDB, implement aggregation pipelines, and improve API observability.",
        skills: ["Node.js", "Express", "MongoDB", "REST APIs", "Redis"],
        workType: "Hybrid",
        location: "Hyderabad, India",
        stipendOrSalary: "INR 85,000 / month",
        status: "Open",
        companyId: amazon._id,
        postedBy: demoRecruiter._id,
      },
      {
        title: "Cloud Support Intern",
        description:
          "Troubleshoot cloud networking, container deployments, and database reliability issues for enterprise customers.",
        skills: ["Linux", "AWS", "Networking", "Docker", "Python"],
        workType: "Remote",
        location: "Remote",
        stipendOrSalary: "$5,800 / month",
        status: "Open",
        companyId: amazon._id,
        postedBy: demoRecruiter._id,
      },
      {
        title: "Full-Stack Intern",
        description:
          "Deliver end-to-end features across React frontends and Express/MongoDB backends in an agile product team.",
        skills: ["React", "Node.js", "Express", "MongoDB", "Git"],
        workType: "Hybrid",
        location: "Bengaluru, India",
        stipendOrSalary: "INR 95,000 / month",
        status: "Open",
        companyId: amazon._id,
        postedBy: demoRecruiter._id,
      },
    ]);

    // Pre-bookmark "Full-Stack Intern" (100% skill match, not yet applied)
    await User.findByIdAndUpdate(demoCandidate._id, {
      $set: { savedJobs: [jobs[4]._id] },
    });

    await Application.insertMany([
      {
        jobId: jobs[0]._id,
        applicantId: demoCandidate._id,
        resumeUrl: DEMO_RESUME_URL,
        resumePublicId: "demo/sample_resume_sde",
        status: "Pending",
      },
      {
        jobId: jobs[1]._id,
        applicantId: demoCandidate._id,
        resumeUrl: DEMO_RESUME_URL,
        resumePublicId: "demo/sample_resume_frontend",
        status: "Interview",
      },
      {
        jobId: jobs[2]._id,
        applicantId: demoCandidate._id,
        resumeUrl: DEMO_RESUME_URL,
        resumePublicId: "demo/sample_resume_backend",
        status: "Accepted",
      },
    ]);

    console.log("Demo data seeded successfully:");
    console.log(
      `- Users: ${demoCandidate.email}, ${demoRecruiter.email}, ${demoAdmin.email}`
    );
    console.log(
      `- Companies: ${amazon.name} (verified), ${novaTech.name} (pending)`
    );
    console.log(`- Jobs created under Amazon: ${jobs.length}`);
    console.log("- Saved jobs for Demo Candidate: 1 (Full-Stack Intern)");
    console.log(
      "- Sample applications created for Demo Candidate: 3 (Pending, Interview, Accepted)"
    );
  } catch (error) {
    console.error("Failed to seed demo data:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDemo();
