import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { success, error, unauthorized, forbidden } from "@/lib/api";

export async function GET() {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  const [founders, members] = await Promise.all([
    prisma.founder.findMany({ where: { startupId: user.startup.id } }),
    prisma.teamMember.findMany({ where: { startupId: user.startup.id }, orderBy: { joinDate: "desc" } }),
  ]);

  return success({ founders, members });
}

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  try {
    const body = await req.json();

    if (body.type === "founder") {
      const founder = await prisma.founder.create({
        data: {
          startupId: user.startup.id,
          name: body.name,
          email: body.email,
          phone: body.phone,
          role: body.role,
          linkedIn: body.linkedIn,
          bio: body.bio,
        },
      });
      return success(founder, 201);
    }

    const member = await prisma.teamMember.create({
      data: {
        startupId: user.startup.id,
        name: body.name,
        email: body.email,
        role: body.role,
        department: body.department,
        joinDate: body.joinDate ? new Date(body.joinDate) : null,
        salary: body.salary ? Number(body.salary) : null,
        equity: body.equity ? Number(body.equity) : null,
      },
    });
    return success(member, 201);
  } catch (err: unknown) {
    console.error("Team error:", err);
    return error("Failed to add team member", 500);
  }
}
