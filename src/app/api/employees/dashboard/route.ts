import { NextResponse, NextRequest } from "next/server";
import prisma from "../../../libs/prismadb";
import getCurrentUser from "../../../actions/getCurrentUser";
import { readPeriod } from "../../../libs/validation";

const HOUR_MS = 60 * 60 * 1000;

// Shift count and hours per employee, for shifts that start inside the period.
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "MANAGER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const period = readPeriod(request.nextUrl.searchParams);
    if (!period) {
      return NextResponse.json({ error: "Invalid period" }, { status: 400 });
    }

    const employees = await prisma.employee.findMany({
      where: { managerId: currentUser.id },
      select: {
        id: true,
        name: true,
        shifts: {
          where: { shift: { startTime: { gte: period.start, lt: period.end } } },
          select: { shift: { select: { startTime: true, endTime: true } } },
        },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(
      employees.map(({ id, name, shifts }) => ({
        id,
        name,
        shiftCount: shifts.length,
        totalHours: shifts.reduce(
          (sum, { shift }) =>
            sum +
            (shift.endTime.getTime() - shift.startTime.getTime()) / HOUR_MS,
          0
        ),
      }))
    );
  } catch (error) {
    console.error("Error fetching employee totals:", error);
    return NextResponse.json({ error: "Failed to load totals" }, { status: 500 });
  }
}
