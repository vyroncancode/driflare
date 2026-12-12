import type { Metadata } from "next";
import { CategoryView } from "@/components/category-view";
import { categoryBySlug } from "@/lib/tools";

const category = categoryBySlug("health")!;

export const metadata: Metadata = {
  title: "Health and fitness",
  description: "Hydration, energy needs, heart rate zones and running pace, calculated from the numbers you provide.",
  alternates: { canonical: "/health" },
};

export default function Page() {
  return <CategoryView category={category} />;
}
