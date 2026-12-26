import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { name, email, password, type, companyName, vatNumber } = await req.json();

    if (!name || !email || typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { message: "Fill in all fields. Password needs 6 characters or more." },
        { status: 400 }
      );
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json(
        { message: "This email already has an account. Sign in instead." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    if (type === "merchant") {
      if (!companyName) {
        return NextResponse.json(
          { message: "Company name is required for merchant accounts." },
          { status: 400 }
        );
      }

      const org = await prisma.organization.create({
        data: {
          name: companyName,
          vatNumber: vatNumber || null,
        },
      });

      await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: "ORG_ADMIN",
          organizationId: org.id,
        },
      });
    } else {
      await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: "USER",
        },
      });
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    return NextResponse.json(
      { message: "The account could not be saved. Try again." },
      { status: 500 }
    );
  }
}