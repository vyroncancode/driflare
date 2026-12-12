import { DirectorySkeleton } from "@/components/skeletons";

export default function LoadingDirectory() {
  return (
    <div className="container-page pt-10">
      <div className="skeleton h-3 w-32" />
      <div className="skeleton mt-5 h-9 w-64" />
      <div className="mt-8">
        <DirectorySkeleton />
      </div>
    </div>
  );
}
