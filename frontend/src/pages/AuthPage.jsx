import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Field, FormError, FormSuccess } from "../components/common/FormParts.jsx";
import { useAuth } from "../hooks/useAuth.jsx";
import { restaurantApi } from "../services/restaurantApi.js";

export function AuthPage() {
  const { user, isOwner, login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("signin"); // signin | signup | forgot
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user && isOwner) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim().includes("@")) return setError("Check the email address.");
    if (mode !== "forgot" && password.length < (mode === "signup" ? 8 : 1)) {
      return setError(
        mode === "signup"
          ? "Choose a password of at least 8 characters."
          : "Check the email and password."
      );
    }

    setSubmitting(true);
    try {
      if (mode === "signin") {
        const loggedUser = await login(email.trim(), password);
        if (loggedUser.role === "owner" || loggedUser.role === "admin") {
          navigate("/admin", { replace: true });
        } else {
          setNotice("Signed in, though this account does not have owner access to Admin yet.");
        }
      } else if (mode === "signup") {
        await register(email.trim(), password, fullName.trim());
        setNotice(
          "Account created. If you need Admin access, ask an existing owner to grant your email owner role."
        );
      } else {
        const res = await restaurantApi.forgotPassword(email.trim());
        setNotice(res.message);
      }
    } catch (err) {
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="container section-pad" style={{ maxWidth: "28rem" }}>
      <div className="card card--lg">
        <p style={{ margin: 0, fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--primary)" }}>
          Owner only
        </p>
        <h1 style={{ margin: "0.4rem 0 0", fontSize: "1.95rem", fontWeight: 900, letterSpacing: "-0.02em" }}>
          {mode === "signin"
            ? "Admin sign in"
            : mode === "signup"
              ? "Create account"
              : "Forgot password"}
        </h1>
        <p style={{ margin: "0.45rem 0 0", fontSize: "0.9rem", color: "var(--muted-foreground)" }}>
          {mode === "forgot"
            ? "Enter your account email and we will send a password reset link."
            : "Sign in with the owner's account to enter orders, make bills and see your sales."}
        </p>

        <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: "1rem", marginTop: "1.5rem" }}>
          {mode === "signup" && (
            <Field id="auth-name" label="Full name">
              <input
                id="auth-name"
                className="field"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
              />
            </Field>
          )}
          <Field id="auth-email" label="Email">
            <input
              id="auth-email"
              type="email"
              className="field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </Field>
          {mode !== "forgot" && (
            <Field id="auth-password" label="Password">
              <input
                id="auth-password"
                type="password"
                className="field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
            </Field>
          )}

          <FormError message={error} />
          {notice && <FormSuccess title="Notice" text={notice} />}

          <button type="submit" disabled={submitting} className="btn btn--primary btn--pill btn--lg btn--full">
            {submitting
              ? "Please wait…"
              : mode === "signin"
                ? "Sign in"
                : mode === "signup"
                  ? "Create account"
                  : "Send reset link"}
          </button>
        </form>

        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "0.5rem", marginTop: "1.1rem", fontSize: "0.86rem" }}>
          {mode === "signin" ? (
            <>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                style={{ paddingLeft: 0, color: "var(--primary)" }}
                onClick={() => {
                  setMode("forgot");
                  setError("");
                  setNotice("");
                }}
              >
                Forgot password?
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                style={{ paddingRight: 0, color: "var(--primary)" }}
                onClick={() => {
                  setMode("signup");
                  setError("");
                  setNotice("");
                }}
              >
                Need an account?
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              style={{ paddingLeft: 0, color: "var(--primary)" }}
              onClick={() => {
                setMode("signin");
                setError("");
                setNotice("");
              }}
            >
              Back to sign in
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
