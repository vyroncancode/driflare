import type { Metadata } from "next";
import { CategoryView } from "@/components/category-view";
import { categoryBySlug, toolsInCategory } from "@/lib/tools";

const category = categoryBySlug("developers")!;

export const metadata: Metadata = {
  title: category.name,
  description: "Developer utilities: JSON formatter, Base64, hashes, UUID, regex tester, timestamps and a website availability checker.",
  alternates: { canonical: "/developers" },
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
