import { Link } from "@tanstack/react-router";
import { Clock, Mail, MapPin, Phone, UtensilsCrossed } from "lucide-react";
import { MENU_CATEGORIES, RESTAURANT_INFO } from "@/data/menu";

export function SiteFooter() {
  return (
    <footer
      id="visit"
      className="heritage-dots relative overflow-hidden bg-[#231710] text-[#f3e6d0]"
    >
      <div className="brass-divider h-px w-full" />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand summary */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#e9be69]/50 bg-[#b83a22] font-display text-xl font-semibold text-[#fbf6ee]">
                S
              </span>
              <div>
                <p className="font-display text-2xl font-semibold leading-none text-[#fbf6ee]">
                  Sneha
                </p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e9be69]">
                  Family Restaurant
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#d7c4a7]">
              Serving authentic Coastal Andhra dining, fragrant dum biryanis,
              banana-leaf bhojanam, and family catering in Singarayakonda since
              2012. Every masala is roasted and ground fresh in our kitchen.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#e9be69]/30 bg-[#342116] px-3.5 py-1.5 text-xs font-medium text-[#e9be69]">
              <Clock className="h-3.5 w-3.5" />
              {RESTAURANT_INFO.hoursLabel}
            </div>
          </div>

          {/* Menu quick links */}
          <div className="lg:col-span-4">
            <h3 className="font-display text-lg font-medium text-[#fbf6ee]">
              Explore Our Kitchen
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              <Link
                to="/menu"
                className="inline-flex items-center gap-1.5 text-[#d7c4a7] transition hover:text-[#e9be69]"
              >
                <UtensilsCrossed className="h-3.5 w-3.5 text-[#c98a22]" />
                All Dishes
              </Link>
              {MENU_CATEGORIES.map((category) => (
                <Link
                  key={category.id}
                  to="/menu"
                  search={{ category: category.slug }}
                  className="text-[#d7c4a7] transition hover:text-[#e9be69]"
                >
                  {category.shortName}
                </Link>
              ))}
            </div>
          </div>

          {/* Location & contact */}
          <div className="lg:col-span-4">
            <h3 className="font-display text-lg font-medium text-[#fbf6ee]">
              Visit &amp; Catering Desk
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm text-[#d7c4a7]">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#e9be69]" />
                <a
                  href={RESTAURANT_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="leading-relaxed transition hover:text-[#fbf6ee]"
                >
                  {RESTAURANT_INFO.address}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#e9be69]" />
                <a
                  href={`tel:${RESTAURANT_INFO.phone.replace(/\s+/g, "")}`}
                  className="transition hover:text-[#fbf6ee]"
                >
                  {RESTAURANT_INFO.phone} (Dining &amp; Takeaway)
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#c98a22]" />
                <a
                  href={`tel:${RESTAURANT_INFO.cateringPhone.replace(/\s+/g, "")}`}
                  className="transition hover:text-[#fbf6ee]"
                >
                  {RESTAURANT_INFO.cateringPhone} (Weddings &amp; Catering)
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#e9be69]" />
                <a
                  href={`mailto:${RESTAURANT_INFO.email}`}
                  className="transition hover:text-[#fbf6ee]"
                >
                  {RESTAURANT_INFO.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="brass-divider mt-14 h-px w-full" />

        <div className="mt-6 flex flex-col items-start justify-between gap-3 text-xs text-[#b59f82] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {RESTAURANT_INFO.name}, Singarayakonda.
            All rights reserved.
          </p>
          <p>Authentic Andhra Dining · Dine-In · Takeaway · Catering</p>
        </div>
      </div>
    </footer>
  );
}
