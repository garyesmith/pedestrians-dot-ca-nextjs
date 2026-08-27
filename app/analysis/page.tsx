import SeverityPie from "@/components/analysis/severity-pie";
import TimeOfDayPie from "@/components/analysis/timeofday-pie";
import MonthsLine from "@/components/analysis/months-line";
import DaysOfWeekBar from "@/components/analysis/daysofweek-bar";
import MunicipalityBar from "@/components/analysis/municipality-bar";
import getCollisions from "@/lib/data/collisions";
import DownloadDataSelect from "@/components/download-data-select";

export const metadata = {
  title: "Pedestrians.ca | Ontario Pedestrian Collision Data Analysis",
  description:
    "Graphs, charts and tables to visualize Ontario pedestrian collision data in different ways to help identify trends.",
}

export default async function AnalysisPage() {

    const collisions= await getCollisions();

    const now = new Date();
    const timeZone = 'America/Toronto';

    const currDate = now.toLocaleDateString('en-CA', {
        timeZone,
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });

    const currTime = now.toLocaleTimeString('en-CA', {
        timeZone,
        hour: 'numeric',
        minute: 'numeric',
        hour12: true,
    });

    const currZone = new Intl.DateTimeFormat('en-US', {
        timeZone,
        timeZoneName: 'short',
    })
    .formatToParts(now)
    .find(part => part.type === 'timeZoneName')?.value;

    return (
        <div className="relative">
            <h1 className="font-heading font-semibold text-xl md:text-2xl mt-2 mb-4">Pedestrian Data Analysis</h1>
            <DownloadDataSelect />
            <p className="text-lg my-8 text-pretty max-w-[1024px]">The graphs and charts on this page visualize Ontario pedestrian collision data in different ways to help identify trends. Generated {currDate} at {currTime} {currZone}.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
                <div className="w-full h-auto my-0 p-5 border border-gray-400 rounded-lg">
                    <h3 className="text-balance text-lg sm:text-xl font-semibold black font-heading mt-0">Fig. 1. Ontario Pedestrian Collisions by Outcome</h3>
                    <SeverityPie data={collisions} isAnimationActive={true} />
                    <p className="text-pretty w-full text-sm text-gray-500 mt-3">When a single incident involves collision with multiple pedestrians, all outcomes are aggregated here.</p>
                </div>
                <div className="w-full h-auto my-0 p-5 border border-gray-400 rounded-lg">
                    <h3 className="text-balance text-lg sm:text-xl font-semibold black font-heading mt-0">Fig. 2. Ontario Pedestrian Collisions by Approximate Time of Day</h3>
                    <TimeOfDayPie data={collisions} isAnimationActive={true} />
                    <p className="text-pretty w-full text-sm text-gray-500 mt-3">Times of day are often described approximately in news reports.<br />Hours included in these categories vary considerably depending on time of year.</p>
                </div>
            </div>
            <div className="w-full h-auto my-4 p-5 border border-gray-400 rounded-lg">
                <h3 className="text-balance text-lg sm:text-xl font-semibold black font-heading mt-0">Fig. 3. Monthly Ontario Pedestrian Collision Trends</h3>
                <MonthsLine data={collisions} isAnimationActive={true} />
                <p className="text-pretty w-full text-sm text-gray-500 mt-3">Collision data collection began May 1, 2026.<br /><em>All Collisions</em> category includes collisions with no injury or fatality.</p>
            </div>
            <div className="w-full h-auto my-4 p-5 border border-gray-400 rounded-lg">
                <h3 className="text-balance text-lg sm:text-xl font-semibold black font-heading mt-0">Fig. 4. Ontario Pedestrian Collisions by Day of the Week</h3>
                <DaysOfWeekBar data={collisions} isAnimationActive={true} />
                <p className="text-pretty w-full text-sm text-gray-500 mt-3"></p>
            </div>
            <div className="w-full h-auto my-4 p-5 border border-gray-400 rounded-lg">
                <h3 className="text-balance text-lg sm:text-xl font-semibold black font-heading mt-0">Fig. 5. Pedestrian Collisions by Ontario Municipality, City or Town</h3>
                <MunicipalityBar data={collisions} />
                <p className="text-pretty w-full text-sm text-gray-500 mt-3"></p>
            </div>
        </div>
    );
}