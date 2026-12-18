const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const sendApplicationStatusEmail = async ({
  to,
  candidateName,
  jobTitle,
  companyName,
  status,
  interviewLink = "",
  interviewDate = null,
  recruiterFeedback = "",
}) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "HireFlow";

  if (!apiKey || !senderEmail || !to) {
    return {
      sent: false,
      reason: "Missing BREVO_API_KEY, BREVO_SENDER_EMAIL, or recipient email",
    };
  }

  const safeName = escapeHtml(candidateName || "Candidate");
  const safeJob = escapeHtml(jobTitle || "the role");
  const safeCompany = escapeHtml(companyName || "the company");
  const safeStatus = escapeHtml(status);
  const safeFeedback = escapeHtml(recruiterFeedback);
  const safeLink = escapeHtml(interviewLink);

  const formattedDate = interviewDate
    ? new Date(interviewDate).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "";

  const interviewBlock =
    interviewLink || formattedDate
      ? `
      <div style="margin:18px 0;padding:14px 16px;background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;">
        <p style="margin:0 0 6px;font-weight:600;color:#312e81;">Interview Details</p>
        ${
          formattedDate
            ? `<p style="margin:0 0 8px;color:#334155;font-size:14px;"><strong>Scheduled For:</strong> ${escapeHtml(formattedDate)}</p>`
            : ""
        }
        ${
          safeLink
            ? `<a href="${safeLink}" style="display:inline-block;padding:10px 16px;background:#4f46e5;color:#ffffff;text-decoration:none;border-radius:8px;font-size:14px;font-weight:600;">Join Interview Meeting</a>`
            : ""
        }
      </div>`
      : "";

  const feedbackBlock = safeFeedback
    ? `
      <div style="margin:18px 0;padding:14px 16px;background:#f8fafc;border-left:4px solid #6366f1;border-radius:6px;">
        <p style="margin:0 0 4px;font-weight:600;color:#0f172a;font-size:14px;">Recruiter Note</p>
        <p style="margin:0;color:#475569;font-size:14px;white-space:pre-line;">${safeFeedback}</p>
      </div>`
      : "";

  const htmlContent = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;">
      <h2 style="margin:0 0 12px;color:#4f46e5;">HireFlow Application Update</h2>
      <p style="font-size:15px;line-height:1.6;">Hi ${safeName},</p>
      <p style="font-size:15px;line-height:1.6;">
        Your application for <strong>${safeJob}</strong> at <strong>${safeCompany}</strong> has been updated to:
        <strong style="color:#4f46e5;">${safeStatus}</strong>.
      </p>
      ${interviewBlock}
      ${feedbackBlock}
      <p style="margin-top:24px;font-size:13px;color:#64748b;">
        Log in to HireFlow anytime to view your full application history.
      </p>
    </div>
  `;

  try {
    const response = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: to, name: candidateName || "Candidate" }],
        subject: `HireFlow Update: ${status} — ${jobTitle} at ${companyName}`,
        htmlContent,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const reason = data?.message || `Brevo API error (${response.status})`;
      console.warn("[Email Warning]", reason);
      return { sent: false, reason };
    }

    return { sent: true, id: data?.messageId || null };
  } catch (err) {
    console.warn("[Email Warning]", err.message);
    return { sent: false, reason: err.message };
  }
};
