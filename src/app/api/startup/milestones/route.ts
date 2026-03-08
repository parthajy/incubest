import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { success, error, unauthorized, forbidden } from "@/lib/api";

export async function GET() {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  const milestones = await prisma.milestone.findMany({
    where: { startupId: user.startup.id },
    orderBy: { targetDate: "asc" },
  });

  return success(milestones);
}

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  try {
    const body = await req.json();

    if (body.id) {
      // Update existing
      const milestone = await prisma.milestone.update({
        where: { id: body.id },
        data: {
          title: body.title,
          description: body.description,
          targetDate: body.targetDate ? new Date(body.targetDate) : null,
          isCompleted: body.isCompleted || false,
          completedAt: body.isCompleted ? new Date() : null,
        },
      });
      return success(milestone);
    }

    const milestone = await prisma.milestone.create({
      data: {
        startupId: user.startup.id,
        title: body.title,
        description: body.description,
        targetDate: body.targetDate ? new Date(body.targetDate) : null,
      },
    });

    return success(milestone, 201);
  } catch (err: unknown) {
    console.error("Milestone error:", err);
    return error("Failed to save milestone", 500);
  }
}
