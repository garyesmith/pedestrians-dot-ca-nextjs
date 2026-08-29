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

export default function RoadTypePie({
  data,
  isAnimationActive = true,
}: Props) {

    /*
            <option value="unknown">Unknown</option>
        <option value="local">Local Road (30-49 km/h)</option>
        <option value="major">Major Road (50-79 km/h)</option>
        <option value="highway">Highway (80-99 km/h)</option>
        <option value="400_series">400 Series (100+ km/h)</option>
        <option value="private_parking_lot">Private (Parking Lot)</option>
        <option value="private_driveway">Private (Driveway)</option>
        <option value="private_other">Private (Other)</option>
        <option value="railway_line">Railway Line</option>
        <option value="dirt">Dirt Road</option>
        <option value="park">Park</option>
        <option value="sidewalk">Sidewalk or Median</option>
        <option value="other">Left Roadway</option>
        */

    // format data required for road type pie chart
    const totals = data.reduce(
        (acc, p) => {
            const roadType = p.road_type as string;
            acc[roadType] = (acc[roadType] ?? 0) + 1;
            return acc;
        },
        {} as Record<string, number>
    );

    const pctUnknowns=Math.round(totals.unknown/data.length*100);

    let roadTypeData = [
        { name: "Local Road (30-49 km/h)", value: totals.local, fill: colors[1] },
        { name: "Major Road (50-79 km/h)", value: totals.major, fill: colors[2] },
        { name: "Highway (80-99 km/h)", value: totals.highway, fill: colors[3] },
        { name: "Controlled Access Highway (100+ km/h)", value: totals['400_series'], fill: colors[4] },
        { name: "Parking Lot", value: totals.private_parking_lot, fill: colors[5] },
        { name: "Railway Line", value: totals.railway_line, fill: colors[7] },
        { name: "Sidewalk or Other Non-Road", value: totals.park+totals.sidewalk+totals.other, fill: colors[8] },
    ];

    if (totals.private_driveway+totals.private_others>0) {
        roadTypeData.push(
            { name: "Private Property", value: totals.private_driveway+totals.private_others, fill: colors[6] }
        )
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
                data={roadTypeData}
                dataKey="value"
                nameKey="name"
                label={renderCustomizedLabel}
                labelLine={false}
                stroke="white"
                strokeWidth={1}
                isAnimationActive={isAnimationActive}
                startAngle={25}
                endAngle={-335}
                animationDuration={300}
            />
            <Legend
                formatter={(value) => (
                    <span className="text-black">{value}</span>
                )}
                position="bottom"  
            />
        </PieChart>
        <p className="text-pretty w-full text-sm text-gray-500 mt-3 -mb-3">Excludes the {pctUnknowns}% of collisions where the road type could not be determined from reporting.</p>
    </div>
    );
}