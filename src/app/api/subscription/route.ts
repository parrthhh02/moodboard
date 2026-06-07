import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-utils";
import { PRICING_PLANS } from "@/lib/constants";

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) return error;

  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    include: { subscription: true },
  });

  return NextResponse.json({
    plan: user?.subscription?.plan || "FREE",
    aiCredits: user?.aiCredits ?? 0,
    status: user?.subscription?.status || "active",
    plans: PRICING_PLANS,
  });
}

export async function POST(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { plan } = await request.json();

  if (!["FREE", "PRO", "AGENCY", "ENTERPRISE"].includes(plan)) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  const creditMap: Record<string, number> = {
    FREE: 10,
    PRO: 100,
    AGENCY: 500,
    ENTERPRISE: 9999,
  };

  await prisma.subscription.upsert({
    where: { userId: session!.user.id },
    create: {
      userId: session!.user.id,
      plan,
      status: "active",
    },
    update: { plan, status: "active" },
  });

  await prisma.user.update({
    where: { id: session!.user.id },
    data: { plan, aiCredits: creditMap[plan] },
  });

  return NextResponse.json({ plan, aiCredits: creditMap[plan] });
}
