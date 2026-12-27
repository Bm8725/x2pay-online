import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const body = await req.json();

    await prisma.contactMessage.create({
      data: {
        topic: body.topic || "other",
        name: body.name,
        email: body.email,
        phone: body.phone || "",
        company: body.company || null,
        message: body.message,
        locale: body.locale || "ro",
      },
    });

    const isEn = body.locale === "en";

    // Email către CLIENT
    await resend.emails.send({
      from: "x2pay <noreply@x2pay.online>",
      to: body.email,
      subject: isEn ? "We received your message - x2pay" : "Am primit mesajul tău - x2pay",
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; background: #fff; border-radius: 16px; overflow: hidden; border: 1px solid #fed7aa;">
          <div style="background: linear-gradient(135deg, #ea580c, #f97316); padding: 32px 24px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 700;">x2pay</h1>
          </div>
          <div style="padding: 32px 24px;">
            <h2 style="color: #1f2937; margin: 0 0 16px; font-size: 20px;">
              ${isEn ? `Hi ${body.name},` : `Bună ${body.name},`}
            </h2>
            <p style="color: #4b5563; line-height: 1.6; margin: 0 0 16px;">
              ${isEn 
                ? "We've received your message. Our team will get back to you shortly."
                : "Am primit mesajul tău. Echipa noastră te va contacta în curând."}
            </p>
            <div style="background: #fff7ed; border-radius: 12px; padding: 16px; margin: 24px 0;">
              <p style="margin: 0; color: #9a3412; font-size: 14px;">
                ${isEn ? "Topic" : "Subiect"}: <strong>${body.topic}</strong>
              </p>
            </div>
            <p style="color: #6b7280; font-size: 14px; margin: 24px 0 0;">
              ${isEn ? "The x2pay team" : "Echipa x2pay"}
            </p>
          </div>
          <div style="background: #fafafa; padding: 16px 24px; text-align: center; border-top: 1px solid #f3f4f6;">
            <p style="margin: 0; color: #9ca3af; font-size: 12px;">x2pay.online</p>
          </div>
        </div>
      `,
    });

    // Email către ADMIN
    await resend.emails.send({
      from: "x2pay <noreply@x2pay.online>",
      to: process.env.CONTACT_EMAIL!,
      subject: `🔔 Contact: ${body.topic} — ${body.name}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; background: #fff; border-radius: 16px; overflow: hidden; border: 1px solid #e5e7eb;">
          <div style="background: #1f2937; padding: 24px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 18px;">Mesaj nou de contact</h1>
          </div>
          <div style="padding: 24px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 8px 0; color: #6b7280; width: 100px;">Nume</td><td style="padding: 8px 0; font-weight: 600;">${body.name}</td></tr>
              <tr><td style="padding: 8px 0; color: #6b7280;">Email</td><td style="padding: 8px 0;"><a href="mailto:${body.email}" style="color: #ea580c;">${body.email}</a></td></tr>
              <tr><td style="padding: 8px 0; color: #6b7280;">Telefon</td><td style="padding: 8px 0;">${body.phone || "—"}</td></tr>
              <tr><td style="padding: 8px 0; color: #6b7280;">Companie</td><td style="padding: 8px 0;">${body.company || "—"}</td></tr>
              <tr><td style="padding: 8px 0; color: #6b7280;">Subiect</td><td style="padding: 8px 0;"><span style="background: #fff7ed; color: #ea580c; padding: 4px 10px; border-radius: 999px; font-size: 13px; font-weight: 600;">${body.topic}</span></td></tr>
            </table>
            <div style="margin-top: 20px; padding: 16px; background: #f9fafb; border-radius: 12px; border-left: 3px solid #ea580c;">
              <p style="margin: 0; color: #374151; line-height: 1.6; white-space: pre-line;">${body.message}</p>
            </div>
          </div>
        </div>
      `,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("CONTACT ERROR:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}