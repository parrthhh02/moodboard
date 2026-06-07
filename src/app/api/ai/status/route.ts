import { NextResponse } from "next/server";
import { getActiveProvider } from "@/lib/ai-provider";
import { isCloudinaryConfigured } from "@/lib/cloudinary";

export async function GET() {
  return NextResponse.json({
    provider: getActiveProvider(),
    openai: !!process.env.OPENAI_API_KEY,
    gemini: !!process.env.GEMINI_API_KEY,
    cloudinary: isCloudinaryConfigured(),
  });
}
