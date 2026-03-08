import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, createSession, setSessionCookie } from "@/lib/auth";
import { success, error } from "@/lib/api";
import { UserRole } from "@/generated/prisma/client";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, name, role, orgName, inviteToken } = body;

    if (!email || !password || !name) {
      return error("Email, password, and name are required");
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return error("Email already registered");
    }

    const passwordHash = await hashPassword(password);

    // Determine role
    let userRole: UserRole = UserRole.STARTUP;
    let incubatorId: string | undefined;

    if (role === "INCUBATOR") {
      if (!orgName) return error("Organization name is required for incubators");
      userRole = UserRole.INCUBATOR;
    }

    // Check invite token
    if (inviteToken) {
      const invitation = await prisma.invitation.findUnique({
        where: { token: inviteToken },
        include: { incubator: true },
      });

      if (!invitation || invitation.accepted || invitation.expiresAt < new Date()) {
        return error("Invalid or expired invitation");
      }

      if (invitation.email !== email) {
        return error("This invitation was sent to a different email");
      }

      incubatorId = invitation.incubatorId;
      userRole = UserRole.STARTUP;

      await prisma.invitation.update({
        where: { id: invitation.id },
        data: { accepted: true },
      });
    }

    // Create user + role-specific profile in transaction
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: { email, passwordHash, name, role: userRole },
      });

      if (userRole === UserRole.INCUBATOR) {
        await tx.incubator.create({
          data: {
            userId: newUser.id,
            orgName: orgName || name,
            trialEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          },
        });
      }

      if (userRole === UserRole.STARTUP) {
        await tx.startup.create({
          data: {
            userId: newUser.id,
            companyName: orgName || name,
            incubatorId: incubatorId || undefined,
            isIndependent: !incubatorId,
            trialEndsAt: incubatorId ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
        });
      }

      return newUser;
    });

    const token = await createSession(user.id);
    await setSessionCookie(token);

    return success({ id: user.id, email: user.email, role: user.role }, 201);
  } catch (err: unknown) {
    console.error("Register error:", err);
    return error("Registration failed", 500);
  }
}
