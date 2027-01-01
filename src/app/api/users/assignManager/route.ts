import { NextResponse } from "next/server";
import prisma from "../../../libs/prismadb";
import getCurrentUser from "@/src/app/actions/getCurrentUser";
import { isObjectId } from "@/src/app/libs/validation";

// Connects an unconnected employee account to the signed-in manager.
export async function PATCH(req: Request) {
  try {
    const manager = await getCurrentUser();
    if (!manager || manager.role !== "MANAGER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const user = isObjectId(body?.employeeId)
      ? await prisma.user.findUnique({
          where: { id: body.employeeId },
          select: { id: true, role: true, employeeManagerId: true },
        })
      : null;

    if (!user || user.role !== "EMPLOYEE") {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (user.employeeManagerId && user.employeeManagerId !== manager.id) {
      return NextResponse.json(
        { error: "This person already has a manager" },
        { status: 409 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { employeeManagerId: manager.id },
    });

    return NextResponse.json({ id: user.id });
  } catch (error) {
    console.error("Error assigning manager:", error);
    return NextResponse.json(
      { error: "Failed to assign manager" },
      { status: 500 }
    );
  }
}
