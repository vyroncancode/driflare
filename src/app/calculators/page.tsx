import type { Metadata } from "next";
import { CategoryView } from "@/components/category-view";
import { categoryBySlug } from "@/lib/tools";

const category = categoryBySlug("calculators")!;

export const metadata: Metadata = {
  title: "Calculators and maths",
  description: "Fraction sheets, statistics, geometry and number theory calculators that show the working, not just the answer.",
  alternates: { canonical: "/calculators" },
};

export default function Page() {
  return <CategoryView category={category} />;
}
