import SeverityPie from "@/components/analysis/severity-pie";
import GenderPie from "@/components/analysis/gender-pie";
import RoadTypePie from "@/components/analysis/road-type-pie";
import VehiclePie from "@/components/analysis/vehicle-pie";
import MonthsLine from "@/components/analysis/months-line";
import AgeBar from "@/components/analysis/age-bar";
import DaysOfWeekBar from "@/components/analysis/daysofweek-bar";
import MunicipalityBar from "@/components/analysis/municipality-bar";
import { getCollisions, getCollisionCensusDistrictRates } from "@/lib/models/collisions";
import { getAllPedestrians } from "@/lib/models/pedestrians";
import DownloadDataSelect from "@/components/download-data-select";
import CensusMap from '@/components/census-map';

export const metadata = {
  title: "Pedestrians.ca | Ontario Pedestrian Collision Data Analysis",
  description:
    "Graphs, charts and tables to visualize Ontario pedestrian collision data in different ways to help identify trends.",
}

export default async function AnalysisPage() {

    const collisions= await getCollisions();

    const pedestrians = await getAllPedestrians();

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

    const cesusDistrictCollisionData = await getCollisionCensusDistrictRates();

    return (
        <div className="relative">
            <h1 className="font-heading font-semibold text-xl md:text-2xl mt-2 mb-4">Pedestrian Data Analysis</h1>
            <DownloadDataSelect />
            <p className="text-lg my-8 text-pretty max-w-[1024px]">The charts on this page visualize Ontario pedestrian collision data in different ways to help identify trends and correlations.<br />
            The charts below were generated {currDate} at {currTime} {currZone}.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
                <div className="w-full h-auto my-0 p-5 border border-gray-400 rounded-lg">
                    <h3 className="text-balance text-lg sm:text-xl font-semibold black font-heading mt-0">Fig. 1. Ontario Pedestrian Collisions by Outcome</h3>
                    <SeverityPie data={collisions} isAnimationActive={true} />
                    <p className="text-pretty w-full text-sm text-gray-500 mt-3">When a single collision involves multiple pedestrians, all outcomes are included here.</p>
                </div>
                <div className="w-full h-auto my-0 p-5 border border-gray-400 rounded-lg">
                    <h3 className="text-balance text-lg sm:text-xl font-semibold black font-heading mt-0">Fig. 2. Ontario Pedestrian Collisions by Pedestrian Gender</h3>
                    <GenderPie data={pedestrians} isAnimationActive={true} />
                    <p className="text-pretty w-full text-sm text-gray-500 mt-3">Excludes collisions where pedestrian gender was not reported.</p>
                </div>                
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
                <div className="w-full h-auto my-0 p-5 border border-gray-400 rounded-lg">
                    <h3 className="text-balance text-lg sm:text-xl font-semibold black font-heading mt-0">Fig. 3. Ontario Pedestrian Collisions by Collision Site</h3>
                    <RoadTypePie data={collisions} isAnimationActive={true} />
                    <p className="text-pretty w-full text-sm text-gray-500 mt-3">Excludes collisions where the road type could not be determined from reporting.</p>
                </div>
                <div className="w-full h-auto my-0 p-5 border border-gray-400 rounded-lg">
                    <h3 className="text-balance text-lg sm:text-xl font-semibold black font-heading mt-0">Fig. 4. Ontario Pedestrian Collisions by Vehicle Type</h3>
                    <VehiclePie data={collisions} isAnimationActive={true} />
                    <p className="text-pretty w-full text-sm text-gray-500 mt-3">Excludes collisions where vehicle type was not reported.</p>
                </div>                    
            </div>
            <div className="w-full h-auto my-4 p-5 border border-gray-400 rounded-lg">
                <h3 className="text-balance text-lg sm:text-xl font-semibold black font-heading mt-0">Fig. 5. Ontario Pedestrian Collisions by Pedestrian Age</h3>
                <AgeBar data={pedestrians} isAnimationActive={true} />
                <p className="text-pretty w-full text-sm text-gray-500 mt-3">Excludes collisions where age was not reported, or was reported with low granularity (ie. "adult" or "senior").</p>
            </div>  
            <div className="w-full h-auto my-4 p-5 border border-gray-400 rounded-lg">
                <h3 className="text-balance text-lg sm:text-xl font-semibold black font-heading mt-0">Fig. 6. Monthly Ontario Pedestrian Collision Trends</h3>
                <MonthsLine data={collisions} isAnimationActive={true} />
                <p className="text-pretty w-full text-sm text-gray-500 mt-3">Collision data collection began May 1, 2026.<br /><em>All Collisions</em> category includes collisions with no injury or fatality.</p>
            </div>
            <div className="w-full h-auto my-4 p-5 border border-gray-400 rounded-lg">
                <h3 className="text-balance text-lg sm:text-xl font-semibold black font-heading mt-0">Fig. 7. Ontario Pedestrian Collisions by Day of the Week</h3>
                <DaysOfWeekBar data={collisions} isAnimationActive={true} />
                <p className="text-pretty w-full text-sm text-gray-500 mt-3"></p>
            </div>
            <div className="w-full h-auto my-4 p-5 border border-gray-400 rounded-lg">
                <h3 className="text-balance text-lg sm:text-xl font-semibold black font-heading mt-0">Fig. 8. Pedestrian Collision Rates by Census District</h3>
                <CensusMap metrics={cesusDistrictCollisionData} />
                <p className="text-pretty w-full text-sm text-gray-500 mt-3">
                    Includes pedestrian-involved collisions with injuries or fatalities. 2021 census district <a href="https://www12.statcan.gc.ca/census-recensement/2021/geo/sip-pis/boundary-limites/index2021-eng.cfm?year=21" target="_blank" className="text-sky-700 hover:underline">boundary files</a> and <a href="https://www12.statcan.gc.ca/census-recensement/2021/dp-pd/prof/details/download-telecharger.cfm?Lang=E" target="_blank" className="text-sky-700 hover:underline">population data</a> obtained from Statistics Canada.<br />
                </p>
            </div>
        </div>
    );
}