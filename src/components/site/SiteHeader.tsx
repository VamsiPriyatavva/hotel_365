import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Clock, Menu, Phone, X } from "lucide-react";
import { RESTAURANT_INFO } from "@/data/menu";

export function SiteHeader() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const overDarkHero = isHome && !scrolled && !mobileOpen;

  const navLinks = [
    { label: "Home", to: "/" as const },
    { label: "Full Menu", to: "/menu" as const },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        overDarkHero
          ? "bg-gradient-to-b from-[#1a100a]/80 to-transparent text-[#fbf6ee]"
          : "border-b border-[#231710]/10 bg-[#fbf6ee]/95 text-[#231710] shadow-[0_6px_30px_-18px_rgba(35,23,16,0.35)] backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand lockup */}
        <Link
          to="/"
          className="group flex items-center gap-3 focus:outline-none"
          aria-label={`${RESTAURANT_INFO.name} Home`}
        >
          <span
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border font-display text-lg font-semibold transition ${
              overDarkHero
                ? "border-[#e9be69]/60 bg-[#231710]/60 text-[#e9be69] group-hover:bg-[#b83a22] group-hover:border-[#b83a22] group-hover:text-[#fbf6ee]"
                : "border-[#c98a22]/50 bg-[#231710] text-[#e9be69] group-hover:bg-[#b83a22] group-hover:border-[#b83a22]"
            }`}
          >
            S
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-lg font-semibold tracking-tight sm:text-xl">
              Sneha
            </span>
            <span
              className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] ${
                overDarkHero ? "text-[#f2dfc3]/80" : "text-[#856752]"
              }`}
            >
              Singarayakonda
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {navLinks.map((link) => {
            const active =
              link.to === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`relative text-sm font-medium tracking-wide transition ${
                  active
                    ? overDarkHero
                      ? "text-[#e9be69]"
                      : "text-[#b83a22]"
                    : overDarkHero
                      ? "text-[#fbf6ee]/90 hover:text-[#e9be69]"
                      : "text-[#402e23] hover:text-[#b83a22]"
                }`}
              >
                {link.label}
                {active && (
                  <span
                    className={`absolute -bottom-1.5 inset-x-0 h-0.5 rounded-full ${
                      overDarkHero ? "bg-[#e9be69]" : "bg-[#b83a22]"
                    }`}
                  />
                )}
              </Link>
            );
          })}
          <a
            href="/#categories"
            className={`text-sm font-medium tracking-wide transition ${
              overDarkHero
                ? "text-[#fbf6ee]/90 hover:text-[#e9be69]"
                : "text-[#402e23] hover:text-[#b83a22]"
            }`}
          >
            Categories
          </a>
          <a
            href="/#highlights"
            className={`text-sm font-medium tracking-wide transition ${
              overDarkHero
                ? "text-[#fbf6ee]/90 hover:text-[#e9be69]"
                : "text-[#402e23] hover:text-[#b83a22]"
            }`}
          >
            Specials
          </a>
          <a
            href="#visit"
            className={`text-sm font-medium tracking-wide transition ${
              overDarkHero
                ? "text-[#fbf6ee]/90 hover:text-[#e9be69]"
                : "text-[#402e23] hover:text-[#b83a22]"
            }`}
          >
            Visit Us
          </a>
        </nav>

        {/* Right actions */}
        <div className="hidden items-center gap-3 md:flex">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
              overDarkHero
                ? "border border-[#fbf6ee]/20 bg-[#231710]/55 text-[#f4e5cd] backdrop-blur-xs"
                : "border border-[#2f5c3e]/20 bg-[#e6f0e8] text-[#244b31]"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {RESTAURANT_INFO.shortHours}
          </span>
          <a
            href={`tel:${RESTAURANT_INFO.phone.replace(/\s+/g, "")}`}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition ${
              overDarkHero
                ? "bg-[#b83a22] text-[#fbf6ee] hover:bg-[#d2472c]"
                : "bg-[#231710] text-[#fbf6ee] hover:bg-[#b83a22]"
            }`}
          >
            <Phone className="h-3.5 w-3.5" />
            Call to Order
          </a>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition md:hidden ${
            overDarkHero
              ? "border-[#fbf6ee]/25 bg-[#231710]/50 text-[#fbf6ee]"
              : "border-[#231710]/15 bg-[#f3eadc] text-[#231710]"
          }`}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-[#231710]/10 bg-[#fbf6ee] px-4 pb-6 pt-4 text-[#231710] shadow-xl md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            <Link
              to="/"
              className="rounded-xl px-3 py-2.5 text-base font-medium hover:bg-[#f3eadc]"
            >
              Home
            </Link>
            <Link
              to="/menu"
              className="rounded-xl px-3 py-2.5 text-base font-medium hover:bg-[#f3eadc]"
            >
              Full Menu
            </Link>
            <a
              href="/#categories"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-base font-medium hover:bg-[#f3eadc]"
            >
              Categories
            </a>
            <a
              href="/#highlights"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-base font-medium hover:bg-[#f3eadc]"
            >
              Signature Specials
            </a>
            <a
              href="#visit"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-base font-medium hover:bg-[#f3eadc]"
            >
              Visit & Hours
            </a>
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#231710]/10 pt-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[#5f4b3d]">
              <Clock className="h-4 w-4 text-[#b83a22]" />
              {RESTAURANT_INFO.hoursLabel}
            </div>
            <a
              href={`tel:${RESTAURANT_INFO.phone.replace(/\s+/g, "")}`}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#b83a22] px-4 py-2.5 text-sm font-semibold text-[#fbf6ee]"
            >
              <Phone className="h-4 w-4" />
              Call {RESTAURANT_INFO.phone}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
