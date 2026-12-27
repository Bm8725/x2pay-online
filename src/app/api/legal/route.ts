import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const locale = searchParams.get("locale") || "ro";

  const docs = await prisma.legalDocument.findMany({
    where: { locale },
    orderBy: { slug: "asc" },
  });

  return NextResponse.json({ docs });
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "SUPER_ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { slug, locale, title, content } = body;

    if (!slug || !locale || !title?.trim() || !content?.trim()) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const saved = await prisma.legalDocument.upsert({
      where: {
        slug_locale: {
          slug: String(slug),
          locale: String(locale),
        },
      },
      update: {
        title: String(title).trim(),
        content: String(content).trim(),
      },
      create: {
        slug: String(slug),
        locale: String(locale),
        title: String(title).trim(),
        content: String(content).trim(),
      },
    });

    return NextResponse.json({ ok: true, doc: saved });
  } catch (err) {
    console.error("Legal API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}