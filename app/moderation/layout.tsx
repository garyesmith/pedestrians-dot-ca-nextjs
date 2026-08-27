import Link from "next/link";
import { Suspense } from "react";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen flex flex-col items-center overflow-auto">
      <div className="w-full gap-20 items-center h-[25vh]">
        <div className="w-full p-0 m-0">
            <Suspense key="supabase-edit-collisions-stream" fallback={<p className="p-6">Loading data...</p>}>
                {children}
            </Suspense>
        </div>
      </div>
    </main>
  );
}
