import { Navigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.jsx";

export function ProtectedRoute({ children }) {
  const { user, loading, isOwner, logout } = useAuth();

  if (loading) {
    return (
      <section className="container section-pad" style={{ textAlign: "center" }}>
        <p style={{ color: "var(--muted-foreground)", fontWeight: 700 }}>Checking session…</p>
      </section>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (!isOwner) {
    return (
      <section className="container section-pad" style={{ maxWidth: "34rem" }}>
        <div className="card card--lg" style={{ textAlign: "center" }}>
          <h1 style={{ margin: 0, fontSize: "1.6rem", fontWeight: 900 }}>
            This account can&apos;t open Admin
          </h1>
          <p style={{ color: "var(--muted-foreground)", marginTop: "0.75rem" }}>
            Signed in as <strong>{user.email}</strong> ({user.role}). Ask an existing owner to
            grant you owner access first.
          </p>
          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", marginTop: "1.5rem" }}>
            <Link to="/" className="btn btn--outline">
              Back Home
            </Link>
            <button type="button" onClick={logout} className="btn btn--primary">
              Sign out
            </button>
          </div>
        </div>
      </section>
    );
  }

  return children;
}
