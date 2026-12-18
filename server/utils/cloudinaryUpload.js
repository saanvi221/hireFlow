import { getCloudinary } from "../config/cloudinary.js";

/**
 * Upload an in-memory file buffer to Cloudinary via upload_stream.
 */
const uploadBuffer = (buffer, options) => {
  const cloudinary = getCloudinary();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) {
        return reject(error);
      }
      resolve(result);
    });

    stream.end(buffer);
  });
};

/**
 * Upload a company logo image buffer to Cloudinary.
 */
export const uploadCompanyLogo = async (buffer) => {
  const result = await uploadBuffer(buffer, {
    folder: "hireflow/logos",
    resource_type: "image",
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
};

/**
 * Upload a candidate PDF resume buffer to Cloudinary as a raw PDF asset.
 */
export const uploadResumePdf = async (buffer) => {
  const result = await uploadBuffer(buffer, {
    folder: "hireflow/resumes",
    resource_type: "raw",
    public_id: `resume_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.pdf`,
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
};

/**
 * Delete a file from Cloudinary by public_id (ignores demo/empty IDs).
 */
export const deleteFromCloudinary = async (publicId, resourceType = "image") => {
  if (!publicId || publicId.startsWith("demo/")) {
    return null;
  }

  try {
    const cloudinary = getCloudinary();
    return await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (error) {
    console.warn(`[Cloudinary Warning] Failed to delete "${publicId}": ${error.message}`);
    return null;
  }
};
