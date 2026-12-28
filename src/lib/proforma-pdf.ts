import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

// =========================================================
// COMPLETEAZĂ AICI DATELE FIRMEI TALE (FURNIZOR)
// =========================================================
const SUPPLIER = {
  name: "SC X2PAY SRL",
  cui: "RO12345678",
  regCom: "J15/000/2025",
  address: "Targoviste, Jud. Dambovita, Romania",
  bank: "Banca Transilvania",
  ibanEur: "RO00BTRLEURCRT0000000000",
};

function cleanText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, "");
}

interface OrderForPdf {
  orderNumber: string;
  createdAt: Date;
  customerName: string;
  companyName?: string | null;
  vatNumber?: string | null;
  email: string;
  phone: string;
  county: string;
  city: string;
  shippingAddress: string;
  currency: string;
  totalAmount: number | { toString(): string };
  items: {
    productName: string;
    quantity: number;
    unitPrice: number | { toString(): string };
    totalPrice: number | { toString(): string };
  }[];
}

export async function generateProformaPdf(order: OrderForPdf): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const orange = rgb(0.91, 0.34, 0.04);
  const dark = rgb(0.12, 0.16, 0.21);
  const gray = rgb(0.42, 0.45, 0.5);
  const lightBg = rgb(0.98, 0.98, 0.99);
  const border = rgb(0.88, 0.9, 0.92);

  let y = 785;

  // Antet Brand & Titlu
  page.drawText("x2pay", { x: 50, y, size: 24, font: fontBold, color: orange });
  page.drawText("x2pay.online | IoT & Smart Payments", { x: 50, y: y - 16, size: 9, font: fontRegular, color: gray });

  page.drawText("FACTURA PROFORMA / PROFORMA INVOICE", { x: 300, y: y + 4, size: 11.5, font: fontBold, color: dark });
  page.drawText(`Nr: ${cleanText(order.orderNumber)}`, { x: 300, y: y - 12, size: 10, font: fontBold, color: orange });

  const issueDate = order.createdAt.toISOString().split("T")[0];
  const dueDate = new Date(order.createdAt.getTime() + 5 * 86400000).toISOString().split("T")[0];
  page.drawText(`Data: ${issueDate}  |  Scadenta: ${dueDate}`, { x: 300, y: y - 26, size: 9, font: fontRegular, color: gray });

  y -= 55;
  page.drawLine({ start: { x: 50, y }, end: { x: 545, y }, thickness: 1, color: border });

  // Casete Furnizor vs Client
  y -= 125;
  page.drawRectangle({ x: 50, y, width: 235, height: 110, color: lightBg, borderColor: border, borderWidth: 0.8 });
  page.drawRectangle({ x: 310, y, width: 235, height: 110, color: lightBg, borderColor: border, borderWidth: 0.8 });

  // Furnizor
  let sy = y + 94;
  page.drawText("FURNIZOR / SUPPLIER", { x: 60, y: sy, size: 8, font: fontBold, color: gray });
  sy -= 14;
  page.drawText(cleanText(SUPPLIER.name), { x: 60, y: sy, size: 10, font: fontBold, color: dark });
  sy -= 13;
  page.drawText(`CUI: ${cleanText(SUPPLIER.cui)} | ${cleanText(SUPPLIER.regCom)}`, { x: 60, y: sy, size: 8.5, font: fontRegular, color: dark });
  sy -= 12;
  page.drawText(cleanText(SUPPLIER.address), { x: 60, y: sy, size: 8.5, font: fontRegular, color: gray });
  sy -= 13;
  page.drawText(`Banca: ${cleanText(SUPPLIER.bank)}`, { x: 60, y: sy, size: 8.5, font: fontRegular, color: dark });
  sy -= 12;
  page.drawText(`IBAN EUR: ${cleanText(SUPPLIER.ibanEur)}`, { x: 60, y: sy, size: 8, font: fontBold, color: dark });

  // Client
  let cy = y + 94;
  page.drawText("CLIENT / BILL TO", { x: 320, y: cy, size: 8, font: fontBold, color: gray });
  cy -= 14;
  page.drawText(cleanText(order.companyName || order.customerName), { x: 320, y: cy, size: 10, font: fontBold, color: dark });
  cy -= 13;
  if (order.vatNumber) {
    page.drawText(`CUI / VAT: ${cleanText(order.vatNumber)}`, { x: 320, y: cy, size: 8.5, font: fontRegular, color: dark });
    cy -= 12;
  }
  page.drawText(cleanText(`${order.county}, ${order.city}`), { x: 320, y: cy, size: 8.5, font: fontRegular, color: gray });
  cy -= 12;
  page.drawText(cleanText(order.shippingAddress).slice(0, 42), { x: 320, y: cy, size: 8.5, font: fontRegular, color: gray });
  cy -= 12;
  page.drawText(cleanText(`Tel: ${order.phone} | ${order.email}`).slice(0, 44), { x: 320, y: cy, size: 8, font: fontRegular, color: gray });

  // Tabel Produse
  y -= 35;
  page.drawRectangle({ x: 50, y, width: 495, height: 22, color: dark });
  page.drawText("#", { x: 60, y: y + 7, size: 8.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("PRODUS / DESCRIPTION", { x: 85, y: y + 7, size: 8.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("CANT.", { x: 345, y: y + 7, size: 8.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("PRET UNIT.", { x: 400, y: y + 7, size: 8.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("TOTAL", { x: 485, y: y + 7, size: 8.5, font: fontBold, color: rgb(1, 1, 1) });

  y -= 22;
  order.items.forEach((item, index) => {
    page.drawText(String(index + 1), { x: 60, y: y + 6, size: 9, font: fontRegular, color: gray });
    page.drawText(cleanText(item.productName).slice(0, 45), { x: 85, y: y + 6, size: 9, font: fontBold, color: dark });
    page.drawText(String(item.quantity), { x: 355, y: y + 6, size: 9, font: fontRegular, color: dark });
    page.drawText(`${Number(item.unitPrice).toFixed(2)} ${order.currency}`, { x: 400, y: y + 6, size: 9, font: fontRegular, color: dark });
    page.drawText(`${Number(item.totalPrice).toFixed(2)} ${order.currency}`, { x: 480, y: y + 6, size: 9, font: fontBold, color: dark });

    page.drawLine({ start: { x: 50, y }, end: { x: 545, y }, thickness: 0.5, color: border });
    y -= 24;
  });

  // Total de plată
  y -= 15;
  page.drawText(`Transport curier / Shipping: 0.00 ${order.currency}`, { x: 340, y, size: 9, font: fontRegular, color: gray });
  y -= 20;
  page.drawText(`TOTAL DE PLATA: ${Number(order.totalAmount).toFixed(2)} ${order.currency}`, {
    x: 340,
    y,
    size: 12,
    font: fontBold,
    color: orange,
  });

  // Notă plată jos
  y -= 45;
  page.drawText(`Va rugam mentionati numarul comenzii (${cleanText(order.orderNumber)}) la detaliile platii.`, {
    x: 50,
    y,
    size: 8.5,
    font: fontRegular,
    color: gray,
  });

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}
