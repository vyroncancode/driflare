import { ToolSkeleton } from "@/components/skeletons";

export default function LoadingTool() {
  return (
    <div className="container-page pt-8">
      <div className="skeleton h-3 w-48" />
      <div className="skeleton mt-5 h-9 w-2/3 max-w-md" />
      <div className="skeleton mt-3 h-4 w-full max-w-xl" />
      <div className="mt-8">
        <ToolSkeleton />
      </div>
    </div>
  );
}
