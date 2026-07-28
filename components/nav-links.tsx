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
                border-b-2 mr-4 md:mr-0 md:border-0 border-gray-200 bg-white md:flex flex-col md:flex-row absolute md:static top-16 left-0 right-0 p-6 pb-12 md:p-4 pr-0 space-y-4 md:space-y-0 text-center text-lg md:text-base
                `}>
                <li className={`inline-block font-body px-4 md:px-2 py-3 md:py-1 ml-2 rounded-sm ${currPage === 'collisions' ? 'bg-black text-white cursor-default pointer-events-none text-white' : 'hover:bg-gray-200'}`}><Link href="/" className="block w-full h-full cursor-pointer" onClick={() => setNavIsOpen(false)}>Collision Data</Link></li>
                <li className={`inline-block font-body px-4 md:px-2 py-3 md:py-1 ml-2 rounded-sm ${currPage === 'news' ? 'bg-black text-white cursor-default pointer-events-none text-white' : 'hover:bg-gray-200'}`}><Link href="/news" className="block w-full h-full cursor-pointer" onClick={() => setNavIsOpen(false)}>Pedestrian News</Link></li>
                <li className={`inline-block font-body px-4 md:px-2 py-3 md:py-1 ml-2 rounded-sm ${currPage === 'about' ? 'bg-black text-white cursor-default pointer-events-none text-white' : 'hover:bg-gray-200'}`}><Link href="/about" className="block w-full h-full cursor-pointer" onClick={() => setNavIsOpen(false)}>About</Link></li>
            </ul>
        </>
    )
}


