"use client";

import {
  Pie,
  PieChart,
  Legend,
  PieLabelRenderProps,
} from "recharts";
import { PedestrianRecord } from "@/lib/types/pedestrians";

const colors=["#104c9c","#ee7859","#e71d7a","#4caf46","#0f3772","#fab72d","#6dbf98","#f0e31a","#69a6db","#d0d0d0"];

type Props = {
  data: PedestrianRecord[];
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

export default function GenderPie({
  data,
  isAnimationActive = true,
}: Props) {

    // format data required for gender pie chart
    const totals = data.reduce(
        (acc, p) => {
            if (p.gender === "male") acc.male++;
            if (p.gender === "female") acc.female++;
            if (p.gender === "unknown") acc.unknown++;
            return acc;
        },
        { male: 0, female: 0, unknown: 0}
        );

    const pctUnknowns=Math.round(totals.unknown/data.length*100);

    const genderData = [
        { name: "Female", value: totals.female, fill: colors[1] },
        { name: "Male", value: totals.male, fill: colors[8] },
    ];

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
                data={genderData}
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
                itemSorter={(item) => {
                    const order = ["Female","Male"];
                    return order.indexOf(String(item.value));
                }}
                position="bottom"  
            />
        </PieChart>
        <p className="text-pretty w-full text-sm text-gray-500 mt-3 -mb-3">Excludes the {pctUnknowns}% of collisions where pedestrian gender was not reported.</p>
    </div>
    );
}