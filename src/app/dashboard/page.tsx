import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardClient } from "@/components/dashboard/dashboard-client";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { subscription: true },
  });

  const boards = await prisma.board.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      thumbnail: true,
      updatedAt: true,
    },
  });

  return (
    <DashboardClient
      boards={boards.map((b) => ({
        ...b,
        updatedAt: b.updatedAt.toISOString(),
      }))}
      userName={user?.name || session.user.email || "User"}
      aiCredits={user?.aiCredits ?? 0}
      plan={user?.subscription?.plan || "FREE"}
    />
  );
}
