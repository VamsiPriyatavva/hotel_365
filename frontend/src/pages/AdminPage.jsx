import { useState } from "react";
import {
  BarChart3,
  CalendarClock,
  LogOut,
  PartyPopper,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { AnalysisTab } from "../components/admin/AnalysisTab.jsx";
import { CateringTab } from "../components/admin/CateringTab.jsx";
import { CounterBillsTab } from "../components/admin/CounterBillsTab.jsx";
import { MenuAdminTab } from "../components/admin/MenuAdminTab.jsx";
import { OnlineOrdersTab } from "../components/admin/OnlineOrdersTab.jsx";
import { OwnersTab } from "../components/admin/OwnersTab.jsx";
import { ReservationsTab } from "../components/admin/ReservationsTab.jsx";
import { BillViewModal } from "../components/common/BillViewModal.jsx";
import { useAuth } from "../hooks/useAuth.jsx";

const TABS = [
  { id: "analysis", label: "Sales analysis", icon: BarChart3 },
  { id: "online", label: "Online orders", icon: ShoppingBag },
  { id: "bills", label: "Counter bills", icon: ReceiptText },
  { id: "menu", label: "Dishes & prices", icon: UtensilsCrossed },
  { id: "reservations", label: "Table requests", icon: CalendarClock },
  { id: "catering", label: "Catering", icon: PartyPopper },
  { id: "owners", label: "Owners", icon: ShieldCheck },
];

export function AdminPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("analysis");
  const [viewBill, setViewBill] = useState(null);

  return (
    <section className="container section-pad">
      <div
        className="no-print"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <p style={{ margin: 0, fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--primary)" }}>
            Owner&apos;s area
          </p>
          <h1 style={{ margin: "0.2rem 0 0", fontSize: "2rem", fontWeight: 900 }}>Admin</h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span style={{ fontSize: "0.86rem", color: "var(--muted-foreground)" }}>{user?.email}</span>
          <button type="button" onClick={logout} className="btn btn--outline btn--sm">
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      </div>

      <div className="admin-tabs no-scrollbar no-print" role="tablist" aria-label="Admin sections">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={`admin-tab ${activeTab === t.id ? "active" : ""}`}
              onClick={() => setActiveTab(t.id)}
            >
              <Icon size={15} />
              {t.label}
            </button>
          );
        })}
      </div>

      {activeTab === "analysis" && <AnalysisTab onViewBill={setViewBill} />}
      {activeTab === "online" && <OnlineOrdersTab onViewBill={setViewBill} />}
      {activeTab === "bills" && <CounterBillsTab onViewBill={setViewBill} />}
      {activeTab === "menu" && <MenuAdminTab />}
      {activeTab === "reservations" && <ReservationsTab />}
      {activeTab === "catering" && <CateringTab />}
      {activeTab === "owners" && <OwnersTab currentUserId={user?.id} />}

      <BillViewModal bill={viewBill} onClose={() => setViewBill(null)} />
    </section>
  );
}
