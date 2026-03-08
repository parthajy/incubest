import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { success, error } from "@/lib/api";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) return error("Token is required");

  const invitation = await prisma.invitation.findUnique({
    where: { token },
    include: { incubator: { select: { orgName: true } } },
  });

  if (!invitation) return error("Invalid invitation", 404);
  if (invitation.accepted) return error("Invitation already used");
  if (invitation.expiresAt < new Date()) return error("Invitation expired");

  return success({
    email: invitation.email,
    incubatorName: invitation.incubator.orgName,
  });
}
