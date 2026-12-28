import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const PAYMENT_LABELS: Record<string, Record<string, string>> = {
  CARD: { ro: "Card online (Viva.com)", en: "Online Card (Viva.com)", hu: "Online bankkártya (Viva.com)" },
  BANK_TRANSFER: { ro: "Ordin de plată (Transfer B2B)", en: "Bank Transfer (B2B)", hu: "Banki átutalás (B2B)" },
  CASH_ON_DELIVERY: { ro: "Plată la livrare (Ramburs)", en: "Cash on Delivery", hu: "Utánvétes fizetés" },
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      customerName,
      companyName,
      vatNumber,
      email,
      phone,
      county,
      city,
      shippingAddress,
      notes,
      paymentMethod,
      items,
      locale = "ro",
    } = body;

    if (!customerName || !email || !phone || !city || !shippingAddress || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Date incomplete." }, { status: 400 });
    }

    const allowedMethods = ["CARD", "BANK_TRANSFER", "CASH_ON_DELIVERY"];
    const safeMethod = allowedMethods.includes(paymentMethod) ? paymentMethod : "CARD";

    const subtotal = items.reduce(
      (sum: number, item: { price: number; quantity: number }) =>
        sum + Number(item.price) * Number(item.quantity),
      0
    );

    const currency = items[0]?.currency || "EUR";
    const orderNumber = `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const order = await prisma.hardwareOrder.create({
      data: {
        orderNumber,
        paymentMethod: safeMethod,
        customerName,
        companyName: companyName || null,
        vatNumber: vatNumber || null,
        email,
        phone,
        county: county || "",
        city,
        shippingAddress,
        notes: notes || null,
        subtotal,
        totalAmount: subtotal,
        currency,
        items: {
          create: items.map((item: { id: string; name: string; price: number; quantity: number }) => ({
            productSlug: item.id,
            productName: item.name,
            unitPrice: Number(item.price),
            quantity: Number(item.quantity),
            totalPrice: Number(item.price) * Number(item.quantity),
          })),
        },
      },
      include: { items: true },
    });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://x2pay.online";
    const verifyUrl = `${baseUrl}/${locale}/checkout/verify?token=${order.confirmToken}`;
    const paymentLabel = PAYMENT_LABELS[safeMethod]?.[locale] || PAYMENT_LABELS[safeMethod]?.en || safeMethod;

    const itemsRowsHtml = order.items
      .map(
        (i) => `
        <tr>
          <td style="padding: 8px 0; border-bottom: 1px solid #fed7aa; color: #1f2937; font-size: 14px;">
            ${i.productName} <strong>× ${i.quantity}</strong>
          </td>
          <td style="padding: 8px 0; border-bottom: 1px solid #fed7aa; text-align: right; font-weight: 700; color: #1f2937; font-size: 14px;">
            ${Number(i.totalPrice)} ${currency}
          </td>
        </tr>`
      )
      .join("");

    const subjectClient =
      locale === "ro"
        ? `Confirmă comanda ${orderNumber} - x2pay`
        : locale === "hu"
          ? `Rendelés megerősítése ${orderNumber} - x2pay`
          : `Confirm your order ${orderNumber} - x2pay`;

    const greeting =
      locale === "ro"
        ? `Bună ${customerName},`
        : locale === "hu"
          ? `Üdvözöljük, ${customerName}!`
          : `Hi ${customerName},`;

    const introText =
      locale === "ro"
        ? "Am înregistrat comanda ta. Te rugăm să confirmi adresa de email apăsând butonul de mai jos pentru a valida și procesa livrarea:"
        : locale === "hu"
          ? "Rögzítettük rendelését. Kérjük, erősítse meg e-mail címét az alábbi gombra kattintva a feldolgozás megkezdéséhez:"
          : "We've received your order. Please confirm your email address using the button below to validate and process delivery:";

    const btnText =
      locale === "ro"
        ? "Confirmă comanda"
        : locale === "hu"
          ? "Rendelés megerősítése"
          : "Confirm Order";

    await resend.emails.send({
      from: "x2pay <noreply@x2pay.online>",
      to: email,
      subject: subjectClient,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 540px; margin: 0 auto; background: #fff; border-radius: 16px; overflow: hidden; border: 1px solid #fed7aa;">
          <div style="background: linear-gradient(135deg, #ea580c, #f97316); padding: 32px 24px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 700;">x2pay</h1>
            <p style="color: #ffedd5; margin: 6px 0 0; font-size: 13px; font-weight: 600;">${orderNumber}</p>
          </div>
          <div style="padding: 32px 24px;">
            <h2 style="color: #1f2937; margin: 0 0 14px; font-size: 20px;">${greeting}</h2>
            <p style="color: #4b5563; line-height: 1.6; margin: 0 0 24px; font-size: 15px;">${introText}</p>
            <div style="text-align: center; margin: 28px 0;">
              <a href="${verifyUrl}" style="display: inline-block; background: linear-gradient(135deg, #ea580c, #f97316); color: #ffffff; text-decoration: none; font-weight: 700; font-size: 15px; padding: 14px 32px; border-radius: 999px;">
                ${btnText}
              </a>
            </div>
            <div style="background: #fff7ed; border-radius: 12px; padding: 16px; margin: 24px 0;">
              <table style="width: 100%; border-collapse: collapse;">
                ${itemsRowsHtml}
                <tr>
                  <td style="padding: 12px 0 0; color: #9a3412; font-weight: 700; font-size: 15px;">Total</td>
                  <td style="padding: 12px 0 0; text-align: right; color: #9a3412; font-weight: 800; font-size: 16px;">${subtotal} ${currency}</td>
                </tr>
              </table>
              <p style="margin: 12px 0 0; color: #9a3412; font-size: 13px;">
                <strong>${paymentLabel}</strong> • ${city}, ${shippingAddress}
              </p>
            </div>
            <p style="color: #6b7280; font-size: 13px; margin: 24px 0 0;">
              ${locale === "ro" ? "Echipa x2pay" : locale === "hu" ? "Az x2pay csapata" : "The x2pay team"}
            </p>
          </div>
          <div style="background: #fafafa; padding: 16px 24px; text-align: center; border-top: 1px solid #f3f4f6;">
            <p style="margin: 0; color: #9ca3af; font-size: 12px;">x2pay.online</p>
          </div>
        </div>
      `,
    });
    if (process.env.CONTACT_EMAIL) {
      await resend.emails.send({
        from: "x2pay <noreply@x2pay.online>",
        to: process.env.CONTACT_EMAIL,
        subject: `🛒 Comandă nouă ${orderNumber}: ${subtotal} ${currency} — ${customerName}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; background: #fff; border-radius: 16px; overflow: hidden; border: 1px solid #e5e7eb;">
            <div style="background: #1f2937; padding: 24px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 18px;">Comandă nouă: ${orderNumber}</h1>
            </div>
            <div style="padding: 24px;">
              <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                <tr><td style="padding: 6px 0; color: #6b7280; width: 120px;">Client</td><td style="padding: 6px 0; font-weight: 600;">${customerName}</td></tr>
                <tr><td style="padding: 6px 0; color: #6b7280;">Companie / CUI</td><td style="padding: 6px 0;">${companyName || "—"} ${vatNumber ? `(${vatNumber})` : ""}</td></tr>
                <tr><td style="padding: 6px 0; color: #6b7280;">Email</td><td style="padding: 6px 0;"><a href="mailto:${email}" style="color: #ea580c;">${email}</a></td></tr>
                <tr><td style="padding: 6px 0; color: #6b7280;">Telefon</td><td style="padding: 6px 0;">${phone}</td></tr>
                <tr><td style="padding: 6px 0; color: #6b7280;">Adresă livrare</td><td style="padding: 6px 0;">${county}, ${city}, ${shippingAddress}</td></tr>
                <tr><td style="padding: 6px 0; color: #6b7280;">Plată</td><td style="padding: 6px 0;"><span style="background: #fff7ed; color: #ea580c; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700;">${paymentLabel}</span></td></tr>
              </table>
              <div style="margin-top: 18px; padding: 14px; background: #f9fafb; border-radius: 12px;">
                <table style="width: 100%; border-collapse: collapse;">
                  ${itemsRowsHtml}
                  <tr>
                    <td style="padding-top: 10px; font-weight: 700;">Total</td>
                    <td style="padding-top: 10px; text-align: right; font-weight: 800; color: #ea580c;">${subtotal} ${currency}</td>
                  </tr>
                </table>
              </div>
              ${
                notes
                  ? `<div style="margin-top: 16px; padding: 12px; background: #fffbeb; border-radius: 10px; border-left: 3px solid #f59e0b; font-size: 13px; color: #78350f;"><strong>Mențiuni:</strong> ${notes}</div>`
                  : ""
              }
            </div>
          </div>
        `,
      });
    }

    return NextResponse.json({
      ok: true,
      orderNumber: order.orderNumber,
      redirectUrl: `/${locale}/checkout/confirm?order=${order.orderNumber}&email=${encodeURIComponent(email)}`,
    });
  } catch (error) {
    console.error("ORDER ERROR:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
