import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { success, error, unauthorized, forbidden } from "@/lib/api";

export async function GET() {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  const updates = await prisma.monthlyUpdate.findMany({
    where: { startupId: user.startup.id },
    orderBy: [{ year: "desc" }, { month: "desc" }],
  });

  return success(updates);
}

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== "STARTUP" || !user.startup) return forbidden();

  try {
    const body = await req.json();
    const { month, year, ...data } = body;

    if (!month || !year) {
      return error("Month and year are required");
    }

    // Upsert - update if exists, create if not
    const update = await prisma.monthlyUpdate.upsert({
      where: {
        startupId_month_year: {
          startupId: user.startup.id,
          month: Number(month),
          year: Number(year),
        },
      },
      update: {
        revenue: data.revenue != null ? Number(data.revenue) : undefined,
        newCustomers: data.newCustomers != null ? Number(data.newCustomers) : undefined,
        churnedCustomers: data.churnedCustomers != null ? Number(data.churnedCustomers) : undefined,
        totalCustomers: data.totalCustomers != null ? Number(data.totalCustomers) : undefined,
        price: data.price != null ? Number(data.price) : undefined,
        cashInBank: data.cashInBank != null ? Number(data.cashInBank) : undefined,
        monthlyBurn: data.monthlyBurn != null ? Number(data.monthlyBurn) : undefined,
        expenses: data.expenses != null ? Number(data.expenses) : undefined,
        totalEmployees: data.totalEmployees != null ? Number(data.totalEmployees) : undefined,
        newHires: data.newHires != null ? Number(data.newHires) : undefined,
        departures: data.departures != null ? Number(data.departures) : undefined,
        activeUsers: data.activeUsers != null ? Number(data.activeUsers) : undefined,
        totalUsers: data.totalUsers != null ? Number(data.totalUsers) : undefined,
        keyWins: data.keyWins,
        keyChallenges: data.keyChallenges,
        nextMonthGoals: data.nextMonthGoals,
        helpNeeded: data.helpNeeded,
      },
      create: {
        startupId: user.startup.id,
        month: Number(month),
        year: Number(year),
        revenue: Number(data.revenue || 0),
        newCustomers: Number(data.newCustomers || 0),
        churnedCustomers: Number(data.churnedCustomers || 0),
        totalCustomers: Number(data.totalCustomers || 0),
        price: Number(data.price || 0),
        cashInBank: Number(data.cashInBank || 0),
        monthlyBurn: Number(data.monthlyBurn || 0),
        expenses: Number(data.expenses || 0),
        totalEmployees: Number(data.totalEmployees || 0),
        newHires: Number(data.newHires || 0),
        departures: Number(data.departures || 0),
        activeUsers: Number(data.activeUsers || 0),
        totalUsers: Number(data.totalUsers || 0),
        keyWins: data.keyWins || "",
        keyChallenges: data.keyChallenges || "",
        nextMonthGoals: data.nextMonthGoals || "",
        helpNeeded: data.helpNeeded || "",
      },
    });

    return success(update);
  } catch (err: unknown) {
    console.error("Monthly update error:", err);
    return error("Failed to save monthly update", 500);
  }
}
