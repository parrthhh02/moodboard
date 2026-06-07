import { NextResponse } from "next/server";
import { requireAuth, parseCanvasData } from "@/lib/api-utils";
import { getBoardVersions } from "@/lib/versions";
import { prisma } from "@/lib/prisma";
import { getPlanLimits } from "@/lib/plans";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;
  const versions = await getBoardVersions(id, session!.user.id);

  if (versions === null) {
    return NextResponse.json({ error: "Board not found" }, { status: 404 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    include: { subscription: true },
  });
  const plan = user?.subscription?.plan || user?.plan || "FREE";

  return NextResponse.json({
    versions,
    versionHistoryEnabled: getPlanLimits(plan).versionHistory,
    plan,
  });
}

export async function POST(request: Request, { params }: RouteParams) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;
  const { versionId } = await request.json();

  if (!versionId) {
    return NextResponse.json({ error: "versionId required" }, { status: 400 });
  }

  const board = await prisma.board.findFirst({
    where: { id, userId: session!.user.id },
  });

  if (!board) {
    return NextResponse.json({ error: "Board not found" }, { status: 404 });
  }

  const version = await prisma.boardVersion.findFirst({
    where: { id: versionId, boardId: id },
  });

  if (!version) {
    return NextResponse.json({ error: "Version not found" }, { status: 404 });
  }

  const updated = await prisma.board.update({
    where: { id },
    data: {
      title: version.title,
      canvasData: version.canvasData,
    },
  });

  await prisma.analyticsEvent.create({
    data: {
      userId: session!.user.id,
      event: "version_restored",
      metadata: JSON.stringify({ boardId: id, versionId, versionNum: version.versionNum }),
    },
  });

  return NextResponse.json({
    ...updated,
    assets: parseCanvasData(updated.canvasData),
    restoredVersion: version.versionNum,
  });
}
