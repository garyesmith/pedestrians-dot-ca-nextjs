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

export default function VehiclePie({
  data,
  isAnimationActive = true,
}: Props) {

    /*
        <option value="unknown">Unknown</option>
        <option value="car">Passenger Car</option>
        <option value="suv">SUV</option>
        <option value="pickup">Pickup Truck</option>
        <option value="commercial">Commercial Truck/Van</option>
        <option value="transport">Transport Truck</option>
        <option value="bus">Bus</option>
        <option value="streetcar">Streetcar or LRT</option>
        <option value="train">Train</option>
        <option value="motorcycle">Motorcycle</option>
        <option value="ebike">E-Bike</option>
        <option value="other">Other</option>

    */
    // format data required for vehicle type pie chart
    const totals = data.reduce(
        (acc, p) => {
            const vehicleType = p.vehicle_type as string;
            acc[vehicleType] = (acc[vehicleType] ?? 0) + 1;
            return acc;
        },
        {} as Record<string, number>
    );

    const allUnknowns=totals.unknown+(totals.other|0);
    const pctUnknowns=Math.round(allUnknowns/data.length*100);

    const vehicleData = [
        { name: "Car/Sedan", value: totals.car, fill: colors[1] },
        { name: "SUV", value: totals.suv, fill: colors[2] },
        { name: "Pickup Truck", value: totals.pickup, fill: colors[3] },
        { name: "Commercial Truck/Van", value: totals.commercial, fill: colors[4] },
        { name: "Transport Truck", value: totals.transport, fill: colors[5] },
        { name: "Bus/Streetcar", value: totals.bus+totals.streetcar, fill: colors[6] },
        { name: "Train", value: totals.train, fill: colors[7] },
        { name: "Motorcycle/E-Bike", value: totals.motorcycle+totals.ebike, fill: colors[8] },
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
                data={vehicleData}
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
       <p className="text-pretty w-full text-sm text-gray-500 mt-3 -mb-3">Excludes the {pctUnknowns}% of collisions where vehicle type was not reported.</p>
    </div>
    );
}