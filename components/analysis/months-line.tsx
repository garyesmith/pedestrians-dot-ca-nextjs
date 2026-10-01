"use client";

import { 
    LineChart, 
    Line, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    Legend, 
    ResponsiveContainer 
} from 'recharts';
import { useState, useRef, useEffect } from 'react';
import { CollisionRecord } from "@/lib/types/collisions";

const colors=["#104c9c","#ee7859","#e71d7a","#4caf46","#0f3772","#fab72d","#6dbf98","#f0e31a","#69a6db","#d0d0d0"];

type Props = {
  data: CollisionRecord[];
  isAnimationActive?: boolean;
};

export default function MonthsLine({
  data,
  isAnimationActive = true,
}: Props) {

    const scrollRef = useRef<HTMLDivElement>(null);
    const [showRightFade, setShowRightFade] = useState(true);
    const [isMobile, setIsMobile] = useState(false);

    // Check window size on mount to determine if it's mobile
    useEffect(() => {
        const media = window.matchMedia('(max-width: 640px)');
        setIsMobile(media.matches);
        
        const listener = (e: MediaQueryListEvent) => setIsMobile(e.matches);
        media.addEventListener('change', listener);
        return () => media.removeEventListener('change', listener);
    }, []);

    const handleScroll = () => {
        if (!scrollRef.current) return;
        
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        
        // Check if user has scrolled near the absolute end (with a 5px buffer)
        const isAtEnd = scrollLeft + clientWidth >= scrollWidth - 5;
        
        setShowRightFade(!isAtEnd);
    };

    //` format data required for monthly bar graph
    interface MonthlyData {
        month: string;
        'Fatal Collisions': number;
        'Injury Collisions': number;
        'All Collisions': number;
    }
    const monthsIndex = data.reduce<Record<string, MonthlyData>>((acc, collision) => {
        // since collision_date is always 'YYYY-MM-DD' use slice it into format "YYYY-MM", much faster than new Date()
        const yearMonthKey = collision.collision_date.slice(0, 7); 
        if (!acc[yearMonthKey]) {
            const formattedMonth = new Date(collision.collision_date).toLocaleString('en-CA', { 
                month: 'long', 
                year: 'numeric',
                timeZone: 'UTC'
            });
            console.log("Formatted month for " + collision.collision_date + " is " + formattedMonth);
            acc[yearMonthKey] = { 
                month: formattedMonth, 
                'Fatal Collisions': 0, 
                'Injury Collisions': 0,
                'All Collisions': 0,
            };
        }
        // increment fatal and injured stats
        acc[yearMonthKey]['Fatal Collisions'] += collision.pedestrians_fatal;
        acc[yearMonthKey]['Injury Collisions'] += collision.pedestrians_injured;
        acc[yearMonthKey]['All Collisions'] += collision.pedestrians_fatal+collision.pedestrians_injured;
        // if there are no fatalities or injuries, still count it as a collision
        if (collision.pedestrians_fatal==0 && collision.pedestrians_injured==0) {
            acc[yearMonthKey]['All Collisions'] += 1;
        }
        return acc;
    }, {});
    const monthsData = Object.values(monthsIndex).toReversed();

    return (
        <div className="relative w-full min-w-0">
            <div 
                className="w-full h-auto overflow-x-auto sm:overflow-x-hidden [&::-webkit-scrollbar]:hidden [scrollbar-width:none] p-0 m-0 my-2"
                ref={scrollRef}
                onScroll={handleScroll}    
            >
                <div className="min-w-[800px] sm:min-w-0 h-[350px] p-0 m-0">
                    <ResponsiveContainer>
                        <LineChart
                            data={monthsData}
                            className="p-0 m-0 my-4 pr-3"
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            {!isMobile && <Tooltip />}
                            
                            {/* Top legend (v3 position syntax friendly!) */}
                            <Legend 
                                position="top" 
                                wrapperStyle={{ 
                                    paddingBottom: "25px"
                                }} 
                                formatter={(value) => (
                                    <span className="text-black">{value}</span>
                                )}
                            />
                            
                            <Line        
                                type="monotone"
                                dataKey="All Collisions"
                                stroke={colors[3]}
                                strokeWidth={2}
                                dot={{ r: 4 }}
                                activeDot={{ r: 6 }}
                                isAnimationActive={isAnimationActive}
                            />
                            <Line        
                                type="monotone"
                                dataKey="Fatal Collisions"
                                stroke={colors[1]}
                                strokeWidth={2}
                                dot={{ r: 4 }}
                                activeDot={{ r: 6 }}
                                isAnimationActive={isAnimationActive}
                            />                
                            <Line        
                                type="monotone"
                                dataKey="Injury Collisions"
                                stroke={colors[0]}
                                strokeWidth={2}
                                dot={{ r: 4 }}
                                activeDot={{ r: 6 }}
                                isAnimationActive={isAnimationActive}
                            />
                        </LineChart>
                    </ResponsiveContainer>        
                </div>
            </div>
            <div 
                    className={`pointer-events-none absolute top-0 bottom-0 right-0 w-16 bg-gradient-to-l from-white to-transparent transition-opacity duration-300 sm:hidden ${
                    showRightFade ? 'opacity-100' : 'opacity-0'
                    }`} 
            />
        </div>
    );
}