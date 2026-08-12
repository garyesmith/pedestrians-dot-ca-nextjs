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

const colors=["#104c9c","#ee7859","#e71d7a","#4caf46","#0f3772","#fab72d","#6dbf98","#f0e31a","#69a6db","#d0d0d0"];

function getDayName(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-CA', { weekday: 'long', timeZone: 'UTC' });
}

type Props = {
  data: LocationRow[];
  isAnimationActive?: boolean;
};

export default function DaysOfWeekBar({
  data,
  isAnimationActive = true,
}: Props) {

    //` format data required for monthly bar graph
    interface DayOfWeekData {
        dayOfWeek: string;
        Fatalities: number;
        Injuries: number;
    }
    const daysIndex = data.reduce<Record<string, DayOfWeekData>>((acc, collision) => {
        const dayKey = getDayName(collision.collision_date); 
        if (!acc[dayKey]) {
            const dayKey = getDayName(collision.collision_date);
            acc[dayKey] = { 
                dayOfWeek: dayKey+"s", 
                Fatalities: 0, 
                Injuries: 0 
            };
        }
        acc[dayKey].Fatalities += collision.pedestrians_fatal;
        acc[dayKey].Injuries += collision.pedestrians_injured;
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
        <div className="w-full h-auto overflow-x-auto sm:overflow-x-hidden p-0 m-0 my-2">
            <div className="min-w-[600px] sm:min-w-0 h-[350px] p-0 m-0">
                <ResponsiveContainer>
                    <BarChart
                        data={daysData}
                        className="p-0 m-0 my-4 pr-3"
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="dayOfWeek" />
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
                            fill={colors[1]} 
                            radius={[0, 0, 0, 0]} 
                            isAnimationActive={isAnimationActive}
                        />                
                        <Bar        
                            dataKey="Injuries" 
                            stackId="collision_stack" 
                            fill={colors[0]}  
                            radius={[0, 0, 0, 0]} 
                            isAnimationActive={isAnimationActive}
                        />
                    </BarChart>
                </ResponsiveContainer>        
            </div>
        </div>
    );
}