import SkeletonCard from "@/components/ui/SkeletonCard";

export default function Loading() {
  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
      {/* Hero Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-12">
        <div className="lg:col-span-3">
          <div className="aspect-[16/9] w-full bg-gray-lt/20 rounded-2xl animate-pulse" />
          <div className="mt-6 space-y-4">
            <div className="h-10 bg-gray-lt/20 rounded-lg w-3/4 animate-pulse" />
            <div className="h-4 bg-gray-lt/20 rounded-lg w-1/2 animate-pulse" />
          </div>
        </div>
        <div className="hidden lg:flex flex-col gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className="w-24 h-24 bg-gray-lt/20 rounded-xl shrink-0 animate-pulse" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-4 bg-gray-lt/20 rounded w-full animate-pulse" />
                <div className="h-4 bg-gray-lt/20 rounded w-2/3 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grid Skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
      
      {/* Sidebar / More sections skeleton */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-8">
          <div className="h-8 bg-gray-lt/20 rounded-lg w-48 animate-pulse mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-4">
                <div className="w-32 h-20 bg-gray-lt/20 rounded-xl shrink-0 animate-pulse" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 bg-gray-lt/20 rounded w-full animate-pulse" />
                  <div className="h-4 bg-gray-lt/20 rounded w-2/3 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <div className="h-[400px] bg-gray-lt/20 rounded-2xl animate-pulse" />
          <div className="h-[300px] bg-gray-lt/20 rounded-2xl animate-pulse" />
        </div>
      </div>
    </main>
  );
}
