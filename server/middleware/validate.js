export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const field = firstIssue?.path?.join(".");
    const message = field
      ? `${field}: ${firstIssue.message}`
      : firstIssue?.message || "Invalid input data";

    return res.status(400).json({
      success: false,
      message,
    });
  }

  // Replace req.body with Zod-parsed data to strip unexpected/malicious fields
  req.body = result.data;
  next();
};
