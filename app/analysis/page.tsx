import SeverityPie from "@/components/analysis/severity-pie";
import TimeOfDayPie from "@/components/analysis/timeofday-pie";
import MonthsBar from "@/components/analysis/months-bar";
import getCollisions from "@/lib/get-collisions";

export const metadata = {
  title: "Pedestrians.ca | Trends Analysis",
  description:
    "Graphs, charts and tables to help analysis and explain relevant trends in the Ontario Pedestrian Collision data.",
}

export default async function AnalysisPage() {

    const collisions= await getCollisions();

    return (
        <>
            <h1 className="font-heading font-semibold text-xl md:text-2xl mt-2 mb-4">Trend Analysis</h1>
            <p className="text-lg">Some graphs, charts and tables to analyze and explain relevant trends in the Ontario Pedestrian Collision data.</p>
            <div className="w-full h-auto my-10 p-5 border border-gray-400 rounded-lg">
                <h3 className="text-lg font-semibold black font-heading mt-0">Fig. 1. All Pedestrian Collisions by Severity of Outcome</h3>
                <SeverityPie data={collisions} isAnimationActive={true} />
                <p className="w-full text-sm text-gray-500">*When a single incident involves collision with multiple pedestrians, all outcomes are aggregated here.</p>
            </div>
            <div className="w-full h-auto my-10 p-5 border border-gray-400 rounded-lg">
                <h3 className="text-lg font-semibold black font-heading mt-0">Fig. 2. All Pedestrian Collisions by Approximate Time of Day</h3>
                <TimeOfDayPie data={collisions} isAnimationActive={true} />
                <p className="w-full text-sm text-gray-500">*Times of day are often approximate in news reports. Time period durations vary considerably with time of year.</p>
            </div>
            <div className="w-full h-auto my-10 p-5 border border-gray-400 rounded-lg">
                <h3 className="text-lg font-semibold black font-heading mt-0">Fig. 3. All Pedestrian Collisions by Month</h3>
                <MonthsBar data={collisions} isAnimationActive={true} />
                <p className="w-full text-sm text-gray-500">*Collision data collection began May 1, 2026.</p>
            </div>
        </>
    );
}