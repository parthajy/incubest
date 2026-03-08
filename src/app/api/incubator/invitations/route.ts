import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { success, error, unauthorized, forbidden } from "@/lib/api";
import { parse } from "csv-parse/sync";

export async function GET() {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "INCUBATOR" || !user.incubator) return forbidden();

  const invitations = await prisma.invitation.findMany({
    where: { incubatorId: user.incubator.id },
    orderBy: { createdAt: "desc" },
  });

  return success(invitations);
}

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "INCUBATOR" || !user.incubator) return forbidden();

  try {
    const contentType = req.headers.get("content-type") || "";

    let emails: string[] = [];

    if (contentType.includes("multipart/form-data")) {
      // CSV upload
      const formData = await req.formData();
      const file = formData.get("file") as File;
      if (!file) return error("No file uploaded");

      const text = await file.text();
      const records = parse(text, { columns: false, skip_empty_lines: true });

      for (const row of records) {
        // Try to find email in each row
        for (const cell of row) {
          const trimmed = (cell as string).trim().toLowerCase();
          if (trimmed.includes("@") && trimmed.includes(".")) {
            emails.push(trimmed);
          }
        }
      }
    } else {
      // JSON with email list
      const body = await req.json();
      if (body.emails && Array.isArray(body.emails)) {
        emails = body.emails.map((e: string) => e.trim().toLowerCase()).filter(Boolean);
      } else if (body.email) {
        emails = [body.email.trim().toLowerCase()];
      }
    }

    if (emails.length === 0) {
      return error("No valid emails provided");
    }

    // Check max startups limit
    const currentCount = await prisma.startup.count({
      where: { incubatorId: user.incubator.id },
    });
    const pendingCount = await prisma.invitation.count({
      where: { incubatorId: user.incubator.id, accepted: false },
    });

    if (currentCount + pendingCount + emails.length > user.incubator.maxStartups) {
      return error(`Would exceed your startup limit of ${user.incubator.maxStartups}. Current: ${currentCount}, Pending invites: ${pendingCount}`);
    }

    // De-duplicate
    const uniqueEmails = [...new Set(emails)];

    // Create invitations
    const results = [];
    for (const email of uniqueEmails) {
      // Skip if already invited or already a startup user
      const existingInvite = await prisma.invitation.findUnique({
        where: { incubatorId_email: { incubatorId: user.incubator.id, email } },
      });
      if (existingInvite) {
        results.push({ email, status: "already_invited" });
        continue;
      }

      const invitation = await prisma.invitation.create({
        data: {
          incubatorId: user.incubator.id,
          email,
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        },
      });

      // TODO: Send email via nodemailer
      results.push({ email, status: "invited", token: invitation.token });
    }

    return success({ invited: results.length, results });
  } catch (err: unknown) {
    console.error("Invitation error:", err);
    return error("Failed to send invitations", 500);
  }
}
