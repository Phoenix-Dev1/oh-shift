import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import prisma from "../../libs/prismadb";
import { toText } from "../../libs/validation";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const email = toText(body?.email, 254).toLowerCase();
    const name = toText(body?.name, 60);
    const password = typeof body?.password === "string" ? body.password : "";

    if (!name || !EMAIL.test(email)) {
      return NextResponse.json(
        { error: "Enter your name and a valid email address." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Use a password of at least 8 characters." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { error: "This email already has an account. Sign in instead." },
        { status: 409 }
      );
    }

    const user = await prisma.user.create({
      data: { email, name, hashedPassword: await bcrypt.hash(password, 12) },
      select: { id: true, email: true, name: true },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    console.error("Error registering user:", error);
    return NextResponse.json(
      { error: "Registration failed. Try again." },
      { status: 500 }
    );
  }
}
