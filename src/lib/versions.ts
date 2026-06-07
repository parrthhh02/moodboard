import { prisma } from "@/lib/prisma";
import { getPlanLimits } from "@/lib/plans";

export async function createBoardVersion(
  boardId: string,
  userId: string,
  title: string,
  canvasData: string,
  label?: string
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { subscription: true },
  });

  const plan = user?.subscription?.plan || user?.plan || "FREE";
  const limits = getPlanLimits(plan);

  if (!limits.versionHistory) {
    return null;
  }

  const lastVersion = await prisma.boardVersion.findFirst({
    where: { boardId },
    orderBy: { versionNum: "desc" },
  });

  const versionNum = (lastVersion?.versionNum ?? 0) + 1;

  const version = await prisma.boardVersion.create({
    data: {
      boardId,
      versionNum,
      title,
      canvasData,
      createdBy: userId,
      label: label || `Version ${versionNum}`,
    },
  });

  const maxVersions = limits.maxVersions as number;
  if (Number.isFinite(maxVersions)) {
    const allVersions = await prisma.boardVersion.findMany({
      where: { boardId },
      orderBy: { versionNum: "desc" },
      select: { id: true },
    });

    if (allVersions.length > maxVersions) {
      const toDelete = allVersions.slice(maxVersions).map((v) => v.id);
      await prisma.boardVersion.deleteMany({
        where: { id: { in: toDelete } },
      });
    }
  }

  return version;
}

export async function getBoardVersions(boardId: string, userId: string) {
  const board = await prisma.board.findFirst({
    where: { id: boardId, userId },
  });
  if (!board) return null;

  return prisma.boardVersion.findMany({
    where: { boardId },
    orderBy: { versionNum: "desc" },
    select: {
      id: true,
      versionNum: true,
      title: true,
      label: true,
      createdAt: true,
    },
  });
}
