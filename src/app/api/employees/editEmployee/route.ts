import { NextResponse } from "next/server";
import prisma from "@/src/app/libs/prismadb";
import getCurrentUser from "@/src/app/actions/getCurrentUser";
import { isObjectId, toText } from "@/src/app/libs/validation";

export async function PATCH(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "MANAGER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    if (!body || !body.id) {
      return NextResponse.json(
        { error: "Employee ID is required" },
        { status: 400 }
      );
    }

    const { id } = body;
    const name = toText(body.name);
    const position = toText(body.position);
    const phone = toText(body.phone, 40);

    if (!name || !position) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const owned = isObjectId(id)
      ? await prisma.employee.findFirst({
          where: { id, managerId: currentUser.id },
          select: { id: true },
        })
      : null;
    if (!owned) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    const updatedEmployee = await prisma.employee.update({
      where: { id },
      data: { name, position, phone },
    });

    return NextResponse.json(updatedEmployee, { status: 200 });
  } catch (error) {
    console.error("Error updating employee:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
