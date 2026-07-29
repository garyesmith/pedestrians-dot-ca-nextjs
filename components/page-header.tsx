
import NavLinks from "@/components/nav-links";
import Link from "next/link";

interface NavLinkProps {
  currPage: string; 
}

export default function PageHeader({currPage}: NavLinkProps) {
    return (
        <div className="w-full max-w-7xl flex justify-between items-center p-3 px-5 pr-4 md:pr-0 text-sm md:text-base">
            <div className="w-auto border-b-[3px] border-red-700 pb-[1px] font-heading font-semibold">
              <Link href={"/"}>            
                <span className="whitespace-nowrap">Ontario Pedestrian Collision Tracker</span>
              </Link>
            </div>
            <NavLinks currPage={currPage} />
          </div>
    );
}