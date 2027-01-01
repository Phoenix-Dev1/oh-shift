// src\app\api\employees\shifts\route

import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../app/libs/prismadb";
import getCurrentUser from "../../../../app/actions/getCurrentUser";
import { readPeriod } from "../../../../app/libs/validation";

export async function GET(req: NextRequest) {
  try {
    // Get current user
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "EMPLOYEE") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Find the employee entry for the user
    const employeeUserAssignment =
      await prisma.employeeUserAssignment.findUnique({
        where: { userId: currentUser.id },
        include: { employee: true },
      });

    if (!employeeUserAssignment || !employeeUserAssignment.employee) {
      return NextResponse.json(
        { error: "Employee record not found" },
        { status: 404 }
      );
    }

    const employee = employeeUserAssignment.employee;

    const period = readPeriod(req.nextUrl.searchParams);

    let shiftSummary = null;
    if (period) {
      const shifts = await prisma.shift.findMany({
        where: {
          assignments: { some: { employeeId: employee.id } },
          startTime: { gte: period.start, lt: period.end },
        },
      });

      // Calculate total shifts and hours worked
      const totalShifts = shifts.length;
      const totalHours = shifts.reduce((sum, shift) => {
        const duration =
          (new Date(shift.endTime).getTime() -
            new Date(shift.startTime).getTime()) /
          (1000 * 3600);
        return sum + duration;
      }, 0);

      shiftSummary = { totalShifts, totalHours };
    }

    // Fetch upcoming 10 shifts for the employee
    const upcomingShifts = await prisma.shift.findMany({
      where: {
        assignments: {
          some: {
            employeeId: employee.id,
          },
        },
        endTime: { gte: new Date() }, // Current and future shifts
      },
      orderBy: { startTime: "asc" },
      take: 10, // Limit to next 10 shifts
    });

    return NextResponse.json({
      employee,
      upcomingShifts,
      shiftSummary,
    });
  } catch (error) {
    console.error("Error fetching employee shifts:", error);
    return NextResponse.json(
      { error: "Failed to fetch employee shifts" },
      { status: 500 }
    );
  }
}
