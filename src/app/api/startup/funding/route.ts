import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { success, error, unauthorized, forbidden } from "@/lib/api";

export async function GET() {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  const rounds = await prisma.fundingRound.findMany({
    where: { startupId: user.startup.id },
    orderBy: { date: "desc" },
  });

  return success(rounds);
}

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  try {
    const body = await req.json();
    const round = await prisma.fundingRound.create({
      data: {
        startupId: user.startup.id,
        type: body.type,
        amount: Number(body.amount),
        currency: body.currency || "INR",
        date: body.date ? new Date(body.date) : null,
        investors: body.investors,
        notes: body.notes,
      },
    });

    return success(round, 201);
  } catch (err: unknown) {
    console.error("Funding error:", err);
    return error("Failed to add funding round", 500);
  }
}
