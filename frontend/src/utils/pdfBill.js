import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { ORDER_TYPE_LABELS, PAYMENT_LABELS, SITE_CONFIG } from "./siteConfig.js";

/**
 * Generate a printable PDF receipt using pdf-lib (preserved from original frontend).
 */
export async function downloadBillPdf(bill) {
  const doc = await PDFDocument.create();
  const pageHeight = Math.max(460, 290 + (bill.items?.length || 0) * 20);
  const page = doc.addPage([320, pageHeight]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const ink = rgb(0.16, 0.12, 0.1);
  const muted = rgb(0.4, 0.36, 0.34);
  const primary = rgb(0.48, 0.16, 0.12);

  let y = pageHeight - 36;

  page.drawText(SITE_CONFIG.name, { x: 24, y, size: 15, font: bold, color: primary });
  y -= 15;
  page.drawText(SITE_CONFIG.tagline, { x: 24, y, size: 8.5, font, color: muted });
  y -= 12;
  page.drawText(SITE_CONFIG.town, { x: 24, y, size: 8.5, font, color: muted });
  y -= 18;

  page.drawLine({
    start: { x: 24, y },
    end: { x: 296, y },
    thickness: 0.75,
    color: rgb(0.82, 0.8, 0.78),
  });
  y -= 18;

  const ref = bill.bill_reference || "BILL";
  page.drawText(`Bill: ${ref}`, { x: 24, y, size: 10, font: bold, color: ink });
  y -= 14;
  page.drawText(
    `Date: ${new Date(bill.created_at || Date.now()).toLocaleString("en-IN")}`,
    { x: 24, y, size: 8.5, font, color: muted }
  );
  y -= 13;
  page.drawText(
    `Customer: ${bill.customer_name || "Walk-in"}${bill.customer_phone ? ` (${bill.customer_phone})` : ""}`,
    { x: 24, y, size: 8.5, font, color: ink }
  );
  y -= 13;
  page.drawText(
    `Type: ${ORDER_TYPE_LABELS[bill.order_type] || bill.order_type}  |  Payment: ${PAYMENT_LABELS[bill.payment_method] || bill.payment_method}`,
    { x: 24, y, size: 8.5, font, color: ink }
  );
  y -= 16;

  page.drawLine({
    start: { x: 24, y },
    end: { x: 296, y },
    thickness: 0.75,
    color: rgb(0.82, 0.8, 0.78),
  });
  y -= 16;

  page.drawText("Dish", { x: 24, y, size: 8.5, font: bold, color: muted });
  page.drawText("Qty", { x: 196, y, size: 8.5, font: bold, color: muted });
  page.drawText("Amount", { x: 244, y, size: 8.5, font: bold, color: muted });
  y -= 14;

  for (const item of bill.items || []) {
    const label = String(item.item_name || "").slice(0, 28);
    page.drawText(label, { x: 24, y, size: 8.8, font, color: ink });
    page.drawText(String(item.quantity), { x: 200, y, size: 8.8, font, color: ink });
    page.drawText(`Rs.${item.line_total}`, { x: 244, y, size: 8.8, font, color: ink });
    y -= 16;
  }

  y -= 4;
  page.drawLine({
    start: { x: 24, y },
    end: { x: 296, y },
    thickness: 0.9,
    color: primary,
  });
  y -= 18;

  page.drawText("TOTAL", { x: 24, y, size: 11, font: bold, color: ink });
  page.drawText(`Rs.${bill.total_amount}`, { x: 230, y, size: 11, font: bold, color: primary });
  y -= 24;

  page.drawText("Thank you for dining with us!", { x: 86, y, size: 8.5, font, color: muted });

  const pdfBytes = await doc.save();
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${ref}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
