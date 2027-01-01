import { NextRequest, NextResponse } from "next/server";
import prisma from "../../libs/prismadb";
import getCurrentUser from "../../actions/getCurrentUser";
import { toText } from "../../libs/validation";

/**
 * People connected to this manager. With `?email=`, also the one unconnected person
 * with exactly that address, so a manager can add someone they know without being
 * shown everyone who has an account.
 */
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "MANAGER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const email = toText(request.nextUrl.searchParams.get("email"), 254);

    const users = await prisma.user.findMany({
      where: {
        role: "EMPLOYEE",
        OR: [
          { employeeManagerId: currentUser.id },
          ...(email
            ? [
                {
                  email: { equals: email, mode: "insensitive" as const },
                  OR: [
                    { employeeManagerId: null },
                    { employeeManagerId: { isSet: false } },
                  ],
                },
              ]
            : []),
        ],
      },
      select: { id: true, name: true, email: true, employeeManagerId: true },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ error: "Failed to load users" }, { status: 500 });
  }
}
