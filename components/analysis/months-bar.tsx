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

type ChartData = {
  month: string;
  'Fatalities': number;
  'Injuries': number;
};

type Props = {
  data: ChartData[];
  isAnimationActive?: boolean;
};

export default function MonthsBar({
  data,
  isAnimationActive = true,
}: Props) {

  return (
    <div className="w-full h-[400px] pt-8 pb-0">
        <ResponsiveContainer>
            <BarChart
                data={data}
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