"use client";

import { 
    BarChart, 
    Bar, 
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

function getDayName(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-CA', { weekday: 'long', timeZone: 'UTC' });
}

type Props = {
  data: CollisionRecord[];
  isAnimationActive?: boolean;
};

export default function DaysOfWeekBar({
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
    interface DayOfWeekData {
        dayOfWeek: string;
        'Fatal Collisions': number;
        'Injury Collisions': number;
    }
    const daysIndex = data.reduce<Record<string, DayOfWeekData>>((acc, collision) => {
        const dayKey = getDayName(collision.collision_date); 
        if (!acc[dayKey]) {
            const dayKey = getDayName(collision.collision_date);
            acc[dayKey] = { 
                dayOfWeek: dayKey+"s", 
                'Fatal Collisions': 0, 
                'Injury Collisions': 0 
            };
        }
        acc[dayKey]['Fatal Collisions'] += collision.pedestrians_fatal;
        acc[dayKey]['Injury Collisions'] += collision.pedestrians_injured;
        return acc;
    }, {});
    const daysData = Object.values(daysIndex); //.toReversed();

    // define desired order for days of week
    const dayOrder: Record<string, number> = {
    'Mondays': 0,
    'Tuesdays': 1,
    'Wednesdays': 2,
    'Thursdays': 3,
    'Fridays': 4,
    'Saturdays': 5,
    'Sundays': 6
    };

    // sort
    daysData.sort((a, b) => dayOrder[a.dayOfWeek] - dayOrder[b.dayOfWeek]);

    return (
        <div className="relative w-full min-w-0">
            <div 
                className="w-full h-auto overflow-x-auto sm:overflow-x-hidden [&::-webkit-scrollbar]:hidden [scrollbar-width:none] p-0 m-0 my-2"
                ref={scrollRef}
                onScroll={handleScroll}
            >
                <div className="min-w-[800px] sm:min-w-0 h-[350px] p-0 m-0">
                    <ResponsiveContainer>
                        <BarChart
                            data={daysData}
                            className="p-0 m-0 my-4 pr-3"
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="dayOfWeek" />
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
                            
                            {/* Map the actual Bar component to your data's metric key */}
                            <Bar        
                                dataKey="Fatal Collisions"
                                stackId="collision_stack" 
                                fill={colors[1]} 
                                radius={[0, 0, 0, 0]} 
                                isAnimationActive={isAnimationActive}
                            />                
                            <Bar        
                                dataKey="Injury Collisions" 
                                stackId="collision_stack" 
                                fill={colors[0]}  
                                radius={[0, 0, 0, 0]} 
                                isAnimationActive={isAnimationActive}
                            />
                        </BarChart>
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