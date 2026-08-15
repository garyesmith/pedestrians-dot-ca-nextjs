import AnalysisPage from "./page";
import PageHeader from "@/components/page-header";
import PageFooter from "@/components/page-footer";
import { Suspense } from "react";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen flex flex-col items-center">
      <div className="flex-1 w-full flex flex-col gap-10 items-center">
        <nav className="z-[1001] w-full flex justify-center">
          <PageHeader currPage="analysis" />
        </nav>
        <div className="flex-1 flex flex-col gap-20 w-full max-w-7xl p-0">
          <main className="flex-1 flex flex-col gap-6 mx-4">
            <div className="flex-1 w-full flex flex-col gap-12">
              <div className="w-full">
                <Suspense key="supabase-analysis-suspense" fallback={ <div className="w-full"><h1 className="font-heading font-semibold text-xl md:text-2xl mt-2 mb-4">Pedestrian Data Analysis</h1><div className="w-full h-[200px] md:h-[200px] md:w-1/4 bg-white rounded-lg flex justify-center items-center"><img src="/loading.gif" alt="Loading..." className="w-[32px] h-auto center" /></div></div>}>
                  <AnalysisPage />
                </Suspense>
              </div>
            </div>
          </main>
        </div>
        <PageFooter />
      </div>
    </main>
  );
}
