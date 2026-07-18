import Link from "next/link";
import { Suspense } from "react";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen flex flex-col items-center">
      <div className="w-full gap-20 items-center h-[25vh]">
        <nav className="w-full border-b border-b-foreground/10 h-16 mb-0 p-5 pt-5 bg-zinc-200">
            <Link href="/" className="w-1/2 font-heading font-bold">Ontario Pedestrian Collision Tracker</Link>
        </nav>
        <div className="w-full p-0 m-0">
            <Suspense key="supabase-edit-collisions-stream" fallback={<p className="p-6">Loading data...</p>}>
                {children}
            </Suspense>
        </div>
      </div>
    </main>
  );
}
