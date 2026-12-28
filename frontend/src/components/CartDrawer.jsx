import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Banknote, CreditCard, MessageCircle, Minus, Plus, X } from "lucide-react";
import { useCart } from "../hooks/useCart.jsx";
import { restaurantApi } from "../services/restaurantApi.js";
import {
  PHONE_REGEX,
  buildOrderWhatsappMessage,
  formatRupees,
  whatsappUrl,
} from "../utils/siteConfig.js";
import { Field, FormError } from "./FormParts.jsx";

export function CartDrawer({ menuItems = [] }) {
  const { cart, changeItem, clear, drawerOpen, setDrawerOpen, takeaway, setTakeaway } =
    useCart();
  const [step, setStep] = useState("review"); // review | checkout | receipt
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [itemsCache, setItemsCache] = useState(menuItems);

  useEffect(() => {
    if (menuItems.length > 0) {
      setItemsCache(menuItems);
    } else if (drawerOpen && itemsCache.length === 0) {
      restaurantApi.getMenuItems().then(setItemsCache).catch(() => {});
    }
  }, [drawerOpen, menuItems, itemsCache.length]);

  const byId = useMemo(
    () => Object.fromEntries(itemsCache.map((i) => [i.id, i])),
    [itemsCache]
  );

  const lines = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const item = byId[id];
        if (!item) return null;
        return { item, qty, lineTotal: item.price * qty };
      })
      .filter(Boolean);
  }, [cart, byId]);

  const total = lines.reduce((sum, l) => sum + l.lineTotal, 0);

  if (!drawerOpen) return null;

  function closeDrawer() {
    setDrawerOpen(false);
    if (step === "receipt") {
      clear();
      setReceipt(null);
    }
    setStep("review");
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Please enter your name");
    if (!PHONE_REGEX.test(phone.trim())) return setError("Please enter a valid phone number");
    if (lines.length === 0) return setError("Your order is empty.");

    setSubmitting(true);
    try {
      const order = await restaurantApi.createOrder({
        name: name.trim(),
        phone: phone.trim(),
        notes: notes.trim(),
        takeaway,
        payment: "cash",
        items: lines.map((l) => ({ item_id: l.item.id, quantity: l.qty })),
      });
      setReceipt(order);
      setStep("receipt");
      clear();
    } catch (err) {
      setError(err.message || "Could not place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="overlay-backdrop no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Your order"
      onClick={closeDrawer}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h2 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 900 }}>
              {step === "checkout"
                ? "Your details & payment"
                : step === "receipt"
                  ? "Order received"
                  : "Your order"}
            </h2>
            <p style={{ margin: "0.25rem 0 0", fontSize: "0.86rem", color: "var(--muted-foreground)" }}>
              {step === "checkout"
                ? "Leave your contact details and choose how to pay."
                : step === "receipt"
                  ? "Your dishes and bill reference."
                  : "Check your dishes before placing your order."}
            </p>
          </div>
          <button type="button" className="btn btn--ghost btn--icon" onClick={closeDrawer} aria-label="Close order drawer">
            <X size={20} />
          </button>
        </div>

        {step === "receipt" && receipt ? (
          <>
            <div className="drawer-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div className="form-success">
                Bill reference: <strong>{receipt.bill_reference}</strong>
              </div>
              <div className="card" style={{ padding: "1rem" }}>
                <p style={{ margin: 0, fontWeight: 800 }}>{receipt.customer_name}</p>
                <p style={{ margin: "0.2rem 0 0", fontSize: "0.86rem", color: "var(--muted-foreground)" }}>
                  {receipt.customer_phone} · {receipt.order_type === "takeaway" ? "Takeaway" : "Dine-in"}
                </p>
                <ul style={{ listStyle: "none", padding: 0, margin: "0.75rem 0 0" }}>
                  {(receipt.items || []).map((item) => (
                    <li
                      key={item.id}
                      style={{ display: "flex", justifyContent: "space-between", padding: "0.3rem 0", fontSize: "0.9rem" }}
                    >
                      <span>
                        {item.item_name} × {item.quantity}
                      </span>
                      <strong>{formatRupees(item.line_total)}</strong>
                    </li>
                  ))}
                </ul>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    borderTop: "1px solid var(--border)",
                    marginTop: "0.65rem",
                    paddingTop: "0.65rem",
                    fontWeight: 900,
                    fontSize: "1.1rem",
                  }}
                >
                  <span>To pay (Cash)</span>
                  <span>{formatRupees(receipt.total_amount)}</span>
                </div>
              </div>
              <a
                href={whatsappUrl(buildOrderWhatsappMessage(receipt))}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--highlight btn--full btn--lg"
              >
                <MessageCircle size={18} />
                Send order on WhatsApp
              </a>
            </div>
            <div className="drawer-footer">
              <button type="button" className="btn btn--primary btn--full btn--lg" onClick={closeDrawer}>
                Done
              </button>
            </div>
          </>
        ) : lines.length === 0 ? (
          <div className="drawer-body">
            <p style={{ color: "var(--muted-foreground)" }}>
              Your order is empty. Add dishes from the menu.
            </p>
          </div>
        ) : step === "checkout" ? (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }} noValidate>
            <div className="drawer-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div className="segmented" style={{ alignSelf: "flex-start" }}>
                <button
                  type="button"
                  className={takeaway ? "active" : ""}
                  onClick={() => setTakeaway(true)}
                >
                  Takeaway
                </button>
                <button
                  type="button"
                  className={!takeaway ? "active" : ""}
                  onClick={() => setTakeaway(false)}
                >
                  Dine-in
                </button>
              </div>

              <Field id="order-name" label="Your name">
                <input
                  id="order-name"
                  className="field"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </Field>
              <Field id="order-phone" label="Phone number">
                <input
                  id="order-phone"
                  className="field"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                />
              </Field>
              <Field id="order-notes" label="Notes (optional)">
                <textarea
                  id="order-notes"
                  className="field"
                  rows={2}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </Field>

              <div className="field-group">
                <span className="field-label">Payment</span>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.6rem",
                    border: "2px solid var(--primary)",
                    borderRadius: "var(--radius-md)",
                    padding: "0.75rem",
                    fontWeight: 700,
                  }}
                >
                  <Banknote size={18} style={{ color: "var(--primary)" }} />
                  {takeaway ? "Cash on pickup" : "Cash at the table"}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.6rem",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius-md)",
                    padding: "0.75rem",
                    color: "var(--muted-foreground)",
                    opacity: 0.65,
                  }}
                >
                  <CreditCard size={18} />
                  Pay online (not available yet)
                </div>
              </div>

              <FormError message={error} />
            </div>

            <div className="drawer-footer" style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontWeight: 900 }}>
                <span>To pay</span>
                <span style={{ fontSize: "1.45rem" }}>{formatRupees(total)}</span>
              </div>
              <button type="submit" disabled={submitting} className="btn btn--primary btn--full btn--lg">
                {submitting ? "Placing order…" : "CONFIRM ORDER"}
              </button>
              <button type="button" className="btn btn--ghost btn--full" onClick={() => setStep("review")}>
                Back to dishes
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="drawer-body">
              <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {lines.map(({ item, qty, lineTotal }) => (
                  <li key={item.id} className="cart-line">
                    <span style={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {item.name}
                    </span>
                    <div className="qty-stepper">
                      <button type="button" onClick={() => changeItem(item.id, -1)} aria-label={`Remove one ${item.name}`}>
                        <Minus size={14} />
                      </button>
                      <span>{qty}</span>
                      <button type="button" onClick={() => changeItem(item.id, 1)} aria-label={`Add one more ${item.name}`}>
                        <Plus size={14} />
                      </button>
                    </div>
                    <strong style={{ width: "3.75rem", textAlign: "right", fontSize: "0.9rem" }}>
                      {formatRupees(lineTotal)}
                    </strong>
                  </li>
                ))}
              </ul>
            </div>

            <div className="drawer-footer" style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <strong>To pay</strong>
                <strong style={{ fontSize: "1.5rem" }} data-testid="order-total">
                  {formatRupees(total)}
                </strong>
              </div>
              <button type="button" className="btn btn--primary btn--full btn--lg" onClick={() => setStep("checkout")}>
                PLACE ORDER
                <ArrowRight size={17} />
              </button>
              <button type="button" className="btn btn--ghost btn--full btn--sm" onClick={clear} style={{ color: "var(--muted-foreground)" }}>
                Clear order
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
