import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { success, error, unauthorized, forbidden } from "@/lib/api";

export async function GET() {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  const items = await prisma.complianceItem.findMany({
    where: { startupId: user.startup.id },
    orderBy: { dueDate: "asc" },
  });

  return success(items);
}

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  try {
    const body = await req.json();

    if (body.id) {
      const item = await prisma.complianceItem.update({
        where: { id: body.id },
        data: {
          title: body.title,
          category: body.category,
          dueDate: body.dueDate ? new Date(body.dueDate) : null,
          isCompleted: body.isCompleted || false,
          completedAt: body.isCompleted ? new Date() : null,
          notes: body.notes,
        },
      });
      return success(item);
    }

    const item = await prisma.complianceItem.create({
      data: {
        startupId: user.startup.id,
        title: body.title,
        category: body.category,
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        notes: body.notes,
      },
    });

    return success(item, 201);
  } catch (err: unknown) {
    console.error("Compliance error:", err);
    return error("Failed to save compliance item", 500);
  }
}
