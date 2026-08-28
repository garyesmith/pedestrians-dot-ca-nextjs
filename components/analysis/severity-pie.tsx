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

export default function SeverityPie({
  data,
  isAnimationActive = true,
}: Props) {

  // format data required for outcome severity pie chart
  const severityTotals = data.reduce(
      (acc, data) => ({
          injured: acc.injured + data.pedestrians_injured,
          fatal: acc.fatal + data.pedestrians_fatal,
      }),
      { injured: 0, fatal: 0 }
  );
  console.log("Injured totals: " + severityTotals.injured);
  console.log("Fatal totals: " + severityTotals.fatal);
  const severityData = [
      { name: "Fatality", value: severityTotals.fatal, fill: colors[1] },
      { name: "Injury", value: severityTotals.injured, fill: colors[0] },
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
              data={severityData}
              dataKey="value"
              nameKey="name"
              label={renderCustomizedLabel}
              labelLine={false}
              stroke="white"
              strokeWidth={6}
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
                  const order = ["Injury","Fatality"];
                  return order.indexOf(String(item.value));
              }}
              position="top"  
          />
        </PieChart>
    </div>
  );
}