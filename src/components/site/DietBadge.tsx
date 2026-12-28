import { Flame } from "lucide-react";
import { SPICE_META, type DietType, type SpiceLevel } from "@/data/menu";

interface DietBadgeProps {
  diet: DietType;
  showLabel?: boolean;
  size?: "sm" | "md";
}

export function DietBadge({ diet, showLabel = false, size = "sm" }: DietBadgeProps) {
  const isVeg = diet === "veg";
  const boxSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const dotSize = size === "sm" ? "h-2 w-2" : "h-2.5 w-2.5";

  return (
    <span
      className="inline-flex items-center gap-1.5"
      title={isVeg ? "Vegetarian" : "Non-Vegetarian"}
      aria-label={isVeg ? "Vegetarian" : "Non-Vegetarian"}
    >
      <span
        className={`inline-flex ${boxSize} items-center justify-center rounded-[3px] border bg-white/95 ${
          isVeg ? "border-[#2f5c3e]" : "border-[#922a17]"
        }`}
      >
        <span
          className={`${dotSize} rounded-full ${
            isVeg ? "bg-[#2f5c3e]" : "bg-[#922a17]"
          }`}
        />
      </span>
      {showLabel && (
        <span
          className={`text-xs font-medium tracking-wide ${
            isVeg ? "text-[#2f5c3e]" : "text-[#922a17]"
          }`}
        >
          {isVeg ? "Pure Veg" : "Non-Veg"}
        </span>
      )}
    </span>
  );
}

interface SpiceMeterProps {
  spice: SpiceLevel;
  showLabel?: boolean;
}

export function SpiceMeter({ spice, showLabel = true }: SpiceMeterProps) {
  const meta = SPICE_META[spice];

  return (
    <span
      className="inline-flex items-center gap-1"
      title={`Spice level: ${meta.label}`}
      aria-label={`Spice level: ${meta.label}`}
    >
      <span className="inline-flex items-center">
        {[1, 2, 3, 4].map((index) => (
          <Flame
            key={index}
            className={`h-3.5 w-3.5 -ml-0.5 first:ml-0 ${
              index <= meta.level
                ? `${meta.colorClass} fill-current`
                : "text-[#261912]/15"
            }`}
          />
        ))}
      </span>
      {showLabel && (
        <span className={`ml-0.5 text-[11px] font-semibold ${meta.colorClass}`}>
          {meta.label}
        </span>
      )}
    </span>
  );
}
