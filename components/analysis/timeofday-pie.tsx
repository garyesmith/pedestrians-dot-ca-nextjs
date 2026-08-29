"use client";

import {
  Pie,
  PieChart,
  Legend,
  PieLabelRenderProps,
} from "recharts";
import { CollisionRecord } from "@/lib/types/collisions";

const colors=["#104c9c","#ee7859","#e71d7a","#4caf46","#0f3772","#fab72d","#6dbf98","#f0e31a","#69a6db","#d0d0d0"];

type Props = {
  data: CollisionRecord[];
  isAnimationActive?: boolean;
};

const RADIAN = Math.PI / 180;

const renderCustomizedLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}: PieLabelRenderProps) => {
  if (
    cx == null ||
    cy == null ||
    innerRadius == null ||
    outerRadius == null
  ) {
    return null;
  }

  const radius = outerRadius + 20; // innerRadius + (outerRadius - innerRadius) * 0.5;
  const ncx = Number(cx);
  const x =
    ncx + radius * Math.cos(-(midAngle ?? 0) * RADIAN);
  const ncy = Number(cy);
  const y =
    ncy + radius * Math.sin(-(midAngle ?? 0) * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="black"
      textAnchor={x > ncx ? "start" : "end"}
      dominantBaseline="central"
      className="text-base font-semibold"
    >
      {`${((percent ?? 1) * 100).toFixed(0)}%`}
    </text>
  );
};

export default function TimeOfDayPie({
  data,
  isAnimationActive = true,
}: Props) {

  // format data required for time of day pie chart
  const timeOfDayTotals = data.reduce((acc, item) => {
          acc[item.collision_timeofday] = (acc[item.collision_timeofday] || 0) + 1;
          return acc;
      }, {} as Record<string, number>
  );
  const timeOfDayData = [
      { name: "Before Sunrise", value: timeOfDayTotals["Before Sunrise"], fill: "#000000" },
      { name: "Morning", value: timeOfDayTotals["Morning"], fill:  colors[5] },
      { name: "Afternoon", value: timeOfDayTotals["Afternoon"], fill: colors[3] },
      { name: "Evening", value: timeOfDayTotals["Evening"], fill: colors[2] },
      { name: "After Sunset", value: timeOfDayTotals["After Sunset"], fill: colors[0] },
  ];
      
  if (timeOfDayTotals["Unknown Time"]>0) {
      timeOfDayData.push({ name: "Unknown Time", value: timeOfDayTotals["Unknown Time"], fill: colors[9] });
  }
  
  return (
    <div className="w-full pt-8 pb-0">
        <PieChart
        style={{
            width: "100%",
            maxWidth: "500px",
            maxHeight: "80vh",
            aspectRatio: 1,
        }}
        responsive
        >
            <Pie
                data={timeOfDayData}
                dataKey="value"
                nameKey="name"
                label={renderCustomizedLabel}
                labelLine={false}
                stroke="white"
                strokeWidth={1}
                isAnimationActive={isAnimationActive}
                startAngle={90}
                endAngle={-270}
                animationDuration={300}
            />
            <Legend
                formatter={(value) => (
                    <span className="text-black">{value}</span>
                )}
                itemSorter={(item) => {
                    const order = ["Morning (sunrise to noon)","Afternoon (noon to 5pm)","Evening (5pm to sunset)","Night","Unknown Time"];
                    return order.indexOf(String(item.value));
                }}
                position="bottom" 
            />
        </PieChart>
        <p className="text-pretty w-full text-sm text-gray-500 mt-3 -mb-3">Times of day are approximate in news reports and vary depending on time of year.</p>
    </div>
  );
}