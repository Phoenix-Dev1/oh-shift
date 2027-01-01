"use server";

import prisma from "../libs/prismadb";
import getCurrentUser from "./getCurrentUser";
import { toText } from "../libs/validation";

export async function getUserSettings() {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return { businessDayStartHour: 7 };
    }

    const user = await prisma.user.findUnique({
      where: { id: currentUser.id },
      select: { businessDayStartHour: true }
    });

    return { businessDayStartHour: user?.businessDayStartHour ?? 7 };
  } catch (error: unknown) {
    console.error("Error fetching user settings", error);
    return { businessDayStartHour: 7 };
  }
}

export async function updateBusinessDayStartHour(hour: number) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      throw new Error("Unauthorized");
    }

    if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
      throw new Error("Invalid hour");
    }

    await prisma.user.update({
      where: { id: currentUser.id },
      data: { businessDayStartHour: hour }
    });

    return { success: true };
  } catch (error: unknown) {
    console.error("Error updating businessDayStartHour", error);
    throw new Error("Failed to update businessDayStartHour");
  }
}

export async function updateDisplayName(name: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) throw new Error("Unauthorized");

  const trimmed = toText(name, 60);
  if (!trimmed) throw new Error("Name is required");

  await prisma.user.update({
    where: { id: currentUser.id },
    data: { name: trimmed },
  });
  return { name: trimmed };
}
