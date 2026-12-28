import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { getCategoryCount, MENU_CATEGORIES } from "@/data/menu";

export function CategoryRail() {
  const railRef = useRef<HTMLDivElement>(null);

  const scrollRail = (direction: "prev" | "next") => {
    const node = railRef.current;
    if (!node) return;
    const distance = Math.max(320, node.clientWidth * 0.72);
    node.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="categories"
      className="relative overflow-hidden bg-[#fbf6ee] py-16 sm:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b83a22]">
              Browse by Craving
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#231710] sm:text-4xl">
              From banana-leaf meals to clay-oven breads
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#665143] sm:text-base">
              Pick a category below to jump straight into our full filtered menu
              with prices, spice levels, and veg/non-veg indicators.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => scrollRail("prev")}
                aria-label="Scroll categories left"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#231710]/15 bg-[#f3eadc] text-[#231710] transition hover:border-[#b83a22] hover:bg-[#b83a22] hover:text-[#fbf6ee]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail("next")}
                aria-label="Scroll categories right"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#231710]/15 bg-[#f3eadc] text-[#231710] transition hover:border-[#b83a22] hover:bg-[#b83a22] hover:text-[#fbf6ee]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#b83a22] transition hover:text-[#922a17]"
            >
              View full menu
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Horizontal editorial category rail */}
        <div
          ref={railRef}
          className="no-scrollbar -mx-4 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0"
        >
          {MENU_CATEGORIES.map((category) => {
            const count = getCategoryCount(category.slug);
            return (
              <Link
                key={category.id}
                to="/menu"
                search={{ category: category.slug }}
                className="group relative flex w-[250px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl bg-[#231710] shadow-md ring-1 ring-[#231710]/10 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl sm:w-[272px]"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1b110b]/95 via-[#1b110b]/30 to-transparent" />

                  {/* Top tag */}
                  <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#fbf6ee]/92 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#231710] backdrop-blur-xs">
                      {category.highlightTag}
                    </span>
                    <span className="rounded-full bg-[#231710]/70 px-2.5 py-1 text-[11px] font-semibold text-[#e9be69] backdrop-blur-xs">
                      {count} items
                    </span>
                  </div>

                  {/* Bottom content */}
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="text-xs font-medium tracking-wide text-[#e9be69]">
                      {category.teluguLabel}
                    </p>
                    <h3 className="font-display mt-1 text-xl font-semibold leading-snug text-[#fbf6ee]">
                      {category.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#e6d6bd]">
                      {category.description}
                    </p>
                    <span className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#fbf6ee] transition group-hover:text-[#e9be69]">
                      Explore dishes
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
