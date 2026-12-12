import type { Metadata } from "next";
import { CategoryView } from "@/components/category-view";
import { categoryBySlug, toolsInCategory } from "@/lib/tools";

const category = categoryBySlug("utilities")!;

export const metadata: Metadata = {
  title: category.name,
  description: "Free online utilities for quick everyday problems: QR codes, unit conversion, percentages, dates, passwords and world clocks.",
  alternates: { canonical: "/utilities" },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: category.name,
            itemListElement: toolsInCategory(category.slug).map((tool, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: tool.name,
              url: `https://driflare.com/tool/${tool.slug}`,
            })),
          }),
        }}
      />
      <CategoryView category={category} />
    </>
  );
}
