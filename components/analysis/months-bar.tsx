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
import { LocationRow } from "@/lib/locations-type";

const colors=["#104c9c","#ee7859","#e71d7a","#4caf46","#0f3772","#fab72d","#6dbf98","#f0e31a","#69a6db","#d0d0d0"];

type Props = {
  data: LocationRow[];
  isAnimationActive?: boolean;
};

export default function MonthsBar({
  data,
  isAnimationActive = true,
}: Props) {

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
                year: 'numeric' 
            });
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
        <div className="w-full h-auto overflow-x-auto sm:overflow-x-hidden p-0 m-0 my-2">
            <div className="min-w-[600px] sm:min-w-0 h-[350px] p-0 m-0">
                <ResponsiveContainer>
                    <LineChart
                        data={monthsData}
                        className="p-0 m-0 my-4 pr-3"
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        
                        {/* Top legend (v3 position syntax friendly!) */}
                        <Legend 
                            position="top" 
                            wrapperStyle={{ 
                                paddingBottom: "25px"
                            }} 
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
    );
}