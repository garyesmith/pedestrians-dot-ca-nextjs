import SeverityPie from "@/components/analysis/severity-pie";
import TimeOfDayPie from "@/components/analysis/timeofday-pie";
import MonthsBar from "@/components/analysis/months-bar";
import getCollisions from "@/lib/get-collisions";

export const metadata = {
  title: "Pedestrians.ca | Trens Analysis",
  description:
    "Graphs, charts and tables to help analysis and explain relevant trends in the Ontario Pedestrian Collision data.",
}

export default async function AnalysisPage() {

    const collisions= await getCollisions();

    // format data required for outcome severity pie chart
    const severityTotals = collisions.reduce(
        (acc, collision) => ({
            injured: acc.injured + collision.pedestrians_injured,
            fatal: acc.fatal + collision.pedestrians_fatal,
        }),
        { injured: 0, fatal: 0 }
    );
    const severityData = [
        { name: "Fatality", value: severityTotals.fatal, fill: "#660011 " },
        { name: "Injury", value: severityTotals.injured, fill: "#FF7700 " },
    ];

    // format data required for time of day pie chart
    const timeOfDayTotals = collisions.reduce((acc, item) => {
            acc[item.collision_timeofday] = (acc[item.collision_timeofday] || 0) + 1;
            return acc;
        }, {} as Record<string, number>
    );
    const timeOfDayData = [
        { name: "Morning (sunrise to noon)", value: timeOfDayTotals["Morning"], fill: "#d6d642df " },
        { name: "Afternoon (noon to 5pm)", value: timeOfDayTotals["Afternoon"], fill: "#55b3cf " },
        { name: "Evening (5pm to sunset)", value: timeOfDayTotals["Evening"], fill: "#FF7700 " },
        { name: "Night (sunset to dawn)", value: timeOfDayTotals["Before Sunrise"]+timeOfDayTotals["After Sunset"], fill: "#000000 " },
    ];
    if (timeOfDayTotals["Unknown Time"]>0) {
        timeOfDayData.push({ name: "Unknown Time", value: timeOfDayTotals["Unknown Time"], fill: "#aaaaaa " });
    }

    // format data required for monthly bar graph
    interface MonthlyData {
        month: string;
        Fatalities: number;
        Injuries: number;
    }
    const monthsIndex = collisions.reduce<Record<string, MonthlyData>>((acc, collision) => {
        // since collision_date is always 'YYYY-MM-DD' use slice it into format "YYYY-MM", much faster than new Date()
        const yearMonthKey = collision.collision_date.slice(0, 7); 
        if (!acc[yearMonthKey]) {
            const formattedMonth = new Date(collision.collision_date).toLocaleString('en-CA', { 
                month: 'long', 
                year: 'numeric' 
            });
            acc[yearMonthKey] = { 
                month: formattedMonth, 
                Fatalities: 0, 
                Injuries: 0 
            };
        }
        acc[yearMonthKey].Fatalities += collision.pedestrians_fatal;
        acc[yearMonthKey].Injuries += collision.pedestrians_injured;
        return acc;
    }, {});
    const monthsData = Object.values(monthsIndex).toReversed();

    return (
        <>
            <h1 className="font-heading font-semibold text-xl md:text-2xl mt-2 mb-4">Trend Analysis</h1>
            <p className="text-lg">Some graphs, charts and tables to analyze and explain relevant trends in the Ontario Pedestrian Collision data.</p>
            <div className="w-full h-auto my-10 p-5 border border-gray-400 rounded-lg">
                <h3 className="text-lg font-semibold black font-heading mt-0">Fig. 1. All Pedestrian Collisions by Severity of Outcome</h3>
                <SeverityPie data={severityData} isAnimationActive={true} />
                <p className="w-full text-sm text-gray-500">*When a single incident involves collision with multiple pedestrians, all outcomes are included here.</p>
            </div>
            <div className="w-full h-auto my-10 p-5 border border-gray-400 rounded-lg">
                <h3 className="text-lg font-semibold black font-heading mt-0">Fig. 2. All Pedestrian Collisions by Approximate Time of Day</h3>
                <TimeOfDayPie data={timeOfDayData} isAnimationActive={true} />
            </div>
            <div className="w-full h-auto my-10 p-5 border border-gray-400 rounded-lg">
                <h3 className="text-lg font-semibold black font-heading mt-0">Fig. 3. All Pedestrian Collisions by Month</h3>
                <MonthsBar data={monthsData} isAnimationActive={true} />
                <p className="w-full text-sm text-gray-500">*Collision data collection began May 1, 2026.</p>
            </div>
        </>
    );
}