"use client";

import { CollisionRecord } from "@/lib/types/collisions";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const colors=["#104c9c","#ee7859","#e71d7a","#4caf46","#0f3772","#fab72d","#6dbf98","#f0e31a","#69a6db","#d0d0d0"];

type Props = {
  data: CollisionRecord[];
};

export default function MunicipalityBar({
  data
}: Props) {

    // format data required for municipality table
    interface CityFormat {
        city: string;
        total: number;
        'Fatal Collisions': number;
        'Injury Collisions': number;
    }

    const cityData = data.reduce<Record<string, CityFormat>>((acc, data) => {
        const cityKey = data.city 
        if (!acc[cityKey]) {
            acc[cityKey] = { 
                city: cityKey, 
                total: 0,
                'Fatal Collisions': 0, 
                'Injury Collisions': 0,
                
            };
        }
        acc[cityKey]['Fatal Collisions'] += data.pedestrians_fatal;
        acc[cityKey]['Injury Collisions'] += data.pedestrians_injured;
        acc[cityKey].total += data.pedestrians_fatal+data.pedestrians_injured;
        return acc;
    }, {});

    const cityDataSorted = Object.values(cityData)
    .filter((row) => row.total > 0) 
    .sort((a, b) => {
        const totalDifference = b.total - a.total;
        if (totalDifference !== 0) {
            return totalDifference; // primary sort by total
        }
        return a.city.localeCompare(b.city); // primary sort by city alphabetically
    });
  
    const graphHeight=cityDataSorted.length * 50 + 60;

    return (
        <div 
            className="w-full min-w-0"
            style={{ height: `${graphHeight}px` }}
        >
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={cityDataSorted}
                    layout="vertical"
                    margin={{ top: 60, right: 30, left: 20, bottom: 30 }}
                    barGap={-30}
                >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} xAxisId="bottom-axis" />

                    <XAxis type="number" orientation="top" xAxisId="top-axis" domain={[0, 'dataMax']} padding={{ bottom: 35 } as any} />
                    <XAxis type="number" orientation="bottom" xAxisId="bottom-axis" domain={[0, 'dataMax']} />

                    <YAxis
                        type="category"
                        dataKey="city"
                        width={150}
                    />

                    <Tooltip />
                    <Legend 
                        layout="horizontal"
                        wrapperStyle={{ 
                            paddingBottom: "20px"
                        }} 
                        formatter={(value) => (
                            <span className="text-black">{value}</span>
                        )}
                        position="top"  
                    />

                    <Bar
                        dataKey="Fatal Collisions"
                        stackId="collisions-bottom"
                        fill={colors[1]}
                        name="Fatal Collisions"
                        xAxisId="bottom-axis" 
                    />

                    <Bar
                        dataKey="Injury Collisions"
                        stackId="collisions-bottom"
                        fill={colors[0]}
                        name="Injury Collisions"
                        xAxisId="bottom-axis" 
                    />

                    {/* second set of bars/axis so there can be an x axis above and below graphs */}
                    <Bar
                        dataKey="Fatal Collisions"
                        stackId="collisions-top"
                        fill="transparent"
                        xAxisId="top-axis" 
                        legendType="none"
                        tooltipType="none"
                    />

                    <Bar
                        dataKey="Injury Collisions"
                        stackId="collisions-top"
                        fill="transparent"
                        xAxisId="top-axis" 
                        legendType="none"
                        tooltipType="none"
                    />

                </BarChart>
            </ResponsiveContainer>
        </div>
    );

}