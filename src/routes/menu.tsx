import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Clock,
  Flame,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  formatRupees,
  getCategoryCount,
  MENU_CATEGORIES,
  MENU_ITEMS,
  SPICE_META,
  type DietType,
  type MenuItem,
  type SpiceLevel,
} from "@/data/menu";
import { DietBadge, SpiceMeter } from "@/components/site/DietBadge";
import { DishDetailModal } from "@/components/site/DishDetailModal";

type SortOption = "featured" | "price-asc" | "price-desc" | "spice-desc";

interface MenuSearchParams {
  category?: string;
  q?: string;
  diet?: "all" | DietType;
  spice?: "all" | SpiceLevel;
  sort?: SortOption;
}

const VALID_DIETS = new Set(["all", "veg", "non-veg"]);
const VALID_SPICES = new Set(["all", "mild", "medium", "hot", "fiery"]);
const VALID_SORTS = new Set(["featured", "price-asc", "price-desc", "spice-desc"]);
const VALID_CATEGORIES = new Set(MENU_CATEGORIES.map((c) => c.slug));

const title = "Full Menu • Sneha Family Restaurant | Singarayakonda";
const description =
  "Browse authentic Andhra dum biryanis, banana-leaf meals, fiery starters, curries, tiffins, breads, and sweets with search and dietary filters.";

