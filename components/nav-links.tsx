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
                border-b-2 mr-4 md:mr-0 md:border-0 border-gray-200 bg-white md:flex flex-col md:flex-row absolute md:static top-16 left-0 right-0 p-0 pb-12 md:p-4 pr-0 space-y-4 md:space-y-0 text-lg md:text-sm justify-end text-center
                `}>
                <li className={`inline-block font-body text-sky-700 p-0 ml-4 mr-0 rounded-sm ${currPage === 'collisions' ? 'bg-black text-white cursor-default pointer-events-none text-white' : 'hover:!underline'}`}><Link href="/" className="block w-full h-full px-5 md:px-3 py-3 md:py-1 cursor-pointer" onClick={() => setNavIsOpen(false)}>Collision Map</Link></li>
                <li className={`inline-block font-body text-sky-700 p-0 ml-4 mr-0 rounded-sm ${currPage === 'analysis' ? 'bg-black text-white cursor-default pointer-events-none text-white' : 'hover:!underline'}`}><Link href="/analysis" className="block w-full h-full px-5 md:px-3 py-3 md:py-1 cursor-pointer" onClick={() => setNavIsOpen(false)}>Data Analysis</Link></li>
                <li className={`inline-block font-body text-sky-700 p-0 ml-4 mr-0 rounded-sm ${currPage === 'news' ? 'bg-black text-white cursor-default pointer-events-none text-white' : 'hover:!underline'}`}><Link href="/news" className="block w-full h-full px-5 md:px-3 py-3 md:py-1 cursor-pointer" onClick={() => setNavIsOpen(false)}>News Feed</Link></li>
                <li className={`inline-block font-body text-sky-700 p-0 ml-4 mr-0 rounded-sm ${currPage === 'about' ? 'bg-black text-white cursor-default pointer-events-none text-white' : 'hover:!underline'}`}><Link href="/about" className="block w-full h-full px-5 md:px-3 py-3 md:py-1 cursor-pointer" onClick={() => setNavIsOpen(false)}>About</Link></li>
            </ul>
        </>
    )
}


