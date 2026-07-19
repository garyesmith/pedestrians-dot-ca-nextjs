"use client";

import Link from "next/link";

interface NavLinkProps {
  currPage: string; 
}

export function NavLinks({currPage}: NavLinkProps) {

    console.log("currPage="+currPage);
    
    return (
        <ul className="w-auto flex justify-end list-none items-center space-x-6">
            <li className={`inline-block font-body rounded px-2 py-1 ${currPage === 'collisions' ? 'bg-blue-500 text-white' : ''}`}><Link href="/">Collisions Map</Link></li>
            <li className={`inline-block font-body rounded px-2 py-1 ${currPage === 'news' ? 'bg-blue-500 text-white' : ''}`}><Link href="/news">News Feed</Link></li>
            <li className={`inline-block font-body rounded px-2 py-12 ${currPage === 'about' ? 'bg-blue-500 text-white' : ''}`}><Link href="/about">About</Link></li>
        </ul>
    )
}


