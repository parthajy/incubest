import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { success, error, unauthorized, forbidden } from "@/lib/api";

export async function GET() {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  const pipeline = await prisma.investorPipeline.findMany({
    where: { startupId: user.startup.id },
    orderBy: { updatedAt: "desc" },
  });

  return success(pipeline);
}

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  try {
    const body = await req.json();

    if (body.id) {
      const item = await prisma.investorPipeline.update({
        where: { id: body.id },
        data: {
          investorName: body.investorName,
          investorType: body.investorType,
          contactEmail: body.contactEmail,
          stage: body.stage,
          amount: body.amount ? Number(body.amount) : null,
          notes: body.notes,
          lastContactAt: body.lastContactAt ? new Date(body.lastContactAt) : null,
          nextFollowUp: body.nextFollowUp ? new Date(body.nextFollowUp) : null,
        },
      });
      return success(item);
    }

    const item = await prisma.investorPipeline.create({
      data: {
        startupId: user.startup.id,
        investorName: body.investorName,
        investorType: body.investorType,
        contactEmail: body.contactEmail,
        stage: body.stage || "IDENTIFIED",
        amount: body.amount ? Number(body.amount) : null,
        notes: body.notes,
        lastContactAt: body.lastContactAt ? new Date(body.lastContactAt) : null,
        nextFollowUp: body.nextFollowUp ? new Date(body.nextFollowUp) : null,
      },
    });

    return success(item, 201);
  } catch (err: unknown) {
    console.error("Pipeline error:", err);
    return error("Failed to save investor pipeline entry", 500);
  }
}
