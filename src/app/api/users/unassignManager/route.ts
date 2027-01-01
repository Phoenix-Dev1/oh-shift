import { NextResponse } from "next/server";
import prisma from "../../../libs/prismadb";
import getCurrentUser from "@/src/app/actions/getCurrentUser";
import { isObjectId } from "@/src/app/libs/validation";

// Disconnects one of the signed-in manager's own people.
export async function PATCH(req: Request) {
  try {
    const manager = await getCurrentUser();
    if (!manager || manager.role !== "MANAGER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const user = isObjectId(body?.employeeId)
      ? await prisma.user.findFirst({
          where: { id: body.employeeId, employeeManagerId: manager.id },
          select: { id: true },
        })
      : null;
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Also drop the link to an employee profile, or the next manager can't add them.
    await prisma.$transaction([
      prisma.employeeUserAssignment.deleteMany({
        where: { userId: user.id, employee: { managerId: manager.id } },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { employeeManagerId: null },
      }),
    ]);

    return NextResponse.json({ id: user.id });
  } catch (error) {
    console.error("Error unassigning manager:", error);
    return NextResponse.json(
      { error: "Failed to unassign manager" },
      { status: 500 }
    );
  }
}
