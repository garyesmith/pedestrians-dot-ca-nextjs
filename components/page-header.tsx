
import NavLinks from "@/components/nav-links";
import Link from "next/link";

interface NavLinkProps {
  currPage: string; 
}

export default function PageHeader({currPage}: NavLinkProps) {
    return (
       
      <div className="w-full max-w-7xl flex justify-between items-center pb-0 pt-1 px-5 pr-4 md:pr-0 text-sm md:text-base">
        <Link href={"/"}>
          <span className="whitespace-nowrap text-gray-700 text-lg font-semibold mt-3 font-heading border-b-2 border-red-700 hover:border-black">Pedestrians.ca</span>
        </Link>
        <NavLinks currPage={currPage} />
      </div>
        
    );
}