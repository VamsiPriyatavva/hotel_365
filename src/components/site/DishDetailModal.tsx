import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Clock, UtensilsCrossed, Users, X, ArrowRight, Sparkles } from "lucide-react";
import {
  formatRupees,
  getCategoryBySlug,
  type MenuItem,
} from "@/data/menu";
import { DietBadge, SpiceMeter } from "./DietBadge";

interface DishDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export function DishDetailModal({ item, onClose }: DishDetailModalProps) {
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  const category = getCategoryBySlug(item.category);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#180f09]/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-up relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-[#fbf6ee] shadow-2xl ring-1 ring-[#231710]/10 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dish details"
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#231710]/75 text-[#fbf6ee] backdrop-blur-sm transition hover:bg-[#b83a22] focus:outline-none focus:ring-2 focus:ring-[#e9be69]"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Image banner */}
        <div className="relative h-64 w-full overflow-hidden bg-[#2c1d13] sm:h-72">
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#231710]/85 via-[#231710]/15 to-transparent" />

          {/* Floating badges */}
          <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fbf6ee]/95 px-2.5 py-1 text-xs font-semibold text-[#231710] shadow-xs">
                <DietBadge diet={item.diet} showLabel />
              </span>
              {item.badges?.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1 rounded-full bg-[#b83a22] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#fbf6ee]"
                >
                  <Sparkles className="h-3 w-3" />
                  {badge}
                </span>
              ))}
            </div>
            <span className="font-display text-2xl font-semibold text-[#fbf6ee] drop-shadow-sm sm:text-3xl">
              {formatRupees(item.price)}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#b83a22]">
            <span>{category?.name ?? item.category}</span>
            {item.availableTime && (
              <span className="rounded-full bg-[#e9be69]/25 px-2.5 py-0.5 text-[11px] font-semibold normal-case tracking-normal text-[#6b460a]">
                Served {item.availableTime}
              </span>
            )}
          </div>

          <h2
            id="dish-modal-title"
            className="font-display mt-2 text-2xl font-semibold leading-tight text-[#231710] sm:text-3xl"
          >
            {item.name}
          </h2>

          {/* Meta row */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-[#231710]/10 py-3 text-sm text-[#574336]">
            <SpiceMeter spice={item.spice} />
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[#c98a22]" />
              {item.serves}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#c98a22]" />
              ~{item.prepTime}
            </span>
          </div>

          <p className="mt-5 text-[15px] leading-relaxed text-[#46352b]">
            {item.description}
          </p>

          {/* Ingredients */}
          <div className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#665143]">
              Key Ingredients
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {item.ingredients.map((ingredient) => (
                <span
                  key={ingredient}
                  className="rounded-full border border-[#231710]/12 bg-[#f3eadc] px-3 py-1 text-xs font-medium text-[#3b291e]"
                >
                  {ingredient}
                </span>
              ))}
            </div>
          </div>

          {/* Pairing note */}
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#c98a22]/25 bg-[#f3eadc]/70 p-4">
            <UtensilsCrossed className="mt-0.5 h-4 w-4 shrink-0 text-[#b83a22]" />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8a5d10]">
                Kitchen Pairing Note
              </p>
              <p className="mt-1 text-sm text-[#3d2b20]">{item.pairing}</p>
            </div>
          </div>

          {/* Footer actions */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              to="/menu"
              search={{ category: item.category }}
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#231710] px-5 py-2.5 text-sm font-semibold text-[#fbf6ee] transition hover:bg-[#b83a22]"
            >
              More in {category?.shortName ?? "Menu"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[#231710]/20 px-5 py-2.5 text-sm font-medium text-[#231710] transition hover:bg-[#f3eadc]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
