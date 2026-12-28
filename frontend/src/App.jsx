import { BrowserRouter, Route, Routes, Link } from "react-router-dom";
import { ProtectedRoute } from "./components/common/ProtectedRoute.jsx";
import { AuthProvider } from "./hooks/useAuth.jsx";
import { CartProvider } from "./hooks/useCart.jsx";
import { PublicLayout } from "./layouts/PublicLayout.jsx";
import { AdminPage } from "./pages/AdminPage.jsx";
import { AuthPage } from "./pages/AuthPage.jsx";
import { CateringPage } from "./pages/CateringPage.jsx";
import { ContactPage } from "./pages/ContactPage.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { LocationPage } from "./pages/LocationPage.jsx";
import { MenuPage } from "./pages/MenuPage.jsx";
import { ReservationsPage } from "./pages/ReservationsPage.jsx";
import { ResetPasswordPage } from "./pages/ResetPasswordPage.jsx";

function NotFoundPage() {
  return (
    <section className="container section-pad" style={{ textAlign: "center", padding: "5rem 1rem" }}>
      <h1 style={{ margin: 0, fontSize: "2.25rem", fontWeight: 900 }}>Page not found</h1>
      <p style={{ color: "var(--muted-foreground)", marginTop: "0.5rem" }}>
        This page does not exist. Head back to Sneha Family Restaurant.
      </p>
      <Link to="/" className="btn btn--primary" style={{ marginTop: "1.25rem" }}>
        Back Home
      </Link>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/menu" element={<MenuPage />} />
              <Route path="/reservations" element={<ReservationsPage />} />
              <Route path="/catering" element={<CateringPage />} />
              <Route path="/location" element={<LocationPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
