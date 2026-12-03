export default function WatchLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6 bg-[#0a0a0a] min-h-screen animate-pulse">
      <div className="w-full aspect-video bg-[#141414] border border-gray-800" />
      <div className="mt-4 bg-[#111] border border-gray-800 p-5">
        <div className="h-7 w-3/4 bg-[#222] mb-3" />
        <div className="h-4 w-48 bg-[#1c1c1c]" />
      </div>
      <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="bg-[#141414] border border-gray-800">
            <div className="aspect-video w-full bg-[#1e1e1e]" />
            <div className="p-3 space-y-2">
              <div className="h-4 w-full bg-[#222]" />
              <div className="h-3 w-20 bg-[#1c1c1c]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
