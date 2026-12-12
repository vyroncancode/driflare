import { CardGridSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="container-page py-16">
      <div className="skeleton h-3 w-40" />
      <div className="skeleton mt-4 h-10 w-2/3 max-w-lg" />
      <div className="skeleton mt-4 h-4 w-full max-w-xl" />
      <div className="mt-10">
        <CardGridSkeleton count={6} />
      </div>
    </div>
  );
}
