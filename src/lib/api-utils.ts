import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    return { session: null, error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { session, error: null };
}

export function parseCanvasData(data: string | null | undefined) {
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}
