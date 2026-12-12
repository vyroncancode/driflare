import { ArticleSkeleton } from "@/components/skeletons";

export default function LoadingBlog() {
  return (
    <div className="container-page pt-10">
      <div className="skeleton h-9 w-72" />
      <div className="skeleton mt-4 h-4 w-full max-w-xl" />
      <div className="mt-10">
        <ArticleSkeleton />
      </div>
    </div>
  );
}
