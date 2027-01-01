"use server";

import prisma from "../libs/prismadb";
import getCurrentUser from "./getCurrentUser";
import { isObjectId, toDate, toText } from "../libs/validation";

export interface ShiftInput {
  startTime: string;
  endTime: string;
  employees: string[];
  allDay: boolean;
  title?: string | null;
  shiftLeadId?: string | null;
}

const DEFAULT_TITLE = "Standard Shift";
const DEFAULT_ALL_DAY_TITLE = "New All Day Shift";

async function requireManager() {
  const user = await getCurrentUser();
  if (!user || user.role !== "MANAGER") throw new Error("Unauthorized");
  return user;
}

/**
 * Checks a shift before it is saved. Times are stored exactly as the browser sent
 * them, including the edges of an all-day shift, because the server does not know
 * the user's time zone.
 */
async function parseShift(data: ShiftInput, managerId: string) {
  const startTime = toDate(data.startTime);
  const endTime = toDate(data.endTime);
  if (!startTime || !endTime || endTime <= startTime) {
    throw new Error("A shift must end after it starts");
  }

  const employeeIds = [...new Set(data.employees)];
  if (!employeeIds.every(isObjectId)) throw new Error("Invalid employee");
  if (employeeIds.length > 0) {
    const owned = await prisma.employee.count({
      where: { id: { in: employeeIds }, managerId },
    });
    if (owned !== employeeIds.length) throw new Error("Invalid employee");
  }

  const allDay = data.allDay === true;
  const shiftLeadId =
    data.shiftLeadId && employeeIds.includes(data.shiftLeadId)
      ? data.shiftLeadId
      : null;

  return {
    employeeIds,
    fields: {
      startTime,
      endTime,
      allDay,
      title:
        toText(data.title) || (allDay ? DEFAULT_ALL_DAY_TITLE : DEFAULT_TITLE),
      shiftLeadId,
    },
  };
}

async function requireOwnShift(id: string, managerId: string) {
  const shift = isObjectId(id)
    ? await prisma.shift.findFirst({
        where: { id, managerId },
        select: { id: true },
      })
    : null;
  if (!shift) throw new Error("Shift not found");
}

export async function createShift(data: ShiftInput) {
  const manager = await requireManager();
  const { employeeIds, fields } = await parseShift(data, manager.id);

  const shift = await prisma.shift.create({
    data: {
      ...fields,
      managerId: manager.id,
      assignments: {
        create: employeeIds.map((employeeId) => ({ employeeId })),
      },
    },
    select: { id: true },
  });
  return shift;
}

export async function updateShift({ id, ...data }: ShiftInput & { id: string }) {
  const manager = await requireManager();
  await requireOwnShift(id, manager.id);
  const { employeeIds, fields } = await parseShift(data, manager.id);

  await prisma.shift.update({
    where: { id },
    data: {
      ...fields,
      assignments: {
        deleteMany: {},
        create: employeeIds.map((employeeId) => ({ employeeId })),
      },
    },
  });
  return { id };
}

export async function deleteShiftAction(id: string) {
  const manager = await requireManager();
  await requireOwnShift(id, manager.id);
  await prisma.shift.delete({ where: { id } });
  return { id };
}
