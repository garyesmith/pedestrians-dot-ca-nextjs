"use client";

import Link from "next/link";
import { useState } from "react";

interface NavLinkProps {
  currPage: string; 
}

export default function NavLinks({currPage}: NavLinkProps) {

    const [navIsOpen, setNavIsOpen] = useState(false);

    return (
        <>
            <button id="menu-btn" className="block md:hidden" onClick={() => setNavIsOpen(!navIsOpen)} >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
                </svg>
            </button>
            <ul className={`
                ${navIsOpen ? "flex" : "hidden"} 
                border-b-2 md:border-0 border-gray-200 bg-white md:flex flex-col md:flex-row absolute md:static top-16 left-0 right-0 p-4 space-y-4 md:space-y-0 md:space-x-6
                `}>
                <li className={`inline-block font-body px-2 py-1 rounded-sm ${currPage === 'collisions' ? 'bg-black text-white cursor-default pointer-events-none text-white' : 'hover:bg-gray-200'}`}><Link href="/">Collisions Map</Link></li>
                <li className={`inline-block font-body px-2 py-1 rounded-sm ${currPage === 'news' ? 'bg-black text-white cursor-default pointer-events-none text-white' : 'hover:bg-gray-200'}`}><Link href="/news">News Feed</Link></li>
                <li className={`inline-block font-body px-2 py-1 rounded-sm ${currPage === 'about' ? 'bg-black text-white cursor-default pointer-events-none text-white' : 'hover:bg-gray-200'}`}><Link href="/about">About</Link></li>
            </ul>
        </>
    )
}


