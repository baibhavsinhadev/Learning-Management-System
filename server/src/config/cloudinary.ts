import { v2 as cloudinary } from "cloudinary";

import { env } from "./env.js";

import { AppError } from "#app/lib/app-error";

const isCloudinaryConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME &&
  env.CLOUDINARY_API_KEY &&
  env.CLOUDINARY_API_SECRET,
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export function getCloudinary(): typeof cloudinary {
  if (!isCloudinaryConfigured) {
    throw AppError.serviceUnavailable("Media storage is not configured.");
  }

  return cloudinary;
}

export { isCloudinaryConfigured };
export default cloudinary;
