import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-utils";
import { uploadImage, isCloudinaryConfigured } from "@/lib/cloudinary";
import { getPlanLimits } from "@/lib/plans";
import { prisma } from "@/lib/prisma";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    include: { subscription: true },
  });

  const plan = user?.subscription?.plan || user?.plan || "FREE";

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const boardId = formData.get("boardId") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only images are allowed" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File too large (max 10MB)" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const preferCloud = getPlanLimits(plan).cloudStorage as boolean;

    const { url, storage } = await uploadImage(
      buffer,
      session!.user.id,
      file.name,
      preferCloud || isCloudinaryConfigured()
    );

    if (boardId) {
      await prisma.analyticsEvent.create({
        data: {
          userId: session!.user.id,
          event: "asset_uploaded",
          metadata: JSON.stringify({ boardId, storage, filename: file.name }),
        },
      });
    }

    return NextResponse.json({
      url,
      storage,
      cloudinaryEnabled: isCloudinaryConfigured(),
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    cloudinaryEnabled: isCloudinaryConfigured(),
    maxFileSize: MAX_FILE_SIZE,
  });
}
