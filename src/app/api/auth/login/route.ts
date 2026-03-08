import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPassword, createSession, setSessionCookie } from "@/lib/auth";
import { success, error } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return error("Email and password are required");
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { incubator: true, startup: true },
    });

    if (!user || !user.isActive) {
      return error("Invalid email or password", 401);
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return error("Invalid email or password", 401);
    }

    const token = await createSession(user.id);
    await setSessionCookie(token);

    return success({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      incubator: user.incubator ? { id: user.incubator.id, orgName: user.incubator.orgName } : null,
      startup: user.startup ? { id: user.startup.id, companyName: user.startup.companyName } : null,
    });
  } catch (err: unknown) {
    console.error("Login error:", err);
    return error("Login failed", 500);
  }
}
