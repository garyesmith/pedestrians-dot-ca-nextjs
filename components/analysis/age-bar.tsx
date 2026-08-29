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
import { PedestrianRecord } from "@/lib/types/pedestrians";

const colors=["#104c9c","#ee7859","#e71d7a","#4caf46","#0f3772","#fab72d","#6dbf98","#f0e31a","#69a6db","#d0d0d0"];

//function getDayName(dateString: string): string {
//  const date = new Date(dateString);
//  return date.toLocaleDateString('en-CA', { weekday: 'long', timeZone: 'UTC' });
//}

type Props = {
  data: PedestrianRecord[];
  isAnimationActive?: boolean;
};

export default function AgeBar({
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
    interface PedestriansData {
        ageRange: string;
        'Fatal Collisions': number;
        'Injury Collisions': number;
    }

    const agesIndex = data.reduce<Record<string, PedestriansData>>((acc, pedestrian) => {
        let ageKey = pedestrian.age; 
        if (!acc[ageKey]) {
            let ageKey = pedestrian.age;
            acc[ageKey] = { 
                ageRange: ageKey, 
                'Fatal Collisions': 0, 
                'Injury Collisions': 0 
            };
        }
        if (pedestrian.outcome=='fatal') {
          acc[ageKey]['Fatal Collisions']++;
        } else if (pedestrian.outcome=='injured') {
          acc[ageKey]['Injury Collisions']++;
        }
        return acc;
    }, {});

    // define desired order for age ranges
    const agesOrder: Record<string, number> = {
      'infant': 0,
      'child': 1,
      'teenager': 2,
      '20s': 3,
      '30s': 4,
      '40s': 5,
      '50s': 6,
      '60s': 7,
      '70s': 8,
      '80s': 9,
      '90s': 10,
      '100+': 11,
    };

    // keep only values with keys in the order record, then sort them
    const agesData = Object.values(agesIndex)
      .filter((item) => agesOrder[item.ageRange] !== undefined)
      .sort((a, b) => agesOrder[a.ageRange] - agesOrder[b.ageRange]);

    console.log(agesData);

    return (
        <div className="relative w-full">
            <div 
                className="w-full h-auto overflow-x-auto sm:overflow-x-hidden [&::-webkit-scrollbar]:hidden [scrollbar-width:none] p-0 m-0 my-2"
                ref={scrollRef}
                onScroll={handleScroll}
            >
                <div className="min-w-[800px] sm:min-w-0 h-[350px] p-0 m-0">
                    <ResponsiveContainer>
                        <BarChart
                            data={agesData}
                            className="p-0 m-0 my-4 pr-3"
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                              dataKey="ageRange"
                              tickFormatter={(value) =>
                                value.charAt(0).toUpperCase() + value.slice(1)
                              }
                            />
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