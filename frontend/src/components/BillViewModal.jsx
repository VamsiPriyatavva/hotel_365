import { useState } from "react";
import { Download, Printer, X } from "lucide-react";
import {
  ORDER_TYPE_LABELS,
  PAYMENT_LABELS,
  SITE_CONFIG,
  formatDateTime,
  formatRupees,
} from "../utils/siteConfig.js";

export function BillViewModal({ bill, onClose }) {
  const [pdfError, setPdfError] = useState("");
  const [pdfMsg, setPdfMsg] = useState("");

  if (!bill) return null;

  async function handlePdf() {
    setPdfError("");
    setPdfMsg("");
    try {
      const { downloadBillPdf } = await import("../utils/pdfBill.js");
      await downloadBillPdf(bill);
      setPdfMsg("PDF ready. Use Save PDF to save or share it again.");
    } catch {
      setPdfError("The PDF could not be downloaded. Please try again.");
    }
  }

  return (
    <div
      className="overlay-backdrop overlay-backdrop--center"
      role="dialog"
      aria-modal="true"
      aria-label={`Bill ${bill.bill_reference}`}
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 900 }}>
            Bill {bill.bill_reference}
          </h2>
          <button type="button" className="btn btn--ghost btn--icon" onClick={onClose} aria-label="Close bill">
            <X size={20} />
          </button>
        </div>

        <div className="print-bill card" style={{ padding: "1.25rem" }}>
          <div style={{ textAlign: "center", borderBottom: "1px dashed var(--border)", paddingBottom: "0.75rem" }}>
            <p style={{ margin: 0, fontWeight: 900, fontSize: "1.15rem", color: "var(--primary)" }}>
              {SITE_CONFIG.name}
            </p>
            <p style={{ margin: "0.15rem 0 0", fontSize: "0.78rem", color: "var(--muted-foreground)" }}>
              {SITE_CONFIG.town} · {SITE_CONFIG.phoneDisplay}
            </p>
          </div>

          <div style={{ marginTop: "0.75rem", fontSize: "0.85rem", display: "grid", gap: "0.2rem" }}>
            <div><strong>Bill:</strong> {bill.bill_reference}</div>
            <div><strong>Time:</strong> {formatDateTime(bill.created_at)}</div>
            <div>
              <strong>Customer:</strong> {bill.customer_name || "Walk-in"}
              {bill.customer_phone ? ` (${bill.customer_phone})` : ""}
            </div>
            <div>
              <strong>Type:</strong> {ORDER_TYPE_LABELS[bill.order_type] || bill.order_type} ·{" "}
              <strong>Payment:</strong> {PAYMENT_LABELS[bill.payment_method] || bill.payment_method}
            </div>
            {bill.notes && <div><strong>Notes:</strong> {bill.notes}</div>}
          </div>

          <table className="data-table" style={{ marginTop: "0.85rem" }}>
            <thead>
              <tr>
                <th>Dish</th>
                <th>Qty</th>
                <th>Price</th>
                <th style={{ textAlign: "right" }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {(bill.items || []).map((line, idx) => (
                <tr key={line.id || idx}>
                  <td>{line.item_name}</td>
                  <td>{line.quantity}</td>
                  <td>{formatRupees(line.unit_price)}</td>
                  <td style={{ textAlign: "right", fontWeight: 700 }}>{formatRupees(line.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "0.85rem",
              paddingTop: "0.65rem",
              borderTop: "2px solid var(--primary)",
              fontWeight: 900,
              fontSize: "1.15rem",
            }}
          >
            <span>Total</span>
            <span>{formatRupees(bill.total_amount)}</span>
          </div>
          <p style={{ textAlign: "center", fontSize: "0.78rem", color: "var(--muted-foreground)", margin: "0.85rem 0 0" }}>
            Saved bill. Use Print bill for a paper copy.
          </p>
        </div>

        {pdfMsg && <p className="form-success no-print" style={{ marginTop: "0.75rem" }}>{pdfMsg}</p>}
        {pdfError && <p className="form-alert no-print" style={{ marginTop: "0.75rem" }}>{pdfError}</p>}

        <div className="no-print" style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", marginTop: "1.15rem" }}>
          <button type="button" className="btn btn--primary" onClick={() => window.print()}>
            <Printer size={16} />
            Print bill
          </button>
          <button type="button" className="btn btn--outline" onClick={handlePdf}>
            <Download size={16} />
            Save PDF
          </button>
          <button type="button" className="btn btn--ghost" onClick={onClose} style={{ marginLeft: "auto" }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
