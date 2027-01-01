"use server";

import prisma from "../libs/prismadb";
import getCurrentUser from "./getCurrentUser";
import getWorkplace from "./getWorkplace";
import { placeOf } from "../libs/places";
import { toText } from "../libs/validation";

export async function getUserSettings() {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return { businessDayStartHour: 7, city: null };
    }

    return {
      businessDayStartHour: currentUser.businessDayStartHour ?? 7,
      city: await getWorkplace(currentUser),
    };
  } catch (error: unknown) {
    console.error("Error fetching user settings", error);
    return { businessDayStartHour: 7, city: null };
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

export async function updateCity(city: string) {
  const currentUser = await getCurrentUser();
  if (currentUser?.role !== "MANAGER") throw new Error("Unauthorized");
  if (!placeOf(city)) throw new Error("Unknown city");

  await prisma.user.update({ where: { id: currentUser.id }, data: { city } });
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
