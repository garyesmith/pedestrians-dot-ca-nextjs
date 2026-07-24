import PrivacyPolicyPage from "./page";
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
        <nav className="z-[1001] w-full flex justify-center border-b border-b-foreground/10 h-16">
          <PageHeader currPage="about" />
        </nav>
        <div className="flex-1 flex flex-col gap-20 w-full max-w-7xl p-0">
          <main className="flex-1 flex flex-col gap-6 mx-4">
            <div className="flex-1 w-full flex flex-col gap-12">
              <div className="w-full">
                <Suspense key="supabase-privacy-policy-suspense" fallback={<div className="w-full h-[500px] bg-gray-200 rounded-lg flex justify-center items-center"><img src="/loading.gif" alt="Loading..." className="w-[32px] h-auto center" /></div>}>
                  <PrivacyPolicyPage />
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
