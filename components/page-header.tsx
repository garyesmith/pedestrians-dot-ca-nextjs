
import NavLinks from "@/components/nav-links";
import Link from "next/link";

interface NavLinkProps {
  currPage: string; 
}

export default function PageHeader({currPage}: NavLinkProps) {
    return (
        <div className="w-full max-w-7xl flex justify-between items-center p-3 px-5 pr-4 text-sm md:text-md">
            <div className="w-1/3 min-w-[150px] font-heading font-bold">
              <Link href={"/"}>            
                <span className="whitespace-nowrap">Ontario Pedestrian </span><br className="block md:hidden" />
                <span className="whitespace-nowrap">Collision Tracker</span>
              </Link>
            </div>
            <NavLinks currPage={currPage} />
          </div>
    );
}