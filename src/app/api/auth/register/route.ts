// PUNE IN: src/app/api/auth/register/route.ts
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const fail = (message: string, status = 400) => NextResponse.json({ message }, { status });

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const get = (key: string) => String(body[key] ?? "").trim();
    const merchant = body.type === "merchant";
    if (body.acceptTerms !== true) return fail("Terms must be accepted.");
    const termsAcceptedAt = new Date();

    const company = ["companyName", "vatNumber", "phone", "county", "city", "address", "businessType", "fleetSize"];
    if (merchant && company.some((key) => !get(key))) return fail("Fill in all company details.");

    const org = {
      create: {
        name: get("companyName"),
        vatNumber: get("vatNumber"),
        phone: get("phone"),
        county: get("county"),
        city: get("city"),
        address: get("address"),
        businessType: get("businessType"),
        fleetSize: get("fleetSize"),
        isActive: false, // asteapta aprobarea
      },
    };

    // Deja logat (de ex. cu Google): adaugam firma la contul existent
    const sessionEmail = (await auth())?.user?.email;
    if (sessionEmail) {
      const me = await prisma.user.findUnique({ where: { email: sessionEmail } });
      if (!merchant || !me || me.role !== "USER" || me.organizationId) {
        return fail("This account cannot register a company.", 403);
      }
      await prisma.user.update({ where: { id: me.id }, data: { role: "ORG_ADMIN", organization: org, termsAcceptedAt } });
      return NextResponse.json({ ok: true });
    }

    const name = get("name");
    const email = get("email");
    const password = String(body.password ?? "");
    if (!name || !email || password.length < 6) return fail("Fill in all fields. Password needs 6 characters or more.");

    if (await prisma.user.findUnique({ where: { email } })) {
      return fail("This email already has an account. Sign in instead.", 409);
    }

    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await bcrypt.hash(password, 10),
        termsAcceptedAt,
        ...(merchant ? { role: "ORG_ADMIN" as const, organization: org } : {}),
      },
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    return fail("The account could not be saved. Try again.", 500);
  }
}