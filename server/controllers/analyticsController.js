import Company from "../models/Company.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import User from "../models/User.js";

const ALL_STATUSES = ["Pending", "In Review", "Interview", "Accepted", "Rejected"];
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const buildStatusBreakdown = (aggregationRows) => {
  const countMap = new Map(aggregationRows.map((row) => [row._id, row.count]));
  return ALL_STATUSES.map((status) => ({
    status,
    count: countMap.get(status) || 0,
  }));
};

/**
 * GET /api/analytics/recruiter
 * MongoDB Aggregation analytics scoped strictly to the authenticated recruiter's jobs.
 */
export const getRecruiterAnalytics = async (req, res, next) => {
  try {
    const recruiterId = req.user._id;

    const [totalCompanies, jobStatsAgg, statusAgg, applicantsPerJob] = await Promise.all([
      Company.countDocuments({ ownerId: recruiterId }),
      Job.aggregate([
        { $match: { postedBy: recruiterId } },
        {
          $group: {
            _id: null,
            totalJobs: { $sum: 1 },
            openJobs: {
              $sum: { $cond: [{ $eq: ["$status", "Open"] }, 1, 0] },
            },
          },
        },
      ]),
      Application.aggregate([
        {
          $lookup: {
            from: "jobs",
            localField: "jobId",
            foreignField: "_id",
            as: "job",
          },
        },
        { $unwind: "$job" },
        { $match: { "job.postedBy": recruiterId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Job.aggregate([
        { $match: { postedBy: recruiterId } },
        {
          $lookup: {
            from: "applications",
            localField: "_id",
            foreignField: "jobId",
            as: "applications",
          },
        },
        {
          $project: {
            _id: 0,
            jobTitle: "$title",
            applicants: { $size: "$applications" },
          },
        },
        { $sort: { applicants: -1, jobTitle: 1 } },
      ]),
    ]);

    const jobStats = jobStatsAgg[0] || { totalJobs: 0, openJobs: 0 };
    const statusBreakdown = buildStatusBreakdown(statusAgg);
    const totalApplications = statusBreakdown.reduce((sum, item) => sum + item.count, 0);
    const acceptedCount =
      statusBreakdown.find((item) => item.status === "Accepted")?.count || 0;
    const acceptanceRate =
      totalApplications > 0 ? Number(((acceptedCount / totalApplications) * 100).toFixed(1)) : 0;

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalCompanies,
          totalJobs: jobStats.totalJobs,
          openJobs: jobStats.openJobs,
          totalApplications,
          acceptedCount,
          acceptanceRate,
        },
        statusBreakdown,
        applicantsPerJob,
      },
      message: "Recruiter analytics fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/admin
 * Platform-wide MongoDB Aggregation analytics for Super Admin dashboard.
 */
export const getAdminAnalytics = async (req, res, next) => {
  try {
    const now = new Date();
    const sixMonthsStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));

    const [userRoleAgg, companyAgg, totalJobs, appFacet] = await Promise.all([
      User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
      Company.aggregate([{ $group: { _id: "$isVerified", count: { $sum: 1 } } }]),
      Job.countDocuments(),
      Application.aggregate([
        {
          $facet: {
            statusCounts: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
            monthlyCounts: [
              { $match: { createdAt: { $gte: sixMonthsStart } } },
              {
                $group: {
                  _id: {
                    year: { $year: "$createdAt" },
                    month: { $month: "$createdAt" },
                  },
                  count: { $sum: 1 },
                },
              },
            ],
          },
        },
      ]),
    ]);

    const roleMap = new Map(userRoleAgg.map((row) => [row._id, row.count]));
    const totalCandidates = roleMap.get("candidate") || 0;
    const totalRecruiters = roleMap.get("recruiter") || 0;
    const totalUsers = userRoleAgg.reduce((sum, row) => sum + row.count, 0);

    const verifiedCompanies = companyAgg.find((row) => row._id === true)?.count || 0;
    const pendingCompanies = companyAgg.find((row) => row._id === false)?.count || 0;
    const totalCompanies = verifiedCompanies + pendingCompanies;

    const facetData = appFacet[0] || { statusCounts: [], monthlyCounts: [] };
    const statusBreakdown = buildStatusBreakdown(facetData.statusCounts);
    const totalApplications = statusBreakdown.reduce((sum, item) => sum + item.count, 0);

    const monthlyMap = new Map(
      facetData.monthlyCounts.map((row) => [`${row._id.year}-${row._id.month}`, row.count])
    );

    const monthlyTrends = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
      const year = date.getUTCFullYear();
      const monthIndex = date.getUTCMonth();
      const key = `${year}-${monthIndex + 1}`;
      monthlyTrends.push({
        month: `${MONTH_NAMES[monthIndex]} ${year}`,
        count: monthlyMap.get(key) || 0,
      });
    }

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalUsers,
          totalCandidates,
          totalRecruiters,
          totalCompanies,
          verifiedCompanies,
          pendingCompanies,
          totalJobs,
          totalApplications,
        },
        statusBreakdown,
        monthlyTrends,
      },
      message: "Admin analytics fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};
