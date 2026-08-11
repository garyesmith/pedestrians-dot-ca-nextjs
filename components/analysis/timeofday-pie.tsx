"use client";

import {
  Pie,
  PieChart,
  Legend,
  PieLabelRenderProps,
} from "recharts";

type ChartData = {
  name: string;
  value: number;
};

type Props = {
  data: ChartData[];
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
                data={data}
                dataKey="value"
                nameKey="name"
                label={renderCustomizedLabel}
                labelLine={false}
                stroke="white"
                strokeWidth={6}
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
                position="top" 
            />
        </PieChart>
    </div>
  );
}