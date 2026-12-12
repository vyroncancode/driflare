import type { Metadata } from "next";
import { CategoryView } from "@/components/category-view";
import { categoryBySlug } from "@/lib/tools";

const category = categoryBySlug("finance")!;

export const metadata: Metadata = {
  title: "Money and finance",
  description: "Compound interest, savings goals, salary conversion and inflation calculators. No bank connection, no account.",
  alternates: { canonical: "/finance" },
};

export default function Page() {
  return <CategoryView category={category} />;
}
