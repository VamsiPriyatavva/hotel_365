import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock, MapPin, Sparkles, Utensils } from "lucide-react";
import homeBackground from "@/assets/andhra-table.webp.asset.json";
import { RESTAURANT_INFO } from "@/data/menu";

export function HomeHero() {
  return (
    <section className="relative flex min-h-[88svh] items-end overflow-hidden bg-[#1e130c] pt-24 pb-12 sm:min-h-[92svh] sm:items-center sm:pb-16">
      {/* Full-bleed background photograph */}
      <img
        src={homeBackground.url}
        alt={homeBackground.alt}
        className="absolute inset-0 h-full w-full scale-[1.02] object-cover object-center"
      />

      {/* Rich layered editorial scrim for effortless headline readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#1a1009]/92 via-[#231710]/72 to-[#1a1009]/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#1a1009]/88 via-transparent to-[#1a1009]/40" />

      {/* Subtle warm radial glow behind text */}
      <div className="pointer-events-none absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-[#b83a22]/15 blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="animate-fade-up max-w-2xl">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e9be69]/40 bg-[#231710]/60 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#e9be69] backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{RESTAURANT_INFO.city} · {RESTAURANT_INFO.established}</span>
          </div>

          {/* Primary serif display title */}
          <h1 className="font-display mt-5 text-4xl font-semibold leading-[1.06] tracking-tight text-[#fbf6ee] sm:text-6xl lg:text-[4.25rem]">
            Authentic Andhra spice, served the{" "}
            <span className="italic text-[#e9be69]">family</span> way.
          </h1>

          {/* Subtitle */}
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#ecdcc4] sm:text-lg">
            Order food, book a family table, or plan grand catering with{" "}
            <strong className="font-semibold text-[#fbf6ee]">
              {RESTAURANT_INFO.name}
            </strong>
            . Slow-sealed dum biryanis, banana-leaf bhojanam, and fiery Guntur
            vepudu prepared fresh every day.
          </p>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              to="/menu"
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#b83a22] px-6 py-3.5 text-sm font-semibold text-[#fbf6ee] shadow-lg shadow-[#b83a22]/30 transition hover:bg-[#d1472c]"
            >
              <Utensils className="h-4 w-4" />
              Explore Full Menu
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#highlights"
              className="inline-flex items-center gap-2 rounded-full border border-[#fbf6ee]/30 bg-[#231710]/45 px-6 py-3.5 text-sm font-semibold text-[#fbf6ee] backdrop-blur-xs transition hover:border-[#e9be69] hover:bg-[#231710]/75 hover:text-[#e9be69]"
            >
              House Specials
            </a>
          </div>

          {/* Grounded info bar */}
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#fbf6ee]/15 pt-6 text-xs font-medium text-[#e7d4b6] sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#e9be69]" />
              Open Daily: {RESTAURANT_INFO.shortHours}
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#e9be69]" />
              NH-16 Main Road, Singarayakonda
            </span>
          </div>
        </div>

        {/* Subtle featured photo caption pill (desktop) */}
        <div className="pointer-events-none absolute bottom-0 right-4 hidden items-center gap-3 rounded-2xl border border-[#fbf6ee]/15 bg-[#1e130c]/70 px-4 py-3 text-left backdrop-blur-md lg:right-8 lg:flex">
          <span className="h-2 w-2 rounded-full bg-[#e9be69]" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#e9be69]">
              Today&apos;s Kitchen Icon
            </p>
            <p className="font-display text-sm text-[#fbf6ee]">
              Sneha Special Chicken Dum Biryani
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
