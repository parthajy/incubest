import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { success, error, unauthorized, forbidden } from "@/lib/api";

export async function GET() {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  const startup = await prisma.startup.findUnique({
    where: { id: user.startup.id },
    include: {
      founders: true,
      teamMembers: { where: { isActive: true } },
      incubator: { select: { orgName: true } },
      cohort: { select: { name: true } },
    },
  });

  return success(startup);
}

export async function PUT(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  try {
    const body = await req.json();

    // Only allow updating specific fields
    const allowedFields = [
      "companyName", "sector", "stage", "businessModel", "foundedDate",
      "website", "city", "state", "problemStatement", "solution",
      "targetMarket", "usp", "incorporationType", "incorporationDate",
      "cinNumber", "gstNumber", "dpiitNumber", "panNumber", "logoUrl",
    ];

    const updateData: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        if (field === "foundedDate" || field === "incorporationDate") {
          updateData[field] = body[field] ? new Date(body[field]) : null;
        } else {
          updateData[field] = body[field];
        }
      }
    }

    const updated = await prisma.startup.update({
      where: { id: user.startup.id },
      data: updateData,
    });

    return success(updated);
  } catch (err: unknown) {
    console.error("Profile update error:", err);
    return error("Failed to update profile", 500);
  }
}
