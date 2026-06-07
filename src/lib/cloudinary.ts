import { v2 as cloudinary } from "cloudinary";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export function isCloudinaryConfigured() {
  return !!(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}

function getCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  return cloudinary;
}

export async function uploadToCloudinary(
  buffer: Buffer,
  folder: string,
  filename: string
): Promise<{ url: string; publicId: string }> {
  const cld = getCloudinary();
  const base64 = `data:application/octet-stream;base64,${buffer.toString("base64")}`;

  const result = await cld.uploader.upload(base64, {
    folder: `moodboard/${folder}`,
    public_id: filename.replace(/\.[^.]+$/, ""),
    resource_type: "auto",
  });

  return { url: result.secure_url, publicId: result.public_id };
}

export async function uploadLocally(
  buffer: Buffer,
  userId: string,
  filename: string
): Promise<string> {
  const uploadDir = path.join(process.cwd(), "public", "uploads", userId);
  await mkdir(uploadDir, { recursive: true });

  const safeName = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const filePath = path.join(uploadDir, safeName);
  await writeFile(filePath, buffer);

  return `/uploads/${userId}/${safeName}`;
}

export async function uploadImage(
  buffer: Buffer,
  userId: string,
  filename: string,
  preferCloud = true
): Promise<{ url: string; storage: "cloudinary" | "local" }> {
  if (preferCloud && isCloudinaryConfigured()) {
    const { url } = await uploadToCloudinary(buffer, userId, filename);
    return { url, storage: "cloudinary" };
  }

  const url = await uploadLocally(buffer, userId, filename);
  return { url, storage: "local" };
}
