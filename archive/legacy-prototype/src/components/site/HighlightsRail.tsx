import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Clock,
  PartyPopper,
  Phone,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";
import {
  formatRupees,
  MENU_ITEMS,
  RESTAURANT_INFO,
  type DietType,
  type MenuItem,
} from "@/data/menu";
import { DietBadge, SpiceMeter } from "./DietBadge";
import { DishDetailModal } from "./DishDetailModal";

export function HighlightsRail() {
  const [dietFilter, setDietFilter] = useState<"all" | DietType>("all");
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);

  const featuredItems = MENU_ITEMS.filter((item) => item.featured);
  const visibleItems =
    dietFilter === "all"
      ? featuredItems
      : featuredItems.filter((item) => item.diet === dietFilter);

  return (
    <section
      id="highlights"
      className="relative border-t border-[#231710]/8 bg-[#f3eadc] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Quick Filter */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#b83a22]">
              <Sparkles className="h-3.5 w-3.5" />
              House Highlights
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#231710] sm:text-4xl">
              Dishes Singarayakonda comes back for
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#665143] sm:text-base">
              Tap any signature plate to see its spice profile, ingredients, and
              traditional kitchen pairing.
            </p>
          </div>

          <div
            className="inline-flex self-start rounded-full border border-[#231710]/12 bg-[#fbf6ee] p-1 shadow-xs"
            role="tablist"
            aria-label="Filter house highlights"
          >
            {(
              [
                { value: "all", label: "All Signatures" },
                { value: "veg", label: "Pure Veg" },
                { value: "non-veg", label: "Non-Veg" },
              ] as const
            ).map((tab) => {
              const active = dietFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setDietFilter(tab.value)}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#231710] text-[#fbf6ee] shadow-xs"
                      : "text-[#574336] hover:text-[#231710]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Highlights grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibleItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedDish(item)}
              className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-[#231710]/8 bg-[#fbf6ee] text-left shadow-xs transition duration-300 hover:-translate-y-1 hover:border-[#c98a22]/50 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#b83a22]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#2c1d13]">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3.5">
                  <DietBadge diet={item.diet} />
                  {item.badges?.[0] && (
                    <span className="rounded-full bg-[#231710]/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#e9be69] backdrop-blur-xs">
                      {item.badges[0]}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold leading-snug text-[#231710] transition group-hover:text-[#b83a22]">
                    {item.name}
                  </h3>
                  <span className="shrink-0 font-display text-base font-semibold text-[#b83a22]">
                    {formatRupees(item.price)}
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-[#665143]">
                  {item.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-[#231710]/8 pt-3">
                  <SpiceMeter spice={item.spice} />
                  <span className="text-[11px] font-semibold text-[#7d6555] transition group-hover:text-[#b83a22]">
                    Details →
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Full menu CTA */}
        <div className="mt-12 flex justify-center">
          <Link
            to="/menu"
            className="group inline-flex items-center gap-2.5 rounded-full bg-[#231710] px-7 py-3.5 text-sm font-semibold text-[#fbf6ee] shadow-md transition hover:bg-[#b83a22]"
          >
            Browse All {MENU_ITEMS.length} Dishes in Full Menu
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Hospitality Strip: Order, Dine-In, Catering */}
        <div className="mt-20 grid gap-5 md:grid-cols-3">
          <div className="rounded-3xl border border-[#231710]/10 bg-[#fbf6ee] p-6 shadow-xs">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#b83a22]/10 text-[#b83a22]">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <h3 className="font-display mt-4 text-xl font-semibold text-[#231710]">
              Hot Takeaway &amp; Orders
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#665143]">
              Freshly packed dum biryanis, family carrier meals, and crisp
              starters ready for pickup every day from {RESTAURANT_INFO.shortHours}.
            </p>
            <a
              href={`tel:${RESTAURANT_INFO.phone.replace(/\s+/g, "")}`}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#b83a22] hover:text-[#922a17]"
            >
              <Phone className="h-3.5 w-3.5" />
              {RESTAURANT_INFO.phone}
            </a>
          </div>

          <div className="rounded-3xl border border-[#231710]/10 bg-[#fbf6ee] p-6 shadow-xs">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2f5c3e]/10 text-[#2f5c3e]">
              <Users className="h-5 w-5" />
            </span>
            <h3 className="font-display mt-4 text-xl font-semibold text-[#231710]">
              Family AC Dining Hall
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#665143]">
              Comfortable seating for families, highway travelers along NH-16,
              and weekend birthday feasts with warm Andhra hospitality.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2f5c3e]">
              <Clock className="h-3.5 w-3.5" />
              {RESTAURANT_INFO.hoursLabel}
            </span>
          </div>

          <div className="rounded-3xl border border-[#231710]/10 bg-[#fbf6ee] p-6 shadow-xs">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#c98a22]/15 text-[#9a670f]">
              <PartyPopper className="h-5 w-5" />
            </span>
            <h3 className="font-display mt-4 text-xl font-semibold text-[#231710]">
              Weddings &amp; Catering
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#665143]">
              Traditional banana-leaf catering across Singarayakonda, Ongole,
              and Prakasam district for 50 to 2,000+ guests.
            </p>
            <a
              href={`tel:${RESTAURANT_INFO.cateringPhone.replace(/\s+/g, "")}`}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9a670f] hover:text-[#704908]"
            >
              <Phone className="h-3.5 w-3.5" />
              {RESTAURANT_INFO.cateringPhone}
            </a>
          </div>
        </div>
      </div>

      {/* Dish details modal */}
      <DishDetailModal
        item={selectedDish}
        onClose={() => setSelectedDish(null)}
      />
    </section>
  );
}
