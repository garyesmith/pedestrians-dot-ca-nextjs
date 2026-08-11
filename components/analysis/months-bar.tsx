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
import { LocationRow } from "@/lib/locations-type";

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
        Fatalities: number;
        Injuries: number;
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
                Fatalities: 0, 
                Injuries: 0 
            };
        }
        acc[yearMonthKey].Fatalities += collision.pedestrians_fatal;
        acc[yearMonthKey].Injuries += collision.pedestrians_injured;
        return acc;
    }, {});
    const monthsData = Object.values(monthsIndex).toReversed();

    return (
        <div className="w-full h-[400px] pt-8 pb-0">
            <ResponsiveContainer>
                <BarChart
                    data={monthsData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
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
                    
                    {/* Map the actual Bar component to your data's metric key */}
                    <Bar        
                        dataKey="Fatalities"
                        stackId="collision_stack" 
                        fill="#ef4444" 
                        radius={[4, 4, 0, 0]} 
                        isAnimationActive={isAnimationActive}
                    />                
                    <Bar        
                        dataKey="Injuries" 
                        stackId="collision_stack" 
                        fill="#f59e0b" 
                        radius={[4, 4, 0, 0]} 
                        isAnimationActive={isAnimationActive}
                    />
                </BarChart>
            </ResponsiveContainer>        
        </div>
    );
}