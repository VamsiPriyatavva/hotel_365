import { createFileRoute } from "@tanstack/react-router";
import homeBackground from "@/assets/andhra-table.webp.asset.json";

import { CategoryRail } from "@/components/site/CategoryRail";
import { HighlightsRail } from "@/components/site/HighlightsRail";
import { HomeHero } from "@/components/site/HomeHero";

const title = "Sneha Family Restaurant • Authentic Andhra Dining & Catering | Singarayakonda";
const description =
  "Order food, book a table or plan catering with Sneha Family Restaurant in Singarayakonda. Open 11 am to 11 pm.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(homeBackground.url.startsWith("https://")
        ? [
            { property: "og:image", content: homeBackground.url },
            { name: "twitter:image", content: homeBackground.url },
          ]
        : []),
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <HomeHero />
      <CategoryRail />
      <HighlightsRail />
    </>
  );
}
