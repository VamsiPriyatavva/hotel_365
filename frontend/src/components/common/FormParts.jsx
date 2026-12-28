export function Field({ id, label, children }) {
  return (
    <div className="field-group">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {children}
    </div>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="form-alert">
      {message}
    </p>
  );
}

export function FormSuccess({ title, text, onReset, resetLabel = "Send another request" }) {
  return (
    <div role="status" style={{ display: "flex", flexDirection: "column", gap: "0.75rem", padding: "1.25rem 0" }}>
      <p style={{ margin: 0, fontSize: "1.5rem", fontWeight: 900, color: "var(--success)" }}>
        {title}
      </p>
      <p style={{ margin: 0, color: "var(--muted-foreground)", lineHeight: 1.5 }}>
        {text || "We have your details and will contact you on the phone number you gave."}
      </p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="btn btn--ghost"
          style={{ alignSelf: "flex-start", paddingLeft: 0, color: "var(--primary)", textDecoration: "underline" }}
        >
          {resetLabel}
        </button>
      )}
    </div>
  );
}

export function VegBadge({ veg }) {
  return (
    <span
      className={`veg-dot-box ${veg ? "" : "veg-dot-box--nonveg"}`}
      role="img"
      aria-label={veg ? "Vegetarian" : "Non-vegetarian"}
      title={veg ? "Vegetarian" : "Non-vegetarian"}
    >
      <span />
    </span>
  );
}