export const Route = createFileRoute("/menu")({
  validateSearch: (search: Record<string, unknown>): MenuSearchParams => {
    const rawCat = typeof search.category === "string" ? search.category : undefined;
    const rawQ = typeof search.q === "string" ? search.q : undefined;
    const rawDiet = typeof search.diet === "string" ? search.diet : undefined;
    const rawSpice = typeof search.spice === "string" ? search.spice : undefined;
    const rawSort = typeof search.sort === "string" ? search.sort : undefined;

    return {
      category: rawCat && VALID_CATEGORIES.has(rawCat) ? rawCat : undefined,
      q: rawQ && rawQ.trim().length > 0 ? rawQ : undefined,
      diet: rawDiet && VALID_DIETS.has(rawDiet) ? (rawDiet as "all" | DietType) : undefined,
      spice: rawSpice && VALID_SPICES.has(rawSpice) ? (rawSpice as "all" | SpiceLevel) : undefined,
      sort: rawSort && VALID_SORTS.has(rawSort) ? (rawSort as SortOption) : undefined,
    };
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: MenuPage,
});

function MenuPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);

  const activeCategory = search.category ?? "all";
  const activeQuery = search.q ?? "";
  const activeDiet = search.diet ?? "all";
  const activeSpice = search.spice ?? "all";
  const activeSort = search.sort ?? "featured";

  const updateParams = (patch: Partial<MenuSearchParams>) => {
    navigate({
      replace: true,
      search: (prev) => {
        const next: MenuSearchParams = { ...prev, ...patch };
        if (!next.category || next.category === "all") delete next.category;
        if (!next.q || next.q.trim() === "") delete next.q;
        if (!next.diet || next.diet === "all") delete next.diet;
        if (!next.spice || next.spice === "all") delete next.spice;
        if (!next.sort || next.sort === "featured") delete next.sort;
        return next;
      },
    });
  };

  const resetFilters = () => {
    navigate({ replace: true, search: {} });
  };

  const hasActiveFilters =
    activeCategory !== "all" ||
    activeQuery.trim().length > 0 ||
    activeDiet !== "all" ||
    activeSpice !== "all" ||
    activeSort !== "featured";

  const filteredItems = useMemo(() => {
    const query = activeQuery.trim().toLowerCase();

    const list = MENU_ITEMS.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) {
        return false;
      }
      if (activeDiet !== "all" && item.diet !== activeDiet) {
        return false;
      }
      if (activeSpice !== "all" && item.spice !== activeSpice) {
        return false;
      }
      if (query.length > 0) {
        const haystack = [
          item.name,
          item.description,
          item.category,
          ...item.ingredients,
          ...(item.badges ?? []),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (activeSort) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "spice-desc":
        sorted.sort(
          (a, b) => SPICE_META[b.spice].level - SPICE_META[a.spice].level,
        );
        break;
      case "featured":
      default:
        sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
        break;
    }

    return sorted;
  }, [activeCategory, activeDiet, activeQuery, activeSpice, activeSort]);

  const currentCategoryObj = MENU_CATEGORIES.find((c) => c.slug === activeCategory);

  return (
    <div className="min-h-screen bg-[#fbf6ee] pt-18">
      {/* Page Hero Header */}
      <section className="heritage-dots relative overflow-hidden bg-[#231710] py-14 text-[#fbf6ee] sm:py-18">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#b83a22]/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#e9be69]">
                <Sparkles className="h-3.5 w-3.5" />
                {currentCategoryObj
                  ? currentCategoryObj.teluguLabel
                  : "Complete Kitchen Index"}
              </p>
              <h1 className="font-display mt-2.5 text-3xl font-semibold tracking-tight sm:text-5xl">
                {currentCategoryObj ? currentCategoryObj.name : "Our Full Andhra Menu"}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#e3d2b6] sm:text-base">
                {currentCategoryObj
                  ? currentCategoryObj.description
                  : "Explore every dish cooked daily in our Singarayakonda kitchen — filter by category, vegetarian preference, spice level, or search by ingredient."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#e9be69]">
              <span className="rounded-full border border-[#e9be69]/30 bg-[#342116] px-3.5 py-1.5">
                {MENU_ITEMS.length} Dishes
              </span>
              <span className="rounded-full border border-[#e9be69]/30 bg-[#342116] px-3.5 py-1.5">
                {MENU_ITEMS.filter((i) => i.diet === "veg").length} Pure Veg
              </span>
              <span className="rounded-full border border-[#e9be69]/30 bg-[#342116] px-3.5 py-1.5">
                Open 11 am – 11 pm
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Search, Category & Filter Bar */}
      <div className="sticky top-18 z-30 border-b border-[#231710]/10 bg-[#fbf6ee]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          {/* Top controls row */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search input */}
            <div className="relative flex-1 lg:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7d6555]" />
              <input
                type="search"
                value={activeQuery}
                onChange={(e) => updateParams({ q: e.target.value })}
                placeholder="Search biryani, gongura, paneer, dosa..."
                aria-label="Search menu dishes and ingredients"
                className="w-full rounded-full border border-[#231710]/15 bg-white py-2.5 pl-10 pr-10 text-sm text-[#231710] placeholder:text-[#967e6d] shadow-xs transition focus:border-[#b83a22] focus:outline-none focus:ring-2 focus:ring-[#b83a22]/20"
              />
              {activeQuery && (
                <button
                  type="button"
                  onClick={() => updateParams({ q: undefined })}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#7d6555] hover:bg-[#f3eadc] hover:text-[#231710]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Secondary filters: Diet, Spice, Sort */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Diet segmented toggle */}
              <div
                className="inline-flex rounded-full border border-[#231710]/12 bg-[#f3eadc] p-1"
                role="group"
                aria-label="Filter by diet"
              >
                {(
                  [
                    { value: "all", label: "All" },
                    { value: "veg", label: "Veg" },
                    { value: "non-veg", label: "Non-Veg" },
                  ] as const
                ).map((option) => {
                  const isActive = activeDiet === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => updateParams({ diet: option.value })}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                        isActive
                          ? "bg-[#231710] text-[#fbf6ee] shadow-xs"
                          : "text-[#574336] hover:text-[#231710]"
                      }`}
                    >
                      {option.value !== "all" && (
                        <span
                          className={`h-2 w-2 rounded-full ${
                            option.value === "veg"
                              ? isActive
                                ? "bg-[#6fd08c]"
                                : "bg-[#2f5c3e]"
                              : isActive
                                ? "bg-[#f2846c]"
                                : "bg-[#922a17]"
                          }`}
                        />
                      )}
                      {option.label}
                    </button>
                  );
                })}
              </div>

              {/* Spice dropdown */}
              <label className="relative inline-flex items-center">
                <Flame className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#b83a22]" />
                <select
                  value={activeSpice}
                  onChange={(e) =>
                    updateParams({ spice: e.target.value as "all" | SpiceLevel })
                  }
                  aria-label="Filter by spice level"
                  className="cursor-pointer appearance-none rounded-full border border-[#231710]/15 bg-white py-2 pl-8 pr-7 text-xs font-semibold text-[#231710] shadow-xs focus:border-[#b83a22] focus:outline-none focus:ring-2 focus:ring-[#b83a22]/20"
                >
                  <option value="all">Any Spice</option>
                  <option value="mild">Mild</option>
                  <option value="medium">Medium</option>
                  <option value="hot">Hot</option>
                  <option value="fiery">Fiery Andhra</option>
                </select>
              </label>

              {/* Sort dropdown */}
              <label className="relative inline-flex items-center">
                <SlidersHorizontal className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#665143]" />
                <select
                  value={activeSort}
                  onChange={(e) => updateParams({ sort: e.target.value as SortOption })}
                  aria-label="Sort menu items"
                  className="cursor-pointer appearance-none rounded-full border border-[#231710]/15 bg-white py-2 pl-8 pr-7 text-xs font-semibold text-[#231710] shadow-xs focus:border-[#b83a22] focus:outline-none focus:ring-2 focus:ring-[#b83a22]/20"
                >
                  <option value="featured">Sort: Signature</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="spice-desc">Spiciest First</option>
                </select>
              </label>
            </div>
          </div>

          {/* Horizontal Category Tabs */}
          <div className="no-scrollbar -mx-4 mt-3.5 flex gap-2 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:px-0">
            <button
              type="button"
              onClick={() => updateParams({ category: undefined })}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                activeCategory === "all"
                  ? "border-[#b83a22] bg-[#b83a22] text-[#fbf6ee]"
                  : "border-[#231710]/12 bg-white text-[#4f3c30] hover:border-[#b83a22]/50 hover:text-[#b83a22]"
              }`}
            >
              All Dishes
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  activeCategory === "all"
                    ? "bg-[#fbf6ee]/20 text-[#fbf6ee]"
                    : "bg-[#f3eadc] text-[#665143]"
                }`}
              >
                {MENU_ITEMS.length}
              </span>
            </button>

            {MENU_CATEGORIES.map((category) => {
              const active = activeCategory === category.slug;
              const count = getCategoryCount(category.slug);
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => updateParams({ category: category.slug })}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-[#b83a22] bg-[#b83a22] text-[#fbf6ee]"
                      : "border-[#231710]/12 bg-white text-[#4f3c30] hover:border-[#b83a22]/50 hover:text-[#b83a22]"
                  }`}
                >
                  {category.shortName}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active
                        ? "bg-[#fbf6ee]/20 text-[#fbf6ee]"
                        : "bg-[#f3eadc] text-[#665143]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results Area */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {/* Status bar */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#5f4b3d]">
            Showing{" "}
            <strong className="font-semibold text-[#231710]">
              {filteredItems.length}
            </strong>{" "}
            {filteredItems.length === 1 ? "dish" : "dishes"}
            {currentCategoryObj && (
              <>
                {" "}
                in{" "}
                <strong className="font-semibold text-[#231710]">
                  {currentCategoryObj.name}
                </strong>
              </>
            )}
            {activeQuery && (
              <>
                {" "}
                matching &ldquo;
                <span className="font-semibold text-[#b83a22]">{activeQuery}</span>
                &rdquo;
              </>
            )}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#231710]/15 bg-[#f3eadc] px-3.5 py-1.5 text-xs font-semibold text-[#231710] transition hover:bg-[#e8dac4]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>

        {/* Dish Grid */}
        {filteredItems.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const cat = MENU_CATEGORIES.find((c) => c.slug === item.category);
              return (
                <article
                  key={item.id}
                  onClick={() => setSelectedDish(item)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedDish(item);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-[#231710]/8 bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:border-[#c98a22]/60 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#b83a22]"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#2c1d13]">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3.5">
                      <DietBadge diet={item.diet} />
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {item.badges?.slice(0, 1).map((badge) => (
                          <span
                            key={badge}
                            className="rounded-full bg-[#231710]/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#e9be69] backdrop-blur-xs"
                          >
                            {badge}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#b83a22]">
                        {cat?.shortName}
                      </span>
                      {item.availableTime && (
                        <span className="text-[10px] font-medium text-[#7d6555]">
                          {item.availableTime}
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex items-start justify-between gap-3">
                      <h2 className="font-display text-xl font-semibold leading-snug text-[#231710] transition group-hover:text-[#b83a22]">
                        {item.name}
                      </h2>
                      <span className="shrink-0 rounded-full bg-[#f3eadc] px-2.5 py-1 font-display text-base font-semibold text-[#231710]">
                        {formatRupees(item.price)}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-[#665143]">
                      {item.description}
                    </p>

                    {/* Footer meta */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#231710]/8 pt-3.5 text-xs text-[#665143]">
                      <SpiceMeter spice={item.spice} />
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-[#c98a22]" />
                          {item.serves}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#c98a22]" />
                          {item.prepTime}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-[#231710]/20 bg-[#f3eadc]/60 px-6 py-16 text-center">
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#fbf6ee] text-[#b83a22] shadow-xs">
              <Search className="h-6 w-6" />
            </div>
            <h2 className="font-display mt-4 text-2xl font-semibold text-[#231710]">
              No matching dishes found
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#665143]">
              Try clearing your search term, picking a different spice level, or
              switching back to all categories.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#231710] px-5 py-2.5 text-sm font-semibold text-[#fbf6ee] transition hover:bg-[#b83a22]"
            >
              <RotateCcw className="h-4 w-4" />
              Reset all filters
            </button>
          </div>
        )}
      </section>

      <DishDetailModal
        item={selectedDish}
        onClose={() => setSelectedDish(null)}
      />
    </div>
  );
}
