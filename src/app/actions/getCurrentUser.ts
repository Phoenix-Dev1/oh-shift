import "server-only";
import { cache } from "react";
import prisma from "../libs/prismadb";
import getSession from "./getSession";

/**
 * The signed-in user, or null when nobody is signed in. Database errors are thrown
 * on purpose: hiding them made a short outage look like a lost account.
 *
 * Pages that get null send people to the sign-out page, not to "/": a session whose
 * account was deleted would bounce between "/" and "/calendar" forever.
 */
const getCurrentUser = cache(async () => {
  const session = await getSession();
  if (!session?.user?.email) return null;

  return prisma.user.findUnique({
    where: { email: session.user.email },
    omit: { hashedPassword: true },
  });
});

export default getCurrentUser;
